import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { safeToLocaleDateString } from "../utils/dateUtils";
import { 
  FileText,
  Target, 
  Trophy, 
  Star,
  Crown,
  Sparkles,
  BarChart3,
  Calendar
} from "lucide-react";

interface StudentPortfolioPanelProps {
  student: any;
}

export function StudentPortfolioPanel({ student }: StudentPortfolioPanelProps) {
  // 학생 정보 방어 코드
  if (!student) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-4xl mb-4">🤔</div>
          <p className="text-gray-500">학생 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // 포트폴리오 관련 함수들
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
    if (!student.personalData?.missionHistory) return 0;
    return student.personalData.missionHistory.filter((mission: any) => 
      mission.title?.includes('📚') || // 학습 미션
      mission.title?.includes('📝') || // 제출 미션
      mission.title?.includes('✍️') || // 과제 미션
      mission.title?.includes('📋') ||  // 과제 관련
      mission.title?.includes('📄') ||  // 문서 관련
      mission.title?.includes('📤')     // 제출 미션
    ).length;
  };

  // 현재 칭호 개수 계산 - 실제 학생이 가진 칭호만 카운트
  const getTitleCount = () => {
    // 학생이 실제로 보유한 칭호 개수 반환
    return student.personalData?.titles?.length || 0;
  };

  // 안전한 데이터 접근을 위한 헬퍼 함수들
  const getPersonalStat = (key: string) => {
    return student.personalData?.personalStats?.[key] || 0;
  };

  const getCurrentLevelExp = () => {
    return student.experience % 100;
  };

  const getNextLevelExp = () => {
    return 100;
  };

  return (
    <div className="space-y-8">
      {/* 헤더 - 개선된 디자인 */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-3xl shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent"></div>
        <div className="relative p-8 text-white">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">나의 성장 포트폴리오</h1>
                <p className="text-indigo-100 text-lg">
                  Student Growth Portfolio
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-indigo-100">생성일</div>
              <div className="text-lg font-semibold">{new Date().toLocaleDateString('ko-KR')}</div>
            </div>
          </div>
          
          {/* 학생 기본 정보 */}
          <div className="flex items-center gap-6 bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <Avatar className="w-20 h-20 border-4 border-white/50">
              <AvatarFallback className="text-indigo-700 text-2xl font-bold bg-white">
                {student.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">{student.name}</h2>
              <div className="flex items-center gap-4">
                <Badge className="bg-white/20 text-white py-2 px-4 text-sm">
                  {student.number}번
                </Badge>
                <Badge className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white py-2 px-4 text-sm">
                  Level {student.level}
                </Badge>
                <Badge className="bg-white/20 text-white py-2 px-4 text-sm">
                  {student.job || '학생'}
                </Badge>
              </div>
            </div>
            <div className="text-right space-y-2">
              <div className="text-sm text-indigo-100">현재 경험치</div>
              <div className="text-2xl font-bold">{getCurrentLevelExp()}/100</div>
              <Progress 
                value={(getCurrentLevelExp() / getNextLevelExp()) * 100} 
                className="w-32 h-2 bg-white/20"
              />
            </div>
          </div>
        </div>
        
        {/* 장식적 요소 */}
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full"></div>
        <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-white/5 rounded-full"></div>
      </div>

      {/* 포트폴리오 내용 */}
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-indigo-100">
          <TabsTrigger value="summary" className="data-[state=active]:bg-indigo-200">성장 요약</TabsTrigger>
          <TabsTrigger value="missions" className="data-[state=active]:bg-indigo-200">미션 기록</TabsTrigger>
          <TabsTrigger value="analytics" className="data-[state=active]:bg-indigo-200">종합 분석</TabsTrigger>
        </TabsList>

        {/* 성장 요약 탭 */}
        <TabsContent value="summary" className="space-y-8">
          {/* 주요 성취 하이라이트 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-orange-800 mb-2">
                  {getCompletedMissionCount()}
                </div>
                <div className="text-sm text-orange-600 font-medium">완료한 미션</div>
                <div className="text-xs text-orange-500 mt-1">Mission Completed</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-pink-50 to-rose-50 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-rose-800 mb-2">
                  {getPersonalStat('praiseCardsReceived')}
                </div>
                <div className="text-sm text-rose-600 font-medium">칭찬카드</div>
                <div className="text-xs text-rose-500 mt-1">Praise Cards</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Crown className="w-8 h-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-indigo-800 mb-2">
                  {getTitleCount()}
                </div>
                <div className="text-sm text-indigo-600 font-medium">보유 칭호</div>
                <div className="text-xs text-indigo-500 mt-1">Titles Earned</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-teal-800 mb-2">
                  {getPersonalStat('levelUpCount')}
                </div>
                <div className="text-sm text-teal-600 font-medium">레벨업 횟수</div>
                <div className="text-xs text-teal-500 mt-1">Level Ups</div>
              </CardContent>
            </Card>
          </div>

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
                  <div className="text-2xl font-bold text-blue-800">{student.level}</div>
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
                    {getPersonalStat('levelUpCount')}
                  </div>
                </div>
                
                <div className="text-center p-4 bg-pink-50 rounded-lg border border-pink-200">
                  <div className="text-2xl mb-2">💖</div>
                  <div className="text-sm text-pink-600">칭찬카드</div>
                  <div className="text-2xl font-bold text-pink-800">
                    {getPersonalStat('praiseCardsReceived')}
                  </div>
                </div>
              </div>

              {/* 성장 그래프 */}
              <div className="mb-6">
                <h4 className="font-semibold text-indigo-800 mb-3">레벨 진행률</h4>
                <div className="bg-indigo-50 p-4 rounded-lg">
                  <div className="flex justify-between text-sm text-indigo-600 mb-2">
                    <span>Level {student.level}</span>
                    <span>{getCurrentLevelExp()} / {getNextLevelExp()} EXP</span>
                  </div>
                  <Progress 
                    value={(getCurrentLevelExp() / getNextLevelExp()) * 100} 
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
                      <span className="text-indigo-800 font-medium">{student.number}번</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-600">현재 직업:</span>
                      <span className="text-indigo-800 font-medium">{student.job || '학생'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-600">보유 메소:</span>
                      <span className="text-indigo-800 font-medium">{(student.meso || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-600">보유 다이아:</span>
                      <span className="text-indigo-800 font-medium">{(student.diamond || 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-indigo-800 mb-3">개인 설정</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-indigo-600">좌우명:</span>
                      <p className="text-indigo-800 font-medium mt-1">
                        "{student.personalData?.preferences?.motto || "설정되지 않음"}"
                      </p>
                    </div>
                    <div>
                      <span className="text-indigo-600">목표:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {student.personalData?.preferences?.goals?.map((goal: string, index: number) => (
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
        </TabsContent>

        {/* 미션 기록 탭 */}
        <TabsContent value="missions" className="space-y-6">
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Target className="w-5 h-5" />
                나의 미션 완료 기록
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(!student.personalData?.missionHistory || student.personalData.missionHistory.length === 0) ? (
                <div className="text-center py-8 text-gray-500">
                  완료한 미션이 없습니다.
                </div>
              ) : (
                <ScrollArea className="h-80">
                  <div className="space-y-4">
                    {student.personalData.missionHistory
                      .sort((a: any, b: any) => (new Date(b.completedDate || 0).getTime()) - (new Date(a.completedDate || 0).getTime()))
                      .map((mission: any, index: number) => (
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
                              <span>📅 {safeToLocaleDateString(mission.completedDate, 'ko-KR', undefined, '날짜 없음')}</span>
                              <span>🎯 {mission.type === 'completion' ? '완료형' : '평가형'}</span>
                            </div>
                            <div className="flex items-center gap-3 text-indigo-700">
                              <span>✨ +{mission.expReward || 0} EXP</span>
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
                    {getPersonalStat('totalExpEarned').toLocaleString()}
                  </div>
                  <div className="text-sm text-blue-600">총 획득 경험치</div>
                </div>

                <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="text-2xl mb-2">💰</div>
                  <div className="text-xl font-bold text-yellow-800">
                    {getPersonalStat('totalMesoEarned').toLocaleString()}
                  </div>
                  <div className="text-sm text-yellow-600">총 획득 메소</div>
                </div>

                <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-2xl mb-2">💎</div>
                  <div className="text-xl font-bold text-purple-800">
                    {getPersonalStat('totalDiamondEarned').toLocaleString()}
                  </div>
                  <div className="text-sm text-purple-600">총 획득 다이아</div>
                </div>

                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <Calendar className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="text-xl font-bold text-green-800">
                    {getPersonalStat('perfectAttendanceDays')}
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
                      {getPersonalStat('submissionsCount')}개
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <span className="text-green-700">완료한 전체 미션</span>
                    <span className="font-bold text-green-800">
                      {getPersonalStat('totalMissionsCompleted')}개
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <span className="text-yellow-700">레벨업 횟수</span>
                    <span className="font-bold text-yellow-800">
                      {getPersonalStat('levelUpCount')}회
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                    <span className="text-pink-700">받은 칭찬카드</span>
                    <span className="font-bold text-pink-800">
                      {getPersonalStat('praiseCardsReceived')}장
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <span className="text-purple-700">현재 진행 미션</span>
                    <span className="font-bold text-purple-800">
                      {student.missions?.filter((m: any) => !m.isCompleted).length || 0}개
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
                    <span className="text-indigo-700">보유 칭호</span>
                    <span className="font-bold text-indigo-800">
                      {getTitleCount()}개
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