import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Separator } from '../ui/separator';
import { safeToLocaleDateString, safeParseDate } from '../../utils/dateUtils';
import { 
  Trophy, 
  Target, 
  BookOpen, 
  Upload, 
  Zap, 
  Heart, 
  Crown,
  Medal,
  Award,
  Star,
  CheckCircle,
  TrendingUp,
  Gift
} from 'lucide-react';

interface Mission {
  id: string;
  title: string;
  type: "completion" | "graded" | "stepwise";
  isCompleted: boolean;
  completedDate?: Date;
  isRepeatable: boolean;
  completionCount?: number;
}

interface PraiseCard {
  id: string;
  title: string;
  category: "academic" | "character" | "creativity" | "cooperation" | "leadership";
  rarity: "bronze" | "silver" | "gold" | "diamond";
  givenDate: Date;
}

interface StudentTitle {
  titleId: string;
  title: {
    name: string;
    emoji: string;
    rarity: "common" | "rare" | "epic" | "legendary";
  };
  earnedDate: Date;
  isEquipped: boolean;
}

interface AchievementsTabProps {
  missions: Mission[];
  praiseCards: PraiseCard[];
  titles: StudentTitle[];
  studentLevel: number;
}

export function AchievementsTab({ missions, praiseCards, titles, studentLevel }: AchievementsTabProps) {
  
  // 미션 타입별 통계 계산
  const missionStats = useMemo(() => {
    const learningMissions = missions.filter(m => m.type === 'completion' && m.isCompleted);
    const submissionMissions = missions.filter(m => m.type === 'graded' && m.isCompleted);
    const challengeMissions = missions.filter(m => m.type === 'stepwise' && m.isCompleted);
    const repeatableMissions = missions.filter(m => m.isRepeatable && m.isCompleted);
    
    // 반복 미션 완료 횟수 계산
    const totalRepeatCompletions = repeatableMissions.reduce(
      (sum, mission) => sum + (mission.completionCount || 1), 0
    );
    
    return {
      learning: learningMissions.length,
      submission: submissionMissions.length,
      challenge: challengeMissions.length,
      repeatable: totalRepeatCompletions,
      total: missions.filter(m => m.isCompleted).length
    };
  }, [missions]);

  // 칭찬카드 통계 계산
  const praiseCardStats = useMemo(() => {
    const byCategory = {
      academic: praiseCards.filter(p => p.category === 'academic').length,
      character: praiseCards.filter(p => p.category === 'character').length,
      creativity: praiseCards.filter(p => p.category === 'creativity').length,
      cooperation: praiseCards.filter(p => p.category === 'cooperation').length,
      leadership: praiseCards.filter(p => p.category === 'leadership').length,
    };
    
    const byRarity = {
      bronze: praiseCards.filter(p => p.rarity === 'bronze').length,
      silver: praiseCards.filter(p => p.rarity === 'silver').length,
      gold: praiseCards.filter(p => p.rarity === 'gold').length,
      diamond: praiseCards.filter(p => p.rarity === 'diamond').length,
    };
    
    return { byCategory, byRarity, total: praiseCards.length };
  }, [praiseCards]);

  // 칭호 통계 계산
  const titleStats = useMemo(() => {
    const byRarity = {
      common: titles.filter(t => t.title.rarity === 'common').length,
      rare: titles.filter(t => t.title.rarity === 'rare').length,
      epic: titles.filter(t => t.title.rarity === 'epic').length,
      legendary: titles.filter(t => t.title.rarity === 'legendary').length,
    };
    
    const equipped = titles.filter(t => t.isEquipped).length;
    
    return { byRarity, equipped, total: titles.length };
  }, [titles]);

  // 카테고리별 색상 설정
  const getCategoryColor = (category: string) => {
    const colors = {
      academic: 'bg-blue-100 text-blue-800',
      character: 'bg-green-100 text-green-800',
      creativity: 'bg-purple-100 text-purple-800',
      cooperation: 'bg-orange-100 text-orange-800',
      leadership: 'bg-red-100 text-red-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getRarityColor = (rarity: string) => {
    const colors = {
      common: 'bg-gray-100 text-gray-800',
      rare: 'bg-blue-100 text-blue-800',
      epic: 'bg-purple-100 text-purple-800',
      legendary: 'bg-yellow-100 text-yellow-800',
      bronze: 'bg-orange-100 text-orange-800',
      silver: 'bg-gray-100 text-gray-800',
      gold: 'bg-yellow-100 text-yellow-800',
      diamond: 'bg-cyan-100 text-cyan-800'
    };
    return colors[rarity as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // 달성률 계산
  const getAchievementRate = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  return (
    <div className="space-y-6">
      {/* 전체 성취 요약 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Trophy className="w-5 h-5" />
            🏆 전체 성취 현황
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 mb-1">{missionStats.total}</div>
              <div className="text-sm text-blue-800">완료한 미션</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-red-50 rounded-lg">
              <div className="text-2xl font-bold text-pink-600 mb-1">{praiseCardStats.total}</div>
              <div className="text-sm text-pink-800">받은 칭찬카드</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600 mb-1">{titleStats.total}</div>
              <div className="text-sm text-yellow-800">획득한 칭호</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 미션 성취 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Target className="w-5 h-5" />
            📚 미션 달성 현황
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 미션 타입별 현황 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">학습 미션</span>
              </div>
              <div className="text-xl font-bold text-blue-600">{missionStats.learning}</div>
              <div className="text-xs text-blue-600">개 완료</div>
            </div>
            
            <div className="p-4 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Upload className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-800">제출 미션</span>
              </div>
              <div className="text-xl font-bold text-green-600">{missionStats.submission}</div>
              <div className="text-xs text-green-600">개 완료</div>
            </div>
            
            <div className="p-4 border border-purple-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-800">챌린지</span>
              </div>
              <div className="text-xl font-bold text-purple-600">{missionStats.challenge}</div>
              <div className="text-xs text-purple-600">개 완료</div>
            </div>
            
            <div className="p-4 border border-orange-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium text-orange-800">반복 미션</span>
              </div>
              <div className="text-xl font-bold text-orange-600">{missionStats.repeatable}</div>
              <div className="text-xs text-orange-600">회 완료</div>
            </div>
          </div>

          {/* 미션 달성 목표 */}
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-800">🎯 달성 목표</h4>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">전체 미션 10개 달성</span>
                <Badge variant="outline" className={getAchievementRate(missionStats.total, 10) >= 100 ? 'bg-green-100 text-green-800' : 'bg-gray-100'}>
                  {missionStats.total}/10
                </Badge>
              </div>
              <Progress value={getAchievementRate(missionStats.total, 10)} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">학습 미션 5개 달성</span>
                <Badge variant="outline" className={getAchievementRate(missionStats.learning, 5) >= 100 ? 'bg-green-100 text-green-800' : 'bg-gray-100'}>
                  {missionStats.learning}/5
                </Badge>
              </div>
              <Progress value={getAchievementRate(missionStats.learning, 5)} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">챌린지 3개 달성</span>
                <Badge variant="outline" className={getAchievementRate(missionStats.challenge, 3) >= 100 ? 'bg-green-100 text-green-800' : 'bg-gray-100'}>
                  {missionStats.challenge}/3
                </Badge>
              </div>
              <Progress value={getAchievementRate(missionStats.challenge, 3)} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 칭찬카드 성취 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-pink-800">
            <Heart className="w-5 h-5" />
            💖 칭찬카드 수집 현황
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 카테고리별 현황 */}
          <div>
            <h4 className="font-semibold text-gray-800 mb-3">📝 카테고리별</h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="text-center">
                <div className={`p-3 rounded-lg ${getCategoryColor('academic')}`}>
                  <BookOpen className="w-5 h-5 mx-auto mb-1" />
                  <div className="font-semibold">{praiseCardStats.byCategory.academic}</div>
                  <div className="text-xs">학업</div>
                </div>
              </div>
              <div className="text-center">
                <div className={`p-3 rounded-lg ${getCategoryColor('character')}`}>
                  <Star className="w-5 h-5 mx-auto mb-1" />
                  <div className="font-semibold">{praiseCardStats.byCategory.character}</div>
                  <div className="text-xs">인성</div>
                </div>
              </div>
              <div className="text-center">
                <div className={`p-3 rounded-lg ${getCategoryColor('creativity')}`}>
                  <Zap className="w-5 h-5 mx-auto mb-1" />
                  <div className="font-semibold">{praiseCardStats.byCategory.creativity}</div>
                  <div className="text-xs">창의성</div>
                </div>
              </div>
              <div className="text-center">
                <div className={`p-3 rounded-lg ${getCategoryColor('cooperation')}`}>
                  <Heart className="w-5 h-5 mx-auto mb-1" />
                  <div className="font-semibold">{praiseCardStats.byCategory.cooperation}</div>
                  <div className="text-xs">협력</div>
                </div>
              </div>
              <div className="text-center">
                <div className={`p-3 rounded-lg ${getCategoryColor('leadership')}`}>
                  <Crown className="w-5 h-5 mx-auto mb-1" />
                  <div className="font-semibold">{praiseCardStats.byCategory.leadership}</div>
                  <div className="text-xs">리더십</div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* 등급별 현황 */}
          <div>
            <h4 className="font-semibold text-gray-800 mb-3">🏅 등급별</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="text-center p-3 border border-orange-200 rounded-lg">
                <Medal className="w-5 h-5 mx-auto mb-1 text-orange-600" />
                <div className="font-semibold text-orange-600">{praiseCardStats.byRarity.bronze}</div>
                <div className="text-xs text-orange-800">브론즈</div>
              </div>
              <div className="text-center p-3 border border-gray-200 rounded-lg">
                <Medal className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                <div className="font-semibold text-gray-600">{praiseCardStats.byRarity.silver}</div>
                <div className="text-xs text-gray-800">실버</div>
              </div>
              <div className="text-center p-3 border border-yellow-200 rounded-lg">
                <Medal className="w-5 h-5 mx-auto mb-1 text-yellow-600" />
                <div className="font-semibold text-yellow-600">{praiseCardStats.byRarity.gold}</div>
                <div className="text-xs text-yellow-800">골드</div>
              </div>
              <div className="text-center p-3 border border-cyan-200 rounded-lg">
                <Medal className="w-5 h-5 mx-auto mb-1 text-cyan-600" />
                <div className="font-semibold text-cyan-600">{praiseCardStats.byRarity.diamond}</div>
                <div className="text-xs text-cyan-800">다이아</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 칭호 성취 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800">
            <Crown className="w-5 h-5" />
            👑 칭호 수집 현황
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 보유 칭호 현황 */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">🏆 보유 현황</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">전체 칭호</span>
                  <Badge variant="outline">{titleStats.total}개</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">착용 중인 칭호</span>
                  <Badge variant="outline" className="bg-green-100 text-green-800">{titleStats.equipped}개</Badge>
                </div>
              </div>
            </div>

            {/* 등급별 보유 칭호 */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">⭐ 등급별</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">일반</span>
                  <Badge className={getRarityColor('common')}>{titleStats.byRarity.common}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">희귀</span>
                  <Badge className={getRarityColor('rare')}>{titleStats.byRarity.rare}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">영웅</span>
                  <Badge className={getRarityColor('epic')}>{titleStats.byRarity.epic}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">전설</span>
                  <Badge className={getRarityColor('legendary')}>{titleStats.byRarity.legendary}</Badge>
                </div>
              </div>
            </div>
          </div>

          {/* 최근 획득한 칭호 */}
          {titles.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">🆕 최근 획득 칭호</h4>
              <div className="grid gap-2">
                {titles
                  .sort((a, b) => {
                    const dateA = safeParseDate(b.earnedDate);
                    const dateB = safeParseDate(a.earnedDate);
                    if (!dateA && !dateB) return 0;
                    if (!dateA) return 1;
                    if (!dateB) return -1;
                    return dateA.getTime() - dateB.getTime();
                  })
                  .slice(0, 3)
                  .map((titleData, index) => (
                    <div key={titleData.titleId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{titleData.title.emoji}</span>
                        <span className="font-medium">{titleData.title.name}</span>
                        <Badge className={getRarityColor(titleData.title.rarity)}>
                          {titleData.title.rarity}
                        </Badge>
                        {titleData.isEquipped && (
                          <Badge variant="outline" className="bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            착용중
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-gray-500">
                        {safeToLocaleDateString(titleData.earnedDate, 'ko-KR', undefined, '날짜 미상')}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 성취 레벨 시스템 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-800">
            <Award className="w-5 h-5" />
            🎖️ 성취 레벨
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg">
              <Trophy className="w-8 h-8 mx-auto mb-2 text-indigo-600" />
              <div className="text-lg font-bold text-indigo-600 mb-1">미션 마스터</div>
              <div className="text-sm text-indigo-800">
                레벨 {Math.floor(missionStats.total / 5) + 1}
              </div>
              <div className="text-xs text-indigo-600 mt-1">
                다음 레벨까지 {5 - (missionStats.total % 5)}개
              </div>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-red-50 rounded-lg">
              <Gift className="w-8 h-8 mx-auto mb-2 text-pink-600" />
              <div className="text-lg font-bold text-pink-600 mb-1">칭찬 수집가</div>
              <div className="text-sm text-pink-800">
                레벨 {Math.floor(praiseCardStats.total / 3) + 1}
              </div>
              <div className="text-xs text-pink-600 mt-1">
                다음 레벨까지 {3 - (praiseCardStats.total % 3)}개
              </div>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg">
              <Crown className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
              <div className="text-lg font-bold text-yellow-600 mb-1">칭호 컬렉터</div>
              <div className="text-sm text-yellow-800">
                레벨 {Math.floor(titleStats.total / 2) + 1}
              </div>
              <div className="text-xs text-yellow-600 mt-1">
                다음 레벨까지 {2 - (titleStats.total % 2)}개
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}