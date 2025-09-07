import { Hono } from "hono";
import * as kv from "./kv_store.tsx";

const app = new Hono();

interface PortfolioData {
  studentId: string;
  studentName: string;
  generatedAt: string;
  assignments: AssignmentRecord[];
  statistics: StudentStatistics;
  growth: GrowthData[];
  achievements: Achievement[];
}

interface AssignmentRecord {
  id: string;
  title: string;
  type: string;
  submittedAt?: string;
  grade?: number;
  feedback?: string;
  files?: FileInfo[];
  status: 'submitted' | 'late' | 'graded' | 'not_submitted';
  dueDate?: string;
}

interface StudentStatistics {
  totalAssignments: number;
  submittedAssignments: number;
  averageGrade: number;
  submissionRate: number;
  improvementRate: number;
  strengthAreas: string[];
  improvementAreas: string[];
}

interface GrowthData {
  date: string;
  averageGrade: number;
  submissionRate: number;
  assignmentCount: number;
}

interface Achievement {
  title: string;
  description: string;
  achievedAt: string;
  category: string;
}

interface FileInfo {
  id: string;
  name: string;
  size: string;
  type: string;
  url: string;
}

// 학생 포트폴리오 생성
app.post("/make-server-45357f6a/portfolio/generate/:studentId", async (c) => {
  try {
    const studentId = c.req.param('studentId');
    const body = await c.req.json();
    const { studentName, dateRange } = body;

    if (!studentName) {
      return c.json({ error: 'Student name is required' }, 400);
    }

    // 학생의 모든 제출 기록 조회
    const allSubmissions = await kv.getByPrefix(`submission:`);
    const studentSubmissions = allSubmissions.filter((sub: any) => sub.studentId === studentId);

    // 모든 과제 조회
    const allPosts = await kv.getByPrefix(`post:`);
    const assignmentPosts = allPosts.filter((post: any) => post.type === 'assignment');

    // 날짜 범위 필터링
    let filteredSubmissions = studentSubmissions;
    let filteredAssignments = assignmentPosts;

    if (dateRange && dateRange.start && dateRange.end) {
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);
      
      filteredSubmissions = studentSubmissions.filter((sub: any) => {
        if (!sub.submittedAt) return false;
        const submitDate = new Date(sub.submittedAt);
        return submitDate >= startDate && submitDate <= endDate;
      });

      filteredAssignments = assignmentPosts.filter((post: any) => {
        const createDate = new Date(post.createdAt);
        return createDate >= startDate && createDate <= endDate;
      });
    }

    // 과제 기록 생성
    const assignmentRecords: AssignmentRecord[] = filteredAssignments.map(assignment => {
      const submission = studentSubmissions.find(sub => sub.postId === assignment.id);
      
      return {
        id: assignment.id,
        title: assignment.title,
        type: assignment.type,
        submittedAt: submission?.submittedAt,
        grade: submission?.grade,
        feedback: submission?.feedback,
        files: submission?.files || [],
        status: submission?.status || 'not_submitted',
        dueDate: assignment.dueDate
      };
    });

    // 통계 계산
    const submittedRecords = assignmentRecords.filter(record => record.status !== 'not_submitted');
    const gradedRecords = assignmentRecords.filter(record => record.grade !== undefined);
    
    const averageGrade = gradedRecords.length > 0 
      ? gradedRecords.reduce((sum, record) => sum + (record.grade || 0), 0) / gradedRecords.length 
      : 0;

    const submissionRate = filteredAssignments.length > 0 
      ? (submittedRecords.length / filteredAssignments.length) * 100 
      : 0;

    // 성장 데이터 계산 (월별)
    const growthData: GrowthData[] = [];
    const monthlyData = new Map();

    gradedRecords.forEach(record => {
      if (record.submittedAt) {
        const date = new Date(record.submittedAt);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!monthlyData.has(monthKey)) {
          monthlyData.set(monthKey, {
            grades: [],
            submissions: 0,
            total: 0
          });
        }
        
        const monthData = monthlyData.get(monthKey);
        if (record.grade !== undefined) {
          monthData.grades.push(record.grade);
        }
        monthData.submissions++;
      }
    });

    // 월별 과제 총 개수 계산
    filteredAssignments.forEach(assignment => {
      const date = new Date(assignment.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData.has(monthKey)) {
        monthlyData.set(monthKey, {
          grades: [],
          submissions: 0,
          total: 0
        });
      }
      
      monthlyData.get(monthKey).total++;
    });

    // 성장 데이터 정리
    Array.from(monthlyData.entries()).sort().forEach(([monthKey, data]) => {
      const averageGrade = data.grades.length > 0 
        ? data.grades.reduce((sum: number, grade: number) => sum + grade, 0) / data.grades.length 
        : 0;
      
      const submissionRate = data.total > 0 ? (data.submissions / data.total) * 100 : 0;
      
      growthData.push({
        date: monthKey,
        averageGrade,
        submissionRate,
        assignmentCount: data.total
      });
    });

    // 개선율 계산 (첫 달과 마지막 달 비교)
    let improvementRate = 0;
    if (growthData.length >= 2) {
      const firstMonth = growthData[0];
      const lastMonth = growthData[growthData.length - 1];
      improvementRate = lastMonth.averageGrade - firstMonth.averageGrade;
    }

    // 강점 및 개선 영역 분석
    const strengthAreas: string[] = [];
    const improvementAreas: string[] = [];

    if (submissionRate >= 90) strengthAreas.push("성실한 과제 제출");
    if (averageGrade >= 85) strengthAreas.push("우수한 학업 성취");
    if (improvementRate > 5) strengthAreas.push("지속적인 성장");
    
    if (submissionRate < 70) improvementAreas.push("과제 제출률 향상 필요");
    if (averageGrade < 70) improvementAreas.push("학업 성취도 향상 필요");
    if (improvementRate < 0) improvementAreas.push("성적 관리 필요");

    // 성취 사항 생성
    const achievements: Achievement[] = [];
    
    if (submissionRate === 100) {
      achievements.push({
        title: "완벽한 과제 제출자",
        description: "모든 과제를 빠짐없이 제출했습니다",
        achievedAt: new Date().toISOString(),
        category: "성실성"
      });
    }

    if (averageGrade >= 95) {
      achievements.push({
        title: "학업 우수상",
        description: "평균 95점 이상의 뛰어난 성과를 달성했습니다",
        achievedAt: new Date().toISOString(),
        category: "학업성취"
      });
    }

    if (improvementRate >= 10) {
      achievements.push({
        title: "성장하는 학습자",
        description: "꾸준한 노력으로 10점 이상 성적이 향상되었습니다",
        achievedAt: new Date().toISOString(),
        category: "성장"
      });
    }

    const statistics: StudentStatistics = {
      totalAssignments: filteredAssignments.length,
      submittedAssignments: submittedRecords.length,
      averageGrade,
      submissionRate,
      improvementRate,
      strengthAreas,
      improvementAreas
    };

    const portfolioData: PortfolioData = {
      studentId,
      studentName,
      generatedAt: new Date().toISOString(),
      assignments: assignmentRecords,
      statistics,
      growth: growthData,
      achievements
    };

    // 포트폴리오 데이터 저장
    const portfolioId = `${studentId}_${Date.now()}`;
    await kv.set(`portfolio:${portfolioId}`, portfolioData);

    return c.json({
      success: true,
      portfolio: portfolioData,
      portfolioId
    });
  } catch (error) {
    console.log('Generate portfolio error:', error);
    return c.json({ error: 'Failed to generate portfolio' }, 500);
  }
});

