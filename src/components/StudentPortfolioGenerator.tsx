import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Progress } from "./ui/progress";
import { useClass } from "./ClassContext";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { 
  FileText, 
  Download, 
  TrendingUp, 
  Star, 
  Calendar, 
  User, 
  BarChart3,
  LineChart,
  Award,
  CheckCircle,
  Clock,
  AlertCircle,
  Users,
  Target,
  BookOpen,
  Filter,
  Printer,
  Eye
} from "lucide-react";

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

export function StudentPortfolioGenerator() {
  const { students } = useClass();
  const [portfolios, setPortfolios] = useState<{ [studentId: string]: PortfolioData }>({});
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [dateRange, setDateRange] = useState({
    start: "",
    end: new Date().toISOString().split('T')[0]
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [currentViewStudent, setCurrentViewStudent] = useState<string>("");

  useEffect(() => {
    // 기본 날짜 범위 설정 (현재 학기 시작)
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // 3월~8월은 1학기, 9월~2월은 2학기로 가정
    const semesterStart = currentMonth >= 2 && currentMonth <= 7 
      ? new Date(currentYear, 2, 1) // 3월 1일
      : currentMonth >= 8 
        ? new Date(currentYear, 8, 1) // 9월 1일
        : new Date(currentYear - 1, 8, 1); // 작년 9월 1일

    setDateRange({
      start: semesterStart.toISOString().split('T')[0],
      end: now.toISOString().split('T')[0]
    });
  }, []);

  // API 호출 함수
  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-45357f6a${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    if (!response.ok) {
      throw new Error(`API call failed: ${response.statusText}`);
    }
    
    return await response.json();
  };

  // 개별 학생 포트폴리오 생성
  const generateStudentPortfolio = async (studentId: string, studentName: string) => {
    try {
      setIsGenerating(true);
      
      const data = await apiCall(`/portfolio/generate/${studentId}`, {
        method: 'POST',
        body: JSON.stringify({
          studentName,
          dateRange: dateRange.start && dateRange.end ? dateRange : null
        })
      });

      if (data.success) {
        setPortfolios(prev => ({
          ...prev,
          [studentId]: data.portfolio
        }));
        return data.portfolio;
      }
    } catch (error) {
      console.error('Failed to generate portfolio:', error);
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  // 전체 학생 포트폴리오 생성
  const generateAllPortfolios = async () => {
    try {
      setIsGeneratingAll(true);
      
      const data = await apiCall('/portfolio/generate-all', {
        method: 'POST',
        body: JSON.stringify({
          students: students.map(s => ({ id: s.id, name: s.name })),
          dateRange: dateRange.start && dateRange.end ? dateRange : null
        })
      });

      if (data.success) {
        const portfolioMap: { [key: string]: PortfolioData } = {};
        data.portfolios.forEach((portfolio: PortfolioData) => {
          portfolioMap[portfolio.studentId] = portfolio;
        });
        setPortfolios(portfolioMap);
      }
    } catch (error) {
      console.error('Failed to generate all portfolios:', error);
    } finally {
      setIsGeneratingAll(false);
    }
  };

  // 기존 포트폴리오 로드
  const loadStudentPortfolio = async (studentId: string) => {
    try {
      const data = await apiCall(`/portfolio/${studentId}?latest=true`);
      if (data.success) {
        setPortfolios(prev => ({
          ...prev,
          [studentId]: data.portfolio
        }));
      }
    } catch (error) {
      console.error('Failed to load portfolio:', error);
    }
  };

  // 포트폴리오 다운로드 (PDF 형태의 HTML)
  const downloadPortfolio = (portfolio: PortfolioData) => {
    const htmlContent = generatePortfolioHTML(portfolio);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${portfolio.studentName}_포트폴리오_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // HTML 포트폴리오 생성
  const generatePortfolioHTML = (portfolio: PortfolioData) => {
    return `
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${portfolio.studentName} 학습 포트폴리오</title>
    <style>
        body { font-family: 'Noto Sans KR', sans-serif; margin: 20px; line-height: 1.6; }
        .header { text-align: center; border-bottom: 2px solid #e8b4cb; padding-bottom: 20px; margin-bottom: 30px; }
        .section { margin-bottom: 30px; page-break-inside: avoid; }
        .stats { display: flex; justify-content: space-around; margin: 20px 0; }
        .stat-card { text-align: center; padding: 15px; border: 1px solid #e6dff0; border-radius: 8px; }
        .assignments { margin-top: 20px; }
        .assignment { border: 1px solid #e6dff0; margin: 10px 0; padding: 15px; border-radius: 8px; }
        .achievement { background: #f0edf7; padding: 10px; margin: 5px 0; border-radius: 5px; }
        @media print { body { margin: 0; } .no-print { display: none; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>🎓 ${portfolio.studentName} 학습 포트폴리오</h1>
        <p>생성일: ${new Date(portfolio.generatedAt).toLocaleDateString('ko-KR')}</p>
    </div>

    <div class="section">
        <h2>📊 학습 현황 요약</h2>
        <div class="stats">
            <div class="stat-card">
                <h3>전체 과제</h3>
                <p style="font-size: 24px; color: #e8b4cb;">${portfolio.statistics.totalAssignments}개</p>
            </div>
            <div class="stat-card">
                <h3>제출 과제</h3>
                <p style="font-size: 24px; color: #e8b4cb;">${portfolio.statistics.submittedAssignments}개</p>
            </div>
            <div class="stat-card">
                <h3>평균 점수</h3>
                <p style="font-size: 24px; color: #e8b4cb;">${portfolio.statistics.averageGrade.toFixed(1)}점</p>
            </div>
            <div class="stat-card">
                <h3>제출률</h3>
                <p style="font-size: 24px; color: #e8b4cb;">${portfolio.statistics.submissionRate.toFixed(1)}%</p>
            </div>
        </div>
    </div>

    ${portfolio.statistics.strengthAreas.length > 0 ? `
    <div class="section">
        <h2>💪 강점 영역</h2>
        ${portfolio.statistics.strengthAreas.map(area => `<div class="achievement">✨ ${area}</div>`).join('')}
    </div>
    ` : ''}

    ${portfolio.statistics.improvementAreas.length > 0 ? `
    <div class="section">
        <h2>📈 개선 영역</h2>
        ${portfolio.statistics.improvementAreas.map(area => `<div class="achievement">🎯 ${area}</div>`).join('')}
    </div>
    ` : ''}

    ${portfolio.achievements.length > 0 ? `
    <div class="section">
        <h2>🏆 성취 내역</h2>
        ${portfolio.achievements.map(achievement => `
            <div class="achievement">
                <strong>${achievement.title}</strong><br>
                ${achievement.description}<br>
                <small>달성일: ${new Date(achievement.achievedAt).toLocaleDateString('ko-KR')}</small>
            </div>
        `).join('')}
    </div>
    ` : ''}

    <div class="section">
        <h2>📚 과제 제출 이력</h2>
        <div class="assignments">
            ${portfolio.assignments.map(assignment => `
                <div class="assignment">
                    <h3>${assignment.title}</h3>
                    <p><strong>상태:</strong> ${getStatusText(assignment.status)}</p>
                    ${assignment.submittedAt ? `<p><strong>제출일:</strong> ${new Date(assignment.submittedAt).toLocaleDateString('ko-KR')}</p>` : ''}
                    ${assignment.grade !== undefined ? `<p><strong>점수:</strong> ${assignment.grade}점</p>` : ''}
                    ${assignment.feedback ? `<p><strong>피드백:</strong> ${assignment.feedback}</p>` : ''}
                </div>
            `).join('')}
        </div>
    </div>

    <div class="section" style="text-align: center; margin-top: 50px; color: #666;">
        <p>이 포트폴리오는 RPG 학급운영 시스템에서 자동 생성되었습니다.</p>
    </div>
</body>
</html>
    `;
  };

  // 성과 등급 계산
  const getPerformanceGrade = (statistics: StudentStatistics) => {
    const score = (statistics.averageGrade * 0.4) + (statistics.submissionRate * 0.4) + (Math.max(0, statistics.improvementRate) * 0.2);
    
    if (score >= 90) return { grade: 'A+', color: 'text-green-700 bg-green-100' };
    if (score >= 80) return { grade: 'A', color: 'text-green-600 bg-green-50' };
    if (score >= 70) return { grade: 'B+', color: 'text-blue-600 bg-blue-50' };
    if (score >= 60) return { grade: 'B', color: 'text-blue-500 bg-blue-50' };
    return { grade: 'C', color: 'text-orange-600 bg-orange-50' };
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'submitted': return '✅ 제출 완료';
      case 'late': return '⚠️ 지각 제출';
      case 'graded': return '⭐ 채점 완료';
      case 'not_submitted': return '❌ 미제출';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'border-blue-500 text-blue-700 bg-blue-50';
      case 'late': return 'border-yellow-500 text-yellow-700 bg-yellow-50';
      case 'graded': return 'border-green-500 text-green-700 bg-green-50';
      case 'not_submitted': return 'border-red-500 text-red-700 bg-red-50';
      default: return 'border-gray-500 text-gray-700 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <FileText className="w-6 h-6 text-purple-600" />
          <h1 className="text-purple-800 text-center font-semibold text-xl">
            📄 학생 포트폴리오 자동 생성
          </h1>
          <FileText className="w-6 h-6 text-purple-600" />
        </div>
        <p className="text-purple-700 text-center font-medium">
          학생들의 학습 이력을 자동으로 분석하여 포트폴리오를 생성합니다! ✨
        </p>
      </div>

      {/* 생성 옵션 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            🎯 포트폴리오 생성 옵션
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">시작 날짜</label>
              <Input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">종료 날짜</label>
              <Input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">개별 생성</label>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg"
              >
                <option value="">학생 선택</option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => {
                if (selectedStudent) {
                  const student = students.find(s => s.id === selectedStudent);
                  if (student) {
                    generateStudentPortfolio(selectedStudent, student.name);
                  }
                }
              }}
              disabled={!selectedStudent || isGenerating}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <User className="w-4 h-4 mr-2" />
              {isGenerating ? '생성 중...' : '개별 생성'}
            </Button>

            <Button
              onClick={generateAllPortfolios}
              disabled={isGeneratingAll}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Users className="w-4 h-4 mr-2" />
              {isGeneratingAll ? '생성 중...' : '전체 생성'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 포트폴리오 목록 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            📋 생성된 포트폴리오 목록
          </CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(portfolios).length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p className="text-gray-600">생성된 포트폴리오가 없습니다</p>
              <p className="text-sm text-gray-500">위의 옵션을 설정하고 포트폴리오를 생성해보세요</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.values(portfolios).map((portfolio) => {
                const performance = getPerformanceGrade(portfolio.statistics);
                
                return (
                  <div key={portfolio.studentId} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-gray-800">{portfolio.studentName}</h3>
                      <Badge className={performance.color}>
                        {performance.grade}등급
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div className="text-center p-2 bg-blue-50 rounded">
                        <div className="font-semibold text-blue-800">{portfolio.statistics.totalAssignments}</div>
                        <div className="text-blue-600 text-xs">전체 과제</div>
                      </div>
                      <div className="text-center p-2 bg-green-50 rounded">
                        <div className="font-semibold text-green-800">{portfolio.statistics.averageGrade.toFixed(1)}</div>
                        <div className="text-green-600 text-xs">평균 점수</div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() => setCurrentViewStudent(portfolio.studentId)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            상세보기
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>{portfolio.studentName} 포트폴리오</DialogTitle>
                          </DialogHeader>
                          <PortfolioDetailView portfolio={portfolio} />
                        </DialogContent>
                      </Dialog>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadPortfolio(portfolio)}
                      >
                        <Download className="w-4 h-4 mr-1" />
                        다운로드
                      </Button>
                    </div>

                    <div className="text-xs text-gray-500 mt-2">
                      생성일: {new Date(portfolio.generatedAt).toLocaleDateString('ko-KR')}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// 포트폴리오 상세보기 컴포넌트
function PortfolioDetailView({ portfolio }: { portfolio: PortfolioData }) {
  const performance = getPerformanceGrade(portfolio.statistics);

  const getPerformanceGrade = (statistics: StudentStatistics) => {
    const score = (statistics.averageGrade * 0.4) + (statistics.submissionRate * 0.4) + (Math.max(0, statistics.improvementRate) * 0.2);
    
    if (score >= 90) return { grade: 'A+', color: 'text-green-700 bg-green-100' };
    if (score >= 80) return { grade: 'A', color: 'text-green-600 bg-green-50' };
    if (score >= 70) return { grade: 'B+', color: 'text-blue-600 bg-blue-50' };
    if (score >= 60) return { grade: 'B', color: 'text-blue-500 bg-blue-50' };
    return { grade: 'C', color: 'text-orange-600 bg-orange-50' };
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'submitted': return '✅ 제출 완료';
      case 'late': return '⚠️ 지각 제출';
      case 'graded': return '⭐ 채점 완료';
      case 'not_submitted': return '❌ 미제출';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'border-blue-500 text-blue-700 bg-blue-50';
      case 'late': return 'border-yellow-500 text-yellow-700 bg-yellow-50';
      case 'graded': return 'border-green-500 text-green-700 bg-green-50';
      case 'not_submitted': return 'border-red-500 text-red-700 bg-red-50';
      default: return 'border-gray-500 text-gray-700 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* 요약 통계 */}
      <div className="grid grid-cols-4 gap-4">
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-800">{portfolio.statistics.totalAssignments}</div>
          <div className="text-sm text-blue-600">전체 과제</div>
        </div>
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-800">{portfolio.statistics.averageGrade.toFixed(1)}</div>
          <div className="text-sm text-green-600">평균 점수</div>
        </div>
        <div className="text-center p-4 bg-purple-50 rounded-lg">
          <div className="text-2xl font-bold text-purple-800">{portfolio.statistics.submissionRate.toFixed(1)}%</div>
          <div className="text-sm text-purple-600">제출률</div>
        </div>
        <div className="text-center p-4 bg-orange-50 rounded-lg">
          <Badge className={`${performance.color} text-lg`}>
            {performance.grade}등급
          </Badge>
          <div className="text-sm text-orange-600 mt-1">종합 평가</div>
        </div>
      </div>

      <Tabs defaultValue="assignments" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="assignments">과제 이력</TabsTrigger>
          <TabsTrigger value="growth">성장 추이</TabsTrigger>
          <TabsTrigger value="achievements">성취 사항</TabsTrigger>
          <TabsTrigger value="analysis">분석 결과</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments" className="space-y-3">
          {portfolio.assignments.map((assignment) => (
            <div key={assignment.id} className="p-4 border rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-medium">{assignment.title}</h4>
                <Badge variant="outline" className={getStatusColor(assignment.status)}>
                  {getStatusText(assignment.status)}
                </Badge>
              </div>
              
              <div className="text-sm text-gray-600 space-y-1">
                {assignment.submittedAt && (
                  <div>제출일: {new Date(assignment.submittedAt).toLocaleDateString('ko-KR')}</div>
                )}
                {assignment.grade !== undefined && (
                  <div>점수: <span className="font-medium">{assignment.grade}점</span></div>
                )}
                {assignment.feedback && (
                  <div>피드백: {assignment.feedback}</div>
                )}
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="growth" className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-3">📈 월별 성장 추이</h4>
            <div className="space-y-3">
              {portfolio.growth.map((data) => (
                <div key={data.date} className="flex justify-between items-center p-3 bg-white rounded border">
                  <span>{data.date}</span>
                  <div className="flex gap-4 text-sm">
                    <span>평균: {data.averageGrade.toFixed(1)}점</span>
                    <span>제출률: {data.submissionRate.toFixed(1)}%</span>
                    <span>과제수: {data.assignmentCount}개</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-3">
          {portfolio.achievements.length > 0 ? (
            portfolio.achievements.map((achievement, index) => (
              <div key={index} className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-5 h-5 text-yellow-600" />
                  <h4 className="font-medium text-yellow-800">{achievement.title}</h4>
                  <Badge variant="outline" className="text-xs">
                    {achievement.category}
                  </Badge>
                </div>
                <p className="text-yellow-700 text-sm">{achievement.description}</p>
                <p className="text-yellow-600 text-xs mt-1">
                  달성일: {new Date(achievement.achievedAt).toLocaleDateString('ko-KR')}
                </p>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Award className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>아직 달성한 성취가 없습니다</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          {/* 강점 영역 */}
          {portfolio.statistics.strengthAreas.length > 0 && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-medium text-green-800 mb-3 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                💪 강점 영역
              </h4>
              <div className="space-y-2">
                {portfolio.statistics.strengthAreas.map((area, index) => (
                  <div key={index} className="flex items-center gap-2 text-green-700">
                    <CheckCircle className="w-4 h-4" />
                    {area}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 개선 영역 */}
          {portfolio.statistics.improvementAreas.length > 0 && (
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <h4 className="font-medium text-orange-800 mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" />
                📈 개선 영역
              </h4>
              <div className="space-y-2">
                {portfolio.statistics.improvementAreas.map((area, index) => (
                  <div key={index} className="flex items-center gap-2 text-orange-700">
                    <AlertCircle className="w-4 h-4" />
                    {area}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 개선율 */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-3">📊 성장률 분석</h4>
            <div className="flex items-center gap-4">
              <div className="text-2xl font-bold text-blue-800">
                {portfolio.statistics.improvementRate > 0 ? '+' : ''}{portfolio.statistics.improvementRate.toFixed(1)}점
              </div>
              <div className="text-blue-700">
                {portfolio.statistics.improvementRate > 0 ? '🔺 성적이 향상되었습니다!' : 
                 portfolio.statistics.improvementRate < 0 ? '🔻 성적 관리가 필요합니다.' : 
                 '➡️ 성적이 유지되고 있습니다.'}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}