import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useClass } from "./ClassContext";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Users, 
  FileText, 
  Calendar, 
  TrendingUp,
  User,
  Download,
  Star,
  MessageSquare,
  Eye
} from "lucide-react";

interface AssignmentSubmission {
  id: string;
  postId: string;
  studentId: string;
  studentName: string;
  files: FileAttachment[];
  comment: string;
  status: 'not_submitted' | 'submitted' | 'late' | 'graded';
  submittedAt?: string;
  grade?: number;
  feedback?: string;
  gradedAt?: string;
}

interface FileAttachment {
  id: string;
  name: string;
  size: string;
  type: string;
  url: string;
}

interface AssignmentPost {
  id: string;
  title: string;
  content: string;
  type: string;
  author: string;
  createdAt: string;
  attachments?: FileAttachment[];
}

export function AssignmentTrackingPanel() {
  const { students } = useClass();
  const [assignments, setAssignments] = useState<AssignmentPost[]>([]);
  const [submissions, setSubmissions] = useState<{ [postId: string]: AssignmentSubmission[] }>({});
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);
  const [gradingStudent, setGradingStudent] = useState<string | null>(null);
  const [gradeValue, setGradeValue] = useState<number>(0);
  const [feedbackValue, setFeedbackValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadAssignments();
  }, []);

  useEffect(() => {
    if (assignments.length > 0) {
      assignments.forEach(assignment => {
        loadSubmissions(assignment.id);
      });
    }
  }, [assignments]);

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

  // 과제 목록 로드
  const loadAssignments = async () => {
    try {
      setIsLoading(true);
      const data = await apiCall('/posts');
      if (data.success) {
        const assignmentPosts = data.posts.filter((post: any) => post.type === 'assignment');
        setAssignments(assignmentPosts);
      }
    } catch (error) {
      console.error('Failed to load assignments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 과제 제출 현황 로드
  const loadSubmissions = async (postId: string) => {
    try {
      const data = await apiCall(`/assignments/${postId}/submissions`);
      if (data.success) {
        setSubmissions(prev => ({
          ...prev,
          [postId]: data.submissions || []
        }));
      }
    } catch (error) {
      console.error('Failed to load submissions:', error);
    }
  };

  // 과제 채점
  const gradeAssignment = async (postId: string, studentId: string) => {
    try {
      const gradeData = {
        grade: gradeValue,
        feedback: feedbackValue
      };

      const data = await apiCall(`/assignments/${postId}/grade/${studentId}`, {
        method: 'PATCH',
        body: JSON.stringify(gradeData)
      });

      if (data.success) {
        await loadSubmissions(postId);
        setGradingStudent(null);
        setGradeValue(0);
        setFeedbackValue("");
      }
    } catch (error) {
      console.error('Failed to grade assignment:', error);
    }
  };

  // 학생별 제출 현황 계산
  const getStudentSubmissionStats = (studentId: string) => {
    const totalAssignments = assignments.length;
    let submitted = 0;
    let graded = 0;
    let averageGrade = 0;
    let totalGrade = 0;
    let gradedCount = 0;

    assignments.forEach(assignment => {
      const submission = (submissions[assignment.id] || []).find(sub => sub.studentId === studentId);
      if (submission) {
        if (submission.status !== 'not_submitted') {
          submitted++;
        }
        if (submission.status === 'graded' && submission.grade !== undefined) {
          graded++;
          totalGrade += submission.grade;
          gradedCount++;
        }
      }
    });

    if (gradedCount > 0) {
      averageGrade = totalGrade / gradedCount;
    }

    return {
      totalAssignments,
      submitted,
      graded,
      averageGrade,
      submissionRate: totalAssignments > 0 ? (submitted / totalAssignments) * 100 : 0
    };
  };

  // 전체 통계 계산
  const getOverallStats = () => {
    const totalAssignments = assignments.length;
    const totalStudents = students.length;
    let totalSubmissions = 0;
    let totalGradedSubmissions = 0;

    assignments.forEach(assignment => {
      const assignmentSubmissions = submissions[assignment.id] || [];
      totalSubmissions += assignmentSubmissions.filter(sub => sub.status !== 'not_submitted').length;
      totalGradedSubmissions += assignmentSubmissions.filter(sub => sub.status === 'graded').length;
    });

    const expectedSubmissions = totalAssignments * totalStudents;
    const submissionRate = expectedSubmissions > 0 ? (totalSubmissions / expectedSubmissions) * 100 : 0;
    const gradingRate = totalSubmissions > 0 ? (totalGradedSubmissions / totalSubmissions) * 100 : 0;

    return {
      totalAssignments,
      totalStudents,
      totalSubmissions,
      totalGradedSubmissions,
      submissionRate,
      gradingRate,
      expectedSubmissions
    };
  };

  const overallStats = getOverallStats();
  const selectedAssignmentData = assignments.find(a => a.id === selectedAssignment);
  const selectedAssignmentSubmissions = selectedAssignment ? (submissions[selectedAssignment] || []) : [];

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <CheckCircle className="w-6 h-6 text-blue-600" />
          <h1 className="text-blue-800 text-center font-semibold text-xl">
            📊 과제 제출 현황 추적
          </h1>
          <CheckCircle className="w-6 h-6 text-blue-600" />
        </div>
        <p className="text-blue-700 text-center font-medium">
          학생들의 과제 제출 현황을 실시간으로 모니터링하고 관리해보세요! ✨
        </p>
      </div>

      {/* 전체 통계 */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 text-center">
            <FileText className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-800">{overallStats.totalAssignments}</div>
            <div className="text-sm text-blue-600">전체 과제</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-800">{Math.round(overallStats.submissionRate)}%</div>
            <div className="text-sm text-green-600">평균 제출률</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4 text-center">
            <Star className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-orange-800">{Math.round(overallStats.gradingRate)}%</div>
            <div className="text-sm text-orange-600">채점 완료율</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-800">{overallStats.totalStudents}</div>
            <div className="text-sm text-purple-600">참여 학생</div>
          </CardContent>
        </Card>
      </div>

      {/* 탭 시스템 */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">전체 현황</TabsTrigger>
          <TabsTrigger value="assignments">과제별 현황</TabsTrigger>
          <TabsTrigger value="students">학생별 현황</TabsTrigger>
        </TabsList>

        {/* 전체 현황 탭 */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                📈 전체 제출 현황
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>전체 제출률</span>
                  <span className="font-semibold">{Math.round(overallStats.submissionRate)}%</span>
                </div>
                <Progress value={overallStats.submissionRate} className="h-3" />
                
                <div className="flex justify-between items-center">
                  <span>채점 완료율</span>
                  <span className="font-semibold">{Math.round(overallStats.gradingRate)}%</span>
                </div>
                <Progress value={overallStats.gradingRate} className="h-3" />

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-800">{overallStats.totalSubmissions}</div>
                    <div className="text-sm text-blue-600">총 제출 수</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-800">{overallStats.totalGradedSubmissions}</div>
                    <div className="text-sm text-green-600">채점 완료</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 최근 과제 현황 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                🕐 최근 과제 현황
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {assignments.slice(0, 5).map(assignment => {
                  const assignmentSubmissions = submissions[assignment.id] || [];
                  const submissionCount = assignmentSubmissions.filter(sub => sub.status !== 'not_submitted').length;
                  const submissionRate = students.length > 0 ? (submissionCount / students.length) * 100 : 0;

                  return (
                    <div key={assignment.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-medium text-gray-800">{assignment.title}</h4>
                        <Badge variant="outline" className={`${submissionRate >= 80 ? 'border-green-500 text-green-700' : submissionRate >= 50 ? 'border-yellow-500 text-yellow-700' : 'border-red-500 text-red-700'}`}>
                          {submissionCount}/{students.length} 제출
                        </Badge>
                      </div>
                      <Progress value={submissionRate} className="h-2 mb-2" />
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>제출률: {Math.round(submissionRate)}%</span>
                        <span>{new Date(assignment.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 과제별 현황 탭 */}
        <TabsContent value="assignments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                📝 과제 목록
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {assignments.map(assignment => {
                  const assignmentSubmissions = submissions[assignment.id] || [];
                  const submissionCount = assignmentSubmissions.filter(sub => sub.status !== 'not_submitted').length;
                  const gradedCount = assignmentSubmissions.filter(sub => sub.status === 'graded').length;
                  const submissionRate = students.length > 0 ? (submissionCount / students.length) * 100 : 0;

                  return (
                    <div key={assignment.id} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-800">{assignment.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{new Date(assignment.createdAt).toLocaleDateString()}</p>
                        </div>
                        <Button
                          size="sm"
                          variant={selectedAssignment === assignment.id ? "default" : "outline"}
                          onClick={() => setSelectedAssignment(selectedAssignment === assignment.id ? null : assignment.id)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          {selectedAssignment === assignment.id ? '닫기' : '상세보기'}
                        </Button>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-3">
                        <div className="text-center p-2 bg-blue-50 rounded">
                          <div className="font-semibold text-blue-800">{submissionCount}/{students.length}</div>
                          <div className="text-xs text-blue-600">제출 현황</div>
                        </div>
                        <div className="text-center p-2 bg-green-50 rounded">
                          <div className="font-semibold text-green-800">{gradedCount}/{submissionCount}</div>
                          <div className="text-xs text-green-600">채점 현황</div>
                        </div>
                        <div className="text-center p-2 bg-orange-50 rounded">
                          <div className="font-semibold text-orange-800">{Math.round(submissionRate)}%</div>
                          <div className="text-xs text-orange-600">제출률</div>
                        </div>
                      </div>

                      <Progress value={submissionRate} className="h-2" />

                      {/* 상세 정보 */}
                      {selectedAssignment === assignment.id && (
                        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                          <h4 className="font-medium mb-3">📋 제출 현황 상세</h4>
                          <div className="space-y-2">
                            {students.map(student => {
                              const submission = assignmentSubmissions.find(sub => sub.studentId === student.id);
                              const statusInfo = getSubmissionStatusInfo(submission);

                              return (
                                <div key={student.id} className="flex justify-between items-center p-2 bg-white rounded border">
                                  <div className="flex items-center gap-3">
                                    <span className="font-medium">{student.name}</span>
                                    <Badge variant="outline" className={statusInfo.colorClass}>
                                      {statusInfo.icon} {statusInfo.text}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {submission && submission.status === 'submitted' && (
                                      <Dialog>
                                        <DialogTrigger asChild>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                              setGradingStudent(student.id);
                                              setGradeValue(submission.grade || 0);
                                              setFeedbackValue(submission.feedback || "");
                                            }}
                                          >
                                            <Star className="w-4 h-4 mr-1" />
                                            채점
                                          </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                          <DialogHeader>
                                            <DialogTitle>과제 채점 - {student.name}</DialogTitle>
                                          </DialogHeader>
                                          <div className="space-y-4">
                                            <div>
                                              <label className="text-sm font-medium">점수 (0-100)</label>
                                              <Input
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={gradeValue}
                                                onChange={(e) => setGradeValue(parseInt(e.target.value) || 0)}
                                                className="mt-1"
                                              />
                                            </div>
                                            <div>
                                              <label className="text-sm font-medium">피드백</label>
                                              <Textarea
                                                value={feedbackValue}
                                                onChange={(e) => setFeedbackValue(e.target.value)}
                                                placeholder="학생에게 전달할 피드백을 입력하세요"
                                                className="mt-1"
                                              />
                                            </div>
                                            {submission.files && submission.files.length > 0 && (
                                              <div>
                                                <label className="text-sm font-medium">제출 파일</label>
                                                <div className="mt-2 space-y-2">
                                                  {submission.files.map((file) => (
                                                    <div key={file.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                                      <span className="text-sm">{file.name} ({file.size})</span>
                                                      <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => window.open(file.url, '_blank')}
                                                      >
                                                        <Download className="w-4 h-4" />
                                                      </Button>
                                                    </div>
                                                  ))}
                                                </div>
                                              </div>
                                            )}
                                            <div className="flex gap-2 justify-end">
                                              <Button
                                                onClick={() => gradeAssignment(assignment.id, student.id)}
                                                className="bg-green-600 hover:bg-green-700 text-white"
                                              >
                                                채점 완료
                                              </Button>
                                            </div>
                                          </div>
                                        </DialogContent>
                                      </Dialog>
                                    )}
                                    {submission && submission.status === 'graded' && (
                                      <Badge className="bg-green-100 text-green-800 border-green-200">
                                        {submission.grade}점
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 학생별 현황 탭 */}
        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                👥 학생별 제출 현황
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {students.map(student => {
                  const stats = getStudentSubmissionStats(student.id);
                  
                  return (
                    <div key={student.id} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-800">{student.name}</h3>
                          <p className="text-sm text-gray-600">Lv.{student.level} • {student.job}</p>
                        </div>
                        <Badge variant="outline" className={getPerformanceBadgeClass(stats.submissionRate)}>
                          {Math.round(stats.submissionRate)}% 제출률
                        </Badge>
                      </div>

                      <div className="grid grid-cols-4 gap-3 mb-3">
                        <div className="text-center p-2 bg-blue-50 rounded">
                          <div className="font-semibold text-blue-800">{stats.submitted}/{stats.totalAssignments}</div>
                          <div className="text-xs text-blue-600">제출 현황</div>
                        </div>
                        <div className="text-center p-2 bg-green-50 rounded">
                          <div className="font-semibold text-green-800">{stats.graded}</div>
                          <div className="text-xs text-green-600">채점 완료</div>
                        </div>
                        <div className="text-center p-2 bg-purple-50 rounded">
                          <div className="font-semibold text-purple-800">{stats.averageGrade.toFixed(1)}</div>
                          <div className="text-xs text-purple-600">평균 점수</div>
                        </div>
                        <div className="text-center p-2 bg-orange-50 rounded">
                          <div className="font-semibold text-orange-800">{Math.round(stats.submissionRate)}%</div>
                          <div className="text-xs text-orange-600">제출률</div>
                        </div>
                      </div>

                      <Progress value={stats.submissionRate} className="h-2" />

                      {/* 과제별 제출 상태 */}
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {assignments.slice(0, 4).map(assignment => {
                          const submission = (submissions[assignment.id] || []).find(sub => sub.studentId === student.id);
                          const statusInfo = getSubmissionStatusInfo(submission);

                          return (
                            <div key={assignment.id} className="flex justify-between items-center p-2 bg-gray-50 rounded text-sm">
                              <span className="truncate mr-2">{assignment.title}</span>
                              <Badge size="sm" variant="outline" className={statusInfo.colorClass}>
                                {statusInfo.icon}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// 제출 상태 정보 반환
function getSubmissionStatusInfo(submission?: AssignmentSubmission) {
  if (!submission || submission.status === 'not_submitted') {
    return {
      text: '미제출',
      icon: '⏳',
      colorClass: 'border-gray-500 text-gray-700'
    };
  }
  
  switch (submission.status) {
    case 'submitted':
      return {
        text: '제출완료',
        icon: '✅',
        colorClass: 'border-blue-500 text-blue-700'
      };
    case 'late':
      return {
        text: '지각제출',
        icon: '⚠️',
        colorClass: 'border-yellow-500 text-yellow-700'
      };
    case 'graded':
      return {
        text: `채점완료 (${submission.grade}점)`,
        icon: '⭐',
        colorClass: 'border-green-500 text-green-700'
      };
    default:
      return {
        text: '미제출',
        icon: '⏳',
        colorClass: 'border-gray-500 text-gray-700'
      };
  }
}

// 성과 배지 클래스 반환
function getPerformanceBadgeClass(submissionRate: number) {
  if (submissionRate >= 80) {
    return 'border-green-500 text-green-700 bg-green-50';
  } else if (submissionRate >= 60) {
    return 'border-yellow-500 text-yellow-700 bg-yellow-50';
  } else {
    return 'border-red-500 text-red-700 bg-red-50';
  }
}