// 학생 포트폴리오 조회
app.get("/make-server-45357f6a/portfolio/:studentId", async (c) => {
  try {
    const studentId = c.req.param('studentId');
    const latest = c.req.query('latest') === 'true';

    if (latest) {
      // 가장 최근 포트폴리오 조회
      const allPortfolios = await kv.getByPrefix(`portfolio:`);
      const studentPortfolios = allPortfolios.filter((portfolio: PortfolioData) => 
        portfolio.studentId === studentId
      );
      
      if (studentPortfolios.length === 0) {
        return c.json({ error: 'No portfolio found for this student' }, 404);
      }

      const latestPortfolio = studentPortfolios.sort((a: PortfolioData, b: PortfolioData) => 
        new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
      )[0];

      return c.json({
        success: true,
        portfolio: latestPortfolio
      });
    } else {
      // 모든 포트폴리오 조회
      const allPortfolios = await kv.getByPrefix(`portfolio:`);
      const studentPortfolios = allPortfolios.filter((portfolio: PortfolioData) => 
        portfolio.studentId === studentId
      );

      return c.json({
        success: true,
        portfolios: studentPortfolios.sort((a: PortfolioData, b: PortfolioData) => 
          new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
        )
      });
    }
  } catch (error) {
    console.log('Get portfolio error:', error);
    return c.json({ error: 'Failed to fetch portfolio' }, 500);
  }
});

