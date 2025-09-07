import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { 
  FileText, 
  User, 
  TrendingUp, 
  Award, 
  Target, 
  Calendar,
  BookOpen,
  Heart,
  Palette,
  Users,
  Zap,
  MessageSquare,
  Star,
  Trophy,
  Download,
  Printer,
  Share2,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Clock,
  Gift,
  Crown,
  Sparkles,
  FileCheck,
  Upload
} from "lucide-react";

export function PortfolioPanel() {
  const { students } = useClass();
  const [selectedStudentIndex, setSelectedStudentIndex] = useState(0);

  if (students.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">학생이 없습니다.</p>
        </div>
      </div>
    );
  }

  const selectedStudent = students[selectedStudentIndex];

  const nextStudent = () => {
    setSelectedStudentIndex((prev) => (prev + 1) % students.length);
  };

  const prevStudent = () => {
    setSelectedStudentIndex((prev) => (prev - 1 + students.length) % students.length);
  };

  const getGradeInKorean = (grade: string) => {
    switch(grade) {
      case 'high': return '상';
      case 'medium': return '중';
      case 'low': return '하';
      default: return '-';
    }
  };

  // 학습/제출 미션만 카운트하는 함수
  const getCompletedMissionCount = () => {
    return selectedStudent.personalData.missionHistory.filter(mission => 
      mission.title.includes('📚') || // 학습 미션
      mission.title.includes('📝') || // 제출 미션
      mission.title.includes('✍️') || // 과제 미션
      mission.title.includes('📋') ||  // 과제 관련
      mission.title.includes('📄')    // 문서 관련
    ).length;
  };

  // 현재 칭호 개수 계산 - 실제 학생이 가진 칭호만 카운트
  const getTitleCount = () => {
    // 학생이 실제로 보유한 칭호 개수 반환
    return selectedStudent.personalData?.titles?.length || 0;
  };

  // 모든 학생의 제출 미션 가져오기
  const getAllSubmissionMissions = () => {
    const allSubmissions: any[] = [];
    
    students.forEach(student => {
      student.personalData.submissionHistory.forEach(submission => {
        allSubmissions.push({
          ...submission,
          studentName: student.name,
          studentNumber: student.number
        });
      });
    });
    
    return allSubmissions.sort((a, b) => b.submittedDate.getTime() - a.submittedDate.getTime());
  };

  return (
    <div className="space-y-6">
      {/* 헤더 영역 - 개선된 디자인 */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent"></div>
        <div className="relative p-8 text-white">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">학생 포트폴리오 시스템</h1>
                <p className="text-indigo-100 text-lg">
                  Student Portfolio Management System
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-2xl p-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={prevStudent}
                className="text-white hover:bg-white/20 rounded-xl"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <div className="text-center px-4">
                <div className="text-sm text-indigo-100">학생</div>
                <div className="font-bold text-lg">{selectedStudentIndex + 1} / {students.length}</div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={nextStudent}
                className="text-white hover:bg-white/20 rounded-xl"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
          
          {/* 현재 학생 정보 */}
          <div className="flex items-center justify-between bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <div className="flex items-center gap-6">
              <Avatar className="w-16 h-16 border-4 border-white/30">
                <AvatarFallback className="text-indigo-700 text-2xl font-bold bg-white">
                  {selectedStudent.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-2xl font-bold mb-2">{selectedStudent.name}의 포트폴리오</h2>
                <div className="flex items-center gap-4">
                  <Badge className="bg-white/20 text-white py-1 px-3">
                    {selectedStudent.number}번
                  </Badge>
                  <Badge className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white py-1 px-3">
                    Level {selectedStudent.level}
                  </Badge>
                  <span className="text-sm text-indigo-100">
                    생성일: {new Date().toLocaleDateString('ko-KR')}
                  </span>
                </div>
              </div>
            </div>
            
            {/* 액션 버튼들 - 개선된 디자인 */}
            <div className="flex gap-3">
              <Button 
                variant="ghost"
                onClick={() => {
                  // PDF 다운로드 기능 구현
                  const printWindow = window.open('', '_blank');
                  if (printWindow) {
                    printWindow.document.write(`
                      <html>
                        <head>
                          <title>${selectedStudent.name} 포트폴리오</title>
                          <style>
                            body { 
                              font-family: 'Noto Sans KR', sans-serif; 
                              margin: 40px; 
                              line-height: 1.8;
                              color: #1a1a1a;
                            }
                            .header { 
                              text-align: center; 
                              margin-bottom: 40px; 
                              border-bottom: 3px solid #4f46e5;
                              padding-bottom: 30px;
                              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                              color: white;
                              padding: 40px;
                              border-radius: 15px;
                            }
                            .content { 
                              line-height: 1.8; 
                            }
                            .stats { 
                              display: grid; 
                              grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                              gap: 25px; 
                              margin: 30px 0; 
                            }
                            .stat-item { 
                              text-align: center; 
                              padding: 25px;
                              border: 2px solid #e5e7eb;
                              border-radius: 15px;
                              background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
                              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                            }
                            .section {
                              margin: 40px 0;
                              padding: 30px;
                              background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                              border-radius: 15px;
                              border-left: 5px solid #4f46e5;
                              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                            }
                            h1 { 
                              color: white; 
                              font-size: 2.5rem; 
                              margin-bottom: 10px;
                              text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
                            }
                            h2 { 
                              color: #4f46e5; 
                              font-size: 1.8rem; 
                              margin-bottom: 20px;
                              border-bottom: 2px solid #e5e7eb;
                              padding-bottom: 10px;
                            }
                            h3 { 
                              color: #1e293b; 
                              font-size: 1.2rem; 
                              margin-bottom: 10px;
                            }
                            .highlight { 
                              color: #4f46e5; 
                              font-weight: bold; 
                              font-size: 2rem;
                            }
                            .subtitle {
                              color: #94a3b8;
                              font-size: 1.2rem;
                            }
                            p { margin-bottom: 15px; }
                            strong { color: #374151; }
                          </style>
                        </head>
                        <body>
                          <div class="header">
                            <h1>🎓 ${selectedStudent.name} 학생 성장 포트폴리오</h1>
                            <p class="subtitle">Student Growth Portfolio</p>
                            <p>생성일: ${new Date().toLocaleDateString('ko-KR')}</p>
                          </div>
                          
                          <div class="content">
                            <div class="section">
                              <h2>📋 기본 정보</h2>
                              <p><strong>학생 이름:</strong> ${selectedStudent.name}</p>
                              <p><strong>학번:</strong> ${selectedStudent.number}번</p>
                              <p><strong>현재 레벨:</strong> Level ${selectedStudent.level}</p>
                              <p><strong>현재 직업:</strong> ${selectedStudent.job}</p>
                              <p><strong>경험치:</strong> ${selectedStudent.experience} / ${selectedStudent.experienceToNext}</p>
                              <p><strong>레벨 진행률:</strong> ${Math.round((selectedStudent.experience / selectedStudent.experienceToNext) * 100)}%</p>
                            </div>
                            
                            <div class="section">
                              <h2>🏆 주요 성과</h2>
                              <div class="stats">
                                <div class="stat-item">
                                  <h3>완료한 미션</h3>
                                  <p class="highlight">${getCompletedMissionCount()}</p>
                                  <p>개</p>
                                </div>
                                <div class="stat-item">
                                  <h3>받은 칭찬카드</h3>
                                  <p class="highlight">${selectedStudent.personalData.personalStats.praiseCardsReceived}</p>
                                  <p>장</p>
                                </div>
                                <div class="stat-item">
                                  <h3>보유 칭호</h3>
                                  <p class="highlight">${getTitleCount()}</p>
                                  <p>개</p>
                                </div>
                                <div class="stat-item">
                                  <h3>레벨업 횟수</h3>
                                  <p class="highlight">${selectedStudent.personalData.personalStats.levelUpCount}</p>
                                  <p>회</p>
                                </div>
                              </div>
                            </div>
                            
                            <div class="section">
                              <h2>💰 누적 획득 자원</h2>
                              <div class="stats">
                                <div class="stat-item">
                                  <h3>총 경험치</h3>
                                  <p class="highlight">${selectedStudent.personalData.personalStats.totalExpEarned.toLocaleString()}</p>
                                  <p>EXP</p>
                                </div>
                                <div class="stat-item">
                                  <h3>총 메소</h3>
                                  <p class="highlight">${selectedStudent.personalData.personalStats.totalMesoEarned.toLocaleString()}</p>
                                  <p>메소</p>
                                </div>
                                <div class="stat-item">
                                  <h3>총 다이아</h3>
                                  <p class="highlight">${selectedStudent.personalData.personalStats.totalDiamondEarned.toLocaleString()}</p>
                                  <p>다이아</p>
                                </div>
                              </div>
                            </div>
                            
                            <div class="section">
                              <h2>📊 학습 활동 통계</h2>
                              <p><strong>제출한 과제:</strong> ${selectedStudent.personalData.personalStats.submissionsCount}개</p>
                              <p><strong>완료한 전체 미션:</strong> ${selectedStudent.personalData.personalStats.totalMissionsCompleted}개</p>
                              <p><strong>완벽 출석일:</strong> ${selectedStudent.personalData.personalStats.perfectAttendanceDays}일</p>
                              <p><strong>현재 진행 미션:</strong> ${selectedStudent.missions ? selectedStudent.missions.filter((m: any) => !m.isCompleted).length : 0}개</p>
                            </div>
                            
                            <div class="section">
                              <h2>💼 현재 보유 자산</h2>
                              <p><strong>보유 메소:</strong> ${selectedStudent.meso.toLocaleString()} 메소</p>
                              <p><strong>보유 다이아:</strong> ${selectedStudent.diamond.toLocaleString()} 다이아</p>
                              <p><strong>인벤토리 아이템:</strong> ${selectedStudent.personalData.inventory.length}개</p>
                            </div>

                            <div class="section">
                              <h2>🎯 개인 설정</h2>
                              <p><strong>좌우명:</strong> "${selectedStudent.personalData.preferences.motto || "설정되지 않음"}"</p>
                              <p><strong>설정한 목표:</strong> ${selectedStudent.personalData.preferences.goals?.length || 0}개</p>
                            </div>
                          </div>
                        </body>
                      </html>
                    `);
                    printWindow.document.close();
                    setTimeout(() => {
                      printWindow.print();
                      printWindow.close();
                    }, 250);
                  }
                }}
                className="bg-white/20 hover:bg-white/30 text-white border border-white/30"
              >
                <Download className="w-4 h-4 mr-2" />
                PDF 다운로드
              </Button>
              <Button 
                variant="ghost" 
                className="bg-white/20 hover:bg-white/30 text-white border border-white/30"
              >
                <Printer className="w-4 h-4 mr-2" />
                인쇄하기
              </Button>
              <Button 
                variant="ghost" 
                className="bg-white/20 hover:bg-white/30 text-white border border-white/30"
              >
                <Share2 className="w-4 h-4 mr-2" />
                공유하기
              </Button>
            </div>
          </div>
        </div>
        
        {/* 장식적 요소 */}
        <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full"></div>
        <div className="absolute -bottom-6 -left-6 w-40 h-40 bg-white/5 rounded-full"></div>
      </div>

      {/* 포트폴리오 커버 - 간소화 */}
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200 shadow-lg">
        <CardContent className="p-6">
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">🎓</div>
            <h2 className="text-2xl font-bold text-indigo-900 mb-2">학생 성장 포트폴리오</h2>
            <div className="text-indigo-600 text-base mb-4">Student Growth Portfolio</div>
            <Separator className="bg-indigo-200 my-4" />
          </div>

          <div className="flex items-center justify-center gap-6 mb-6">
            <Avatar className="w-20 h-20 bg-indigo-200">
              <AvatarFallback className="text-indigo-700 text-2xl font-bold">
                {selectedStudent.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            
            <div className="text-center">
              <h3 className="text-xl font-bold text-indigo-900 mb-2">{selectedStudent.name}</h3>
              <div className="flex items-center justify-center gap-3 text-indigo-700">
                <Badge className="bg-indigo-200 text-indigo-800 py-1 px-3">
                  {selectedStudent.number}번
                </Badge>
                <Badge className="bg-gradient-to-r from-yellow-100 to-orange-100 text-orange-800 py-1 px-3">
                  Level {selectedStudent.level}
                </Badge>
              </div>
            </div>
          </div>

          {/* 수정된 통계 섹션 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-white rounded-lg border border-indigo-200">
              <Trophy className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
              <div className="text-sm text-indigo-600">완료 미션</div>
              <div className="font-semibold text-indigo-800">
                {getCompletedMissionCount()}개
              </div>
            </div>
            
            <div className="p-4 bg-white rounded-lg border border-indigo-200">
              <Star className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
              <div className="text-sm text-indigo-600">칭찬카드</div>
              <div className="font-semibold text-indigo-800">
                {selectedStudent.personalData.personalStats.praiseCardsReceived}장
              </div>
            </div>
            
            <div className="p-4 bg-white rounded-lg border border-indigo-200">
              <Crown className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
              <div className="text-sm text-indigo-600">얻은 칭호</div>
              <div className="font-semibold text-indigo-800">
                {getTitleCount()}개
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 수정된 탭 구조 */}
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-indigo-100">
          <TabsTrigger value="summary" className="data-[state=active]:bg-indigo-200">성장 요약</TabsTrigger>
          <TabsTrigger value="missions" className="data-[state=active]:bg-indigo-200">미션 기록</TabsTrigger>
          <TabsTrigger value="analytics" className="data-[state=active]:bg-indigo-200">종합 분석</TabsTrigger>
        </TabsList>

        {/* 성장 요약 탭 */}
        <TabsContent value="summary" className="space-y-6">
          {/* 핵심 성과 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Sparkles className="w-5 h-5" />
                핵심 성과 요약
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-2xl mb-2">📈</div>
                  <div className="text-sm text-blue-600">현재 레벨</div>
                  <div className="text-2xl font-bold text-blue-800">{selectedStudent.level}</div>
                </div>
                
                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-2xl mb-2">🎯</div>
                  <div className="text-sm text-green-600">완료 미션</div>
                  <div className="text-2xl font-bold text-green-800">
                    {getCompletedMissionCount()}
                  </div>
                </div>
                
                <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="text-2xl mb-2">⭐</div>
                  <div className="text-sm text-yellow-600">레벨업 횟수</div>
                  <div className="text-2xl font-bold text-yellow-800">
                    {selectedStudent.personalData.personalStats.levelUpCount}
                  </div>
                </div>
                
                <div className="text-center p-4 bg-pink-50 rounded-lg border border-pink-200">
                  <div className="text-2xl mb-2">💖</div>
                  <div className="text-sm text-pink-600">칭찬카드</div>
                  <div className="text-2xl font-bold text-pink-800">
                    {selectedStudent.personalData.personalStats.praiseCardsReceived}
                  </div>
                </div>
              </div>

              {/* 성장 그래프 */}
              <div className="mb-6">
                <h4 className="font-semibold text-indigo-800 mb-3">레벨 진행률</h4>
                <div className="bg-indigo-50 p-4 rounded-lg">
                  <div className="flex justify-between text-sm text-indigo-600 mb-2">
                    <span>Level {selectedStudent.level}</span>
                    <span>{selectedStudent.experience} / {selectedStudent.experienceToNext} EXP</span>
                  </div>
                  <Progress 
                    value={(selectedStudent.experience / selectedStudent.experienceToNext) * 100} 
                    className="h-4 bg-indigo-200"
                  />
                </div>
              </div>

              {/* 개인 정보 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-indigo-800 mb-3">개인 정보</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-indigo-600">학번:</span>
                      <span className="text-indigo-800 font-medium">{selectedStudent.number}번</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-600">현재 직업:</span>
                      <span className="text-indigo-800 font-medium">{selectedStudent.job}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-600">현재 칭호:</span>
                      <span className="text-indigo-800 font-medium">{selectedStudent.currentTitle || "없음"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-600">보유 메소:</span>
                      <span className="text-indigo-800 font-medium">{selectedStudent.meso.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-600">보유 다이아:</span>
                      <span className="text-indigo-800 font-medium">{selectedStudent.diamond.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-indigo-800 mb-3">개인 설정</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-indigo-600">좌우명:</span>
                      <p className="text-indigo-800 font-medium mt-1">
                        "{selectedStudent.personalData.preferences.motto || "설정되지 않음"}"
                      </p>
                    </div>
                    <div>
                      <span className="text-indigo-600">목표:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedStudent.personalData.preferences.goals?.map((goal, index) => (
                          <Badge key={index} className="bg-indigo-100 text-indigo-700 text-xs">
                            {goal}
                          </Badge>
                        )) || <span className="text-gray-500 text-xs">설정되지 않음</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 최근 활동 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Clock className="w-5 h-5" />
                최근 활동 기록
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-40">
                {selectedStudent.personalData.missionHistory.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    아직 활동 기록이 없습니다.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedStudent.personalData.missionHistory
                      .slice(-10)
                      .reverse()
                      .map((mission, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                          <div className="flex-1">
                            <div className="font-medium text-indigo-800">{mission.title}</div>
                            <div className="text-sm text-indigo-600">
                              {mission.completedDate?.toLocaleDateString()}
                              {mission.gradeLevel && (
                                <Badge className="ml-2 text-xs bg-indigo-200 text-indigo-800">
                                  {getGradeInKorean(mission.gradeLevel)}등급
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="text-right text-sm text-indigo-600">
                            <div>+{mission.expReward} EXP</div>
                            <div>+{mission.mesoReward || 0} 메소</div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 미션 기록 탭 - 개선된 버전 */}
        <TabsContent value="missions" className="space-y-6">
          {/* 개별 학생 미션 기록 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Target className="w-5 h-5" />
                {selectedStudent.name} 학생의 미션 완료 기록
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedStudent.personalData.missionHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  완료한 미션이 없습니다.
                </div>
              ) : (
                <ScrollArea className="h-80">
                  <div className="space-y-4">
                    {selectedStudent.personalData.missionHistory
                      .sort((a, b) => (b.completedDate?.getTime() || 0) - (a.completedDate?.getTime() || 0))
                      .map((mission, index) => (
                        <div key={index} className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <h4 className="font-semibold text-indigo-800">{mission.title}</h4>
                              <p className="text-sm text-indigo-600 mt-1">{mission.description}</p>
                            </div>
                            {mission.gradeLevel && (
                              <Badge className="bg-indigo-200 text-indigo-800">
                                {getGradeInKorean(mission.gradeLevel)}등급
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-4 text-indigo-600">
                              <span>📅 {mission.completedDate?.toLocaleDateString()}</span>
                              <span>🎯 {mission.type === 'completion' ? '완료형' : '평가형'}</span>
                            </div>
                            <div className="flex items-center gap-3 text-indigo-700">
                              <span>✨ +{mission.expReward} EXP</span>
                              <span>💰 +{mission.mesoReward || 0} 메소</span>
                              {mission.diamondReward && mission.diamondReward > 0 && (
                                <span>💎 +{mission.diamondReward} 다이아</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          {/* 전체 학생 제출 미션 모아보기 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Upload className="w-5 h-5" />
                전체 학생 제출 미션 기록
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-80">
                {getAllSubmissionMissions().length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    제출된 미션이 없습니다.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {getAllSubmissionMissions().map((submission, index) => (
                      <div key={`${submission.studentName}-${submission.id}`} className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-green-800">{submission.missionTitle}</h4>
                              <Badge className="bg-green-200 text-green-800 text-xs">
                                {submission.studentName} ({submission.studentNumber}번)
                              </Badge>
                            </div>
                            <p className="text-sm text-green-600">{submission.comment}</p>
                          </div>
                          {submission.grade && (
                            <Badge className={`text-xs ${
                              submission.grade === 'excellent' ? 'bg-yellow-100 text-yellow-800' :
                              submission.grade === 'good' ? 'bg-blue-100 text-blue-800' :
                              submission.grade === 'satisfactory' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {submission.grade === 'excellent' ? '우수' :
                               submission.grade === 'good' ? '좋음' :
                               submission.grade === 'satisfactory' ? '보통' : '개선필요'}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-4 text-green-600">
                            <span>📅 {submission.submittedDate.toLocaleDateString()}</span>
                            <span>📄 파일 {submission.submittedFiles.length}개</span>
                            <span>🖼️ 이미지 {submission.submittedImages.length}개</span>
                          </div>
                        </div>
                        
                        {submission.feedback && (
                          <div className="mt-3 pt-3 border-t border-green-200">
                            <div className="text-xs text-green-600 mb-1">선생님 피드백:</div>
                            <p className="text-sm text-green-700 bg-green-100 p-2 rounded">
                              {submission.feedback}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 종합 분석 탭 */}
        <TabsContent value="analytics" className="space-y-6">
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <BarChart3 className="w-5 h-5" />
                학습 패턴 분석
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <BarChart3 className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-xl font-bold text-blue-800">
                    {selectedStudent.personalData.personalStats.totalExpEarned.toLocaleString()}
                  </div>
                  <div className="text-sm text-blue-600">총 획득 경험치</div>
                </div>

                <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="text-2xl mb-2">💰</div>
                  <div className="text-xl font-bold text-yellow-800">
                    {selectedStudent.personalData.personalStats.totalMesoEarned.toLocaleString()}
                  </div>
                  <div className="text-sm text-yellow-600">총 획득 메소</div>
                </div>

                <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-2xl mb-2">💎</div>
                  <div className="text-xl font-bold text-purple-800">
                    {selectedStudent.personalData.personalStats.totalDiamondEarned.toLocaleString()}
                  </div>
                  <div className="text-sm text-purple-600">총 획득 다이아</div>
                </div>

                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <Calendar className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="text-xl font-bold text-green-800">
                    {selectedStudent.personalData.personalStats.perfectAttendanceDays}
                  </div>
                  <div className="text-sm text-green-600">완벽 출석일</div>
                </div>
              </div>

              {/* 활동 요약 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <span className="text-blue-700">제출한 과제</span>
                    <span className="font-bold text-blue-800">
                      {selectedStudent.personalData.personalStats.submissionsCount}개
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <span className="text-green-700">완료한 전체 미션</span>
                    <span className="font-bold text-green-800">
                      {selectedStudent.personalData.personalStats.totalMissionsCompleted}개
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <span className="text-yellow-700">레벨업 횟수</span>
                    <span className="font-bold text-yellow-800">
                      {selectedStudent.personalData.personalStats.levelUpCount}회
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                    <span className="text-pink-700">받은 칭찬카드</span>
                    <span className="font-bold text-pink-800">
                      {selectedStudent.personalData.personalStats.praiseCardsReceived}장
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <span className="text-purple-700">현재 진행 미션</span>
                    <span className="font-bold text-purple-800">
                      {selectedStudent.missions.filter(m => !m.isCompleted).length}개
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
                    <span className="text-indigo-700">보유 아이템</span>
                    <span className="font-bold text-indigo-800">
                      {selectedStudent.personalData.inventory.length}개
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}