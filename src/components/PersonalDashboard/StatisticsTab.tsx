import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Separator } from '../ui/separator';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Clock,
  Zap,
  Coins,
  Diamond,
  Star,
  Target,
  Activity,
  PieChart,
  LineChart,
  Users,
  BookOpen,
  Heart,
  Crown,
  Award,
  Timer,
  Flame
} from 'lucide-react';

interface PersonalStats {
  totalMissionsCompleted: number;
  totalExpEarned: number;
  totalMesoEarned: number;
  totalDiamondEarned: number;
  levelUpCount: number;
  praiseCardsReceived: number;
  submissionsCount: number;
  perfectAttendanceDays: number;
  joinDate: Date;
  lastActiveDate: Date;
}

interface Student {
  level: number;
  experience: number;
  experienceToNext: number;
  meso: number;
  diamond: number;
  abilities: {
    intelligence: number;
    diligence: number;
    creativity: number;
    character: number;
    fitness: number;
    communication: number;
  };
  personalData: {
    personalStats: PersonalStats;
    missionHistory: any[];
    praiseCards: any[];
    titles: any[];
  };
}

interface StatisticsTabProps {
  student: Student;
  formatDate: (date: any) => string;
}

export function StatisticsTab({ student, formatDate }: StatisticsTabProps) {
  
  // 기본 통계 계산
  const basicStats = useMemo(() => {
    const stats = student.personalData.personalStats;
    const joinDays = Math.floor((new Date().getTime() - new Date(stats.joinDate).getTime()) / (1000 * 60 * 60 * 24));
    const avgExpPerDay = joinDays > 0 ? Math.round(stats.totalExpEarned / joinDays) : 0;
    const avgMesoPerDay = joinDays > 0 ? Math.round(stats.totalMesoEarned / joinDays) : 0;
    const avgMissionsPerWeek = joinDays > 0 ? Math.round((stats.totalMissionsCompleted * 7) / joinDays * 10) / 10 : 0;
    
    return {
      joinDays,
      avgExpPerDay,
      avgMesoPerDay,
      avgMissionsPerWeek,
      currentStreakDays: stats.perfectAttendanceDays,
      efficiencyRate: stats.totalMissionsCompleted > 0 ? Math.round((stats.totalExpEarned / stats.totalMissionsCompleted) * 10) / 10 : 0
    };
  }, [student]);

  // 능력치 분석
  const abilityAnalysis = useMemo(() => {
    const abilities = student.abilities;
    const total = Object.values(abilities).reduce((sum, val) => sum + val, 0);
    const avg = Math.round((total / 6) * 10) / 10;
    const max = Math.max(...Object.values(abilities));
    const min = Math.min(...Object.values(abilities));
    
    const strongestAbility = Object.entries(abilities).find(([_, value]) => value === max)?.[0];
    const weakestAbility = Object.entries(abilities).find(([_, value]) => value === min)?.[0];
    
    const abilityLabels: { [key: string]: string } = {
      intelligence: '지능',
      diligence: '성실성',
      creativity: '창의성',
      character: '인성',
      fitness: '체력',
      communication: '소통'
    };
    
    return {
      total,
      avg,
      max,
      min,
      strongestAbility: strongestAbility ? abilityLabels[strongestAbility] : '없음',
      weakestAbility: weakestAbility ? abilityLabels[weakestAbility] : '없음',
      balance: max - min // 능력치 균형도 (낮을수록 균형잡힘)
    };
  }, [student.abilities]);

  // 성장 분석
  const growthAnalysis = useMemo(() => {
    const stats = student.personalData.personalStats;
    const currentLevel = student.level;
    const levelUpRate = stats.levelUpCount > 0 ? Math.round((stats.totalExpEarned / stats.levelUpCount) * 10) / 10 : 0;
    const nextLevelProgress = (student.experience / student.experienceToNext) * 100;
    
    // 예상 다음 레벨업까지의 시간 계산 (일 단위)
    const expNeeded = student.experienceToNext - student.experience;
    const daysToNextLevel = basicStats.avgExpPerDay > 0 ? Math.ceil(expNeeded / basicStats.avgExpPerDay) : 0;
    
    return {
      levelUpRate,
      nextLevelProgress,
      daysToNextLevel,
      totalGrowthDays: basicStats.joinDays,
      levelGrowthRate: currentLevel > 1 ? Math.round((currentLevel / basicStats.joinDays) * 30 * 10) / 10 : 0 // 월평균 레벨업
    };
  }, [student, basicStats]);

  // 활동 패턴 분석
  const activityAnalysis = useMemo(() => {
    const stats = student.personalData.personalStats;
    const missionRate = basicStats.joinDays > 0 ? (stats.totalMissionsCompleted / basicStats.joinDays) : 0;
    const praiseRate = stats.totalMissionsCompleted > 0 ? (stats.praiseCardsReceived / stats.totalMissionsCompleted) : 0;
    
    // 활동 등급 계산
    let activityGrade = 'C';
    if (missionRate >= 1) activityGrade = 'S';
    else if (missionRate >= 0.7) activityGrade = 'A';
    else if (missionRate >= 0.4) activityGrade = 'B';
    
    // 성실도 등급 계산
    let diligenceGrade = 'C';
    if (basicStats.currentStreakDays >= 30) diligenceGrade = 'S';
    else if (basicStats.currentStreakDays >= 14) diligenceGrade = 'A';
    else if (basicStats.currentStreakDays >= 7) diligenceGrade = 'B';
    
    return {
      missionRate: Math.round(missionRate * 100) / 100,
      praiseRate: Math.round(praiseRate * 100) / 100,
      activityGrade,
      diligenceGrade,
      consistency: Math.min(basicStats.currentStreakDays / 30 * 100, 100) // 최대 30일 기준
    };
  }, [student, basicStats]);

  // 비교 통계 (가상의 반 평균과 비교)
  const comparisonStats = useMemo(() => {
    // 임시로 가상의 반 평균 설정 (실제로는 전체 학생 데이터에서 계산)
    const classAverage = {
      level: 2.5,
      totalExp: 500,
      totalMissions: 8,
      abilities: 3.2
    };
    
    const myLevel = student.level;
    const myExp = student.personalData.personalStats.totalExpEarned;
    const myMissions = student.personalData.personalStats.totalMissionsCompleted;
    const myAbilities = abilityAnalysis.avg;
    
    return {
      levelComparison: myLevel - classAverage.level,
      expComparison: myExp - classAverage.totalExp,
      missionComparison: myMissions - classAverage.totalMissions,
      abilityComparison: myAbilities - classAverage.abilities
    };
  }, [student, abilityAnalysis]);

  const getGradeColor = (grade: string) => {
    const colors = {
      S: 'bg-purple-100 text-purple-800 border-purple-300',
      A: 'bg-blue-100 text-blue-800 border-blue-300',
      B: 'bg-green-100 text-green-800 border-green-300',
      C: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      D: 'bg-red-100 text-red-800 border-red-300'
    };
    return colors[grade as keyof typeof colors] || colors.C;
  };

  const getComparisonColor = (value: number) => {
    if (value > 0) return 'text-green-600';
    if (value < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getComparisonIcon = (value: number) => {
    if (value > 0) return '↗️';
    if (value < 0) return '↘️';
    return '→';
  };

  return (
    <div className="space-y-6">
      {/* 핵심 지표 요약 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-800">
            <BarChart3 className="w-5 h-5" />
            📊 핵심 지표 요약
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg">
              <Star className="w-6 h-6 mx-auto mb-2 text-blue-600" />
              <div className="text-xl font-bold text-blue-600">{student.level}</div>
              <div className="text-sm text-blue-800">현재 레벨</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg">
              <Target className="w-6 h-6 mx-auto mb-2 text-green-600" />
              <div className="text-xl font-bold text-green-600">{student.personalData.personalStats.totalMissionsCompleted}</div>
              <div className="text-sm text-green-800">완료 미션</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg">
              <Zap className="w-6 h-6 mx-auto mb-2 text-purple-600" />
              <div className="text-xl font-bold text-purple-600">{student.personalData.personalStats.totalExpEarned}</div>
              <div className="text-sm text-purple-800">총 경험치</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg">
              <Calendar className="w-6 h-6 mx-auto mb-2 text-orange-600" />
              <div className="text-xl font-bold text-orange-600">{basicStats.joinDays}</div>
              <div className="text-sm text-orange-800">활동 일수</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 성장 분석 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <TrendingUp className="w-5 h-5" />
            📈 성장 분석
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 레벨 진행상황 */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">🎯 레벨 진행상황</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">현재 레벨</span>
                  <Badge variant="outline" className="bg-blue-100 text-blue-800">Lv.{student.level}</Badge>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-700">다음 레벨까지</span>
                    <span className="font-medium">{student.experience}/{student.experienceToNext}</span>
                  </div>
                  <Progress value={growthAnalysis.nextLevelProgress} className="h-2" />
                  <div className="text-xs text-gray-500 text-center">
                    {Math.round(growthAnalysis.nextLevelProgress)}% 완료
                  </div>
                </div>
                {growthAnalysis.daysToNextLevel > 0 && (
                  <div className="text-sm text-gray-600">
                    <Clock className="w-4 h-4 inline mr-1" />
                    예상 레벨업: {growthAnalysis.daysToNextLevel}일 후
                  </div>
                )}
              </div>
            </div>

            {/* 성장률 지표 */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">📊 성장률 지표</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">일평균 경험치</span>
                  <span className="font-semibold text-green-600">{basicStats.avgExpPerDay} EXP</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">주평균 미션 완료</span>
                  <span className="font-semibold text-blue-600">{basicStats.avgMissionsPerWeek}개</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">레벨업당 평균 경험치</span>
                  <span className="font-semibold text-purple-600">{growthAnalysis.levelUpRate} EXP</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">월평균 레벨업</span>
                  <span className="font-semibold text-indigo-600">{growthAnalysis.levelGrowthRate}회</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 능력치 분석 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <PieChart className="w-5 h-5" />
            🧠 능력치 분석
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 능력치 현황 */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">💪 현재 능력치</h4>
              <div className="space-y-3">
                {Object.entries(student.abilities).map(([key, value]) => {
                  const labels: { [key: string]: { ko: string; emoji: string } } = {
                    intelligence: { ko: '지능', emoji: '🧠' },
                    diligence: { ko: '성실성', emoji: '⏰' },
                    creativity: { ko: '창의성', emoji: '🎨' },
                    character: { ko: '인성', emoji: '❤️' },
                    fitness: { ko: '체력', emoji: '💪' },
                    communication: { ko: '소통', emoji: '💬' }
                  };
                  const label = labels[key];
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between items-center text-sm">
                        <span className="flex items-center gap-1">
                          <span>{label.emoji}</span>
                          <span>{label.ko}</span>
                        </span>
                        <Badge variant="outline" className={value >= 8 ? 'bg-green-100 text-green-800' : value >= 5 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}>
                          {value}/10
                        </Badge>
                      </div>
                      <Progress value={value * 10} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 능력치 통계 */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">📈 능력치 통계</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">총합</span>
                  <span className="font-semibold text-indigo-600">{abilityAnalysis.total}/60</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">평균</span>
                  <span className="font-semibold text-purple-600">{abilityAnalysis.avg}/10</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">최고 능력치</span>
                  <Badge className="bg-green-100 text-green-800">{abilityAnalysis.strongestAbility} ({abilityAnalysis.max})</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">개선 필요</span>
                  <Badge className="bg-orange-100 text-orange-800">{abilityAnalysis.weakestAbility} ({abilityAnalysis.min})</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">균형도</span>
                  <Badge className={abilityAnalysis.balance <= 2 ? 'bg-green-100 text-green-800' : abilityAnalysis.balance <= 4 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}>
                    {abilityAnalysis.balance <= 2 ? '우수' : abilityAnalysis.balance <= 4 ? '보통' : '개선필요'}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 활동 패턴 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Activity className="w-5 h-5" />
            🔥 활동 패턴 & 등급
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 활동 등급 */}
            <div className="text-center">
              <h4 className="font-semibold text-gray-800 mb-3">🏃‍♀️ 활동 등급</h4>
              <div className={`p-4 rounded-lg border-2 ${getGradeColor(activityAnalysis.activityGrade)}`}>
                <div className="text-3xl font-bold mb-1">{activityAnalysis.activityGrade}</div>
                <div className="text-sm">일평균 {activityAnalysis.missionRate}개 미션</div>
              </div>
            </div>

            {/* 성실도 등급 */}
            <div className="text-center">
              <h4 className="font-semibold text-gray-800 mb-3">⏰ 성실도 등급</h4>
              <div className={`p-4 rounded-lg border-2 ${getGradeColor(activityAnalysis.diligenceGrade)}`}>
                <div className="text-3xl font-bold mb-1">{activityAnalysis.diligenceGrade}</div>
                <div className="text-sm">{basicStats.currentStreakDays}일 연속 활동</div>
              </div>
            </div>

            {/* 칭찬 획득률 */}
            <div className="text-center">
              <h4 className="font-semibold text-gray-800 mb-3">💖 칭찬 획득률</h4>
              <div className="p-4 rounded-lg border-2 bg-pink-50 border-pink-200">
                <div className="text-2xl font-bold text-pink-600 mb-1">{Math.round(activityAnalysis.praiseRate * 100)}%</div>
                <div className="text-sm text-pink-800">미션당 칭찬 확률</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* 일관성 지표 */}
          <div>
            <h4 className="font-semibold text-gray-800 mb-3">📊 활동 일관성</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-700">활동 일관성</span>
                <span className="font-medium">{Math.round(activityAnalysis.consistency)}%</span>
              </div>
              <Progress value={activityAnalysis.consistency} className="h-3" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span className="text-sm text-gray-700">현재 연속 활동</span>
                  <Badge variant="outline">{basicStats.currentStreakDays}일</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Timer className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-gray-700">평균 반응시간</span>
                  <Badge variant="outline">빠름</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm text-gray-700">효율성 점수</span>
                  <Badge variant="outline">{basicStats.efficiencyRate}점</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 자산 통계 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800">
            <Coins className="w-5 h-5" />
            💰 자산 & 경제 활동
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 현재 보유 자산 */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">💎 현재 보유 자산</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm font-medium">메소</span>
                  </div>
                  <span className="font-bold text-yellow-600">{student.meso.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-cyan-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Diamond className="w-4 h-4 text-cyan-600" />
                    <span className="text-sm font-medium">다이아몬드</span>
                  </div>
                  <span className="font-bold text-cyan-600">{student.diamond.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* 누적 자산 통계 */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">📊 누적 자산 통계</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">총 획득 메소</span>
                  <span className="font-semibold text-yellow-600">{student.personalData.personalStats.totalMesoEarned.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">총 획득 다이아</span>
                  <span className="font-semibold text-cyan-600">{student.personalData.personalStats.totalDiamondEarned.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">일평균 메소 획득</span>
                  <span className="font-semibold text-green-600">{basicStats.avgMesoPerDay.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">자산 저축률</span>
                  <Badge className="bg-blue-100 text-blue-800">
                    {student.personalData.personalStats.totalMesoEarned > 0 ? Math.round((student.meso / student.personalData.personalStats.totalMesoEarned) * 100) : 0}%
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 반 평균 비교 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-800">
            <Users className="w-5 h-5" />
            👥 반 평균과 비교
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <LineChart className="w-6 h-6 mx-auto mb-2 text-indigo-600" />
              <div className={`text-lg font-bold ${getComparisonColor(comparisonStats.levelComparison)}`}>
                {getComparisonIcon(comparisonStats.levelComparison)} {Math.abs(comparisonStats.levelComparison).toFixed(1)}
              </div>
              <div className="text-sm text-gray-700">레벨 (반평균 대비)</div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <Zap className="w-6 h-6 mx-auto mb-2 text-purple-600" />
              <div className={`text-lg font-bold ${getComparisonColor(comparisonStats.expComparison)}`}>
                {getComparisonIcon(comparisonStats.expComparison)} {Math.abs(comparisonStats.expComparison)}
              </div>
              <div className="text-sm text-gray-700">경험치 (반평균 대비)</div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <Target className="w-6 h-6 mx-auto mb-2 text-green-600" />
              <div className={`text-lg font-bold ${getComparisonColor(comparisonStats.missionComparison)}`}>
                {getComparisonIcon(comparisonStats.missionComparison)} {Math.abs(comparisonStats.missionComparison)}
              </div>
              <div className="text-sm text-gray-700">미션 (반평균 대비)</div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <Star className="w-6 h-6 mx-auto mb-2 text-orange-600" />
              <div className={`text-lg font-bold ${getComparisonColor(comparisonStats.abilityComparison)}`}>
                {getComparisonIcon(comparisonStats.abilityComparison)} {Math.abs(comparisonStats.abilityComparison).toFixed(1)}
              </div>
              <div className="text-sm text-gray-700">능력치 (반평균 대비)</div>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-800 mb-2">📋 종합 평가</h4>
            <p className="text-sm text-gray-700">
              {comparisonStats.levelComparison > 0 ? '반 평균보다 높은 레벨을 보유하고 있으며, ' : '꾸준한 성장으로 반 평균에 근접하고 있으며, '}
              {activityAnalysis.activityGrade === 'S' ? '매우 활발한' : activityAnalysis.activityGrade === 'A' ? '활발한' : '안정적인'} 
              활동 패턴을 보여주고 있습니다. 
              {abilityAnalysis.balance <= 2 ? '균형잡힌 능력치 발달' : '특정 분야에 강점'}을 보이며, 
              지속적인 성장세를 유지하고 있습니다.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 활동 기록 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-800">
            <Clock className="w-5 h-5" />
            📅 활동 기록
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">📊 기간별 통계</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">가입일</span>
                  <span className="text-sm font-medium">{formatDate(student.personalData.personalStats.joinDate)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">최근 활동일</span>
                  <span className="text-sm font-medium">{formatDate(student.personalData.personalStats.lastActiveDate)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">총 활동 기간</span>
                  <Badge variant="outline">{basicStats.joinDays}일</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">완전 출석 일수</span>
                  <Badge className="bg-green-100 text-green-800">{student.personalData.personalStats.perfectAttendanceDays}일</Badge>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">🏆 개인 기록</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">총 레벨업 횟수</span>
                  <Badge className="bg-blue-100 text-blue-800">{student.personalData.personalStats.levelUpCount}회</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">제출물 개수</span>
                  <Badge className="bg-purple-100 text-purple-800">{student.personalData.personalStats.submissionsCount}개</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">칭찬카드 수</span>
                  <Badge className="bg-pink-100 text-pink-800">{student.personalData.personalStats.praiseCardsReceived}장</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">보유 칭호 수</span>
                  <Badge className="bg-yellow-100 text-yellow-800">{student.personalData.titles.length}개</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}