// 전체 학급 포트폴리오 생성
app.post("/make-server-45357f6a/portfolio/generate-all", async (c) => {
  try {
    const body = await c.req.json();
    const { students, dateRange } = body;

    if (!students || !Array.isArray(students)) {
      return c.json({ error: 'Students array is required' }, 400);
    }

    const portfolios = [];

    for (const student of students) {
      try {
        // 각 학생의 포트폴리오 생성
        const response = await fetch(`${c.req.url.replace('/generate-all', `/generate/${student.id}`)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': c.req.header('Authorization') || ''
          },
          body: JSON.stringify({
            studentName: student.name,
            dateRange
          })
        });

        if (response.ok) {
          const result = await response.json();
          portfolios.push(result.portfolio);
        }
      } catch (error) {
        console.log(`Failed to generate portfolio for student ${student.id}:`, error);
      }
    }

    return c.json({
      success: true,
      portfolios,
      count: portfolios.length,
      total: students.length
    });
  } catch (error) {
    console.log('Generate all portfolios error:', error);
    return c.json({ error: 'Failed to generate portfolios' }, 500);
  }
});

// 포트폴리오 비교 (여러 학생)
app.post("/make-server-45357f6a/portfolio/compare", async (c) => {
  try {
    const body = await c.req.json();
    const { studentIds } = body;

    if (!studentIds || !Array.isArray(studentIds)) {
      return c.json({ error: 'Student IDs array is required' }, 400);
    }

    const portfolios = [];

    for (const studentId of studentIds) {
      const allPortfolios = await kv.getByPrefix(`portfolio:`);
      const studentPortfolios = allPortfolios.filter((portfolio: PortfolioData) => 
        portfolio.studentId === studentId
      );
      
      if (studentPortfolios.length > 0) {
        const latestPortfolio = studentPortfolios.sort((a: PortfolioData, b: PortfolioData) => 
          new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
        )[0];
        
        portfolios.push(latestPortfolio);
      }
    }

    // 비교 통계 계산
    const comparison = {
      averageGrades: portfolios.map(p => ({ 
        studentName: p.studentName, 
        averageGrade: p.statistics.averageGrade 
      })),
      submissionRates: portfolios.map(p => ({ 
        studentName: p.studentName, 
        submissionRate: p.statistics.submissionRate 
      })),
      improvementRates: portfolios.map(p => ({ 
        studentName: p.studentName, 
        improvementRate: p.statistics.improvementRate 
      })),
      classAverage: {
        averageGrade: portfolios.reduce((sum, p) => sum + p.statistics.averageGrade, 0) / portfolios.length,
        submissionRate: portfolios.reduce((sum, p) => sum + p.statistics.submissionRate, 0) / portfolios.length,
        improvementRate: portfolios.reduce((sum, p) => sum + p.statistics.improvementRate, 0) / portfolios.length
      }
    };

    return c.json({
      success: true,
      portfolios,
      comparison
    });
  } catch (error) {
    console.log('Compare portfolios error:', error);
    return c.json({ error: 'Failed to compare portfolios' }, 500);
  }
});

// 포트폴리오 삭제
app.delete("/make-server-45357f6a/portfolio/:portfolioId", async (c) => {
  try {
    const portfolioId = c.req.param('portfolioId');
    
    const portfolio = await kv.get(`portfolio:${portfolioId}`);
    if (!portfolio) {
      return c.json({ error: 'Portfolio not found' }, 404);
    }

    await kv.del(`portfolio:${portfolioId}`);

    return c.json({ success: true });
  } catch (error) {
    console.log('Delete portfolio error:', error);
    return c.json({ error: 'Failed to delete portfolio' }, 500);
  }
});

export default app;