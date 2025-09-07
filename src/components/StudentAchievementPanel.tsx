import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { 
  Trophy, 
  Medal, 
  Star, 
  Crown,
  Award,
  Target,
  Calendar,
  Users,
  BookOpen,
  Heart,
  Sparkles,
  Lock
} from "lucide-react";

interface StudentAchievementPanelProps {
  student: any;
}

export function StudentAchievementPanel({ student }: StudentAchievementPanelProps) {
  const { missions, students, titles } = useClass();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'learning' | 'character' | 'special'>('all');

  // 방어 코드: missions, students, titles가 undefined일 수 있음
  const safeMissions = missions || [];
  const safeStudents = students || [];
  const safeTitles = titles || [];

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

  // 학생의 칭호 가져오기
  const studentTitles = student?.personalData?.titles || [];

  // 교사가 입력한 칭호들 사용
  const allTitles = safeTitles.filter(title => title?.isActive);

  // 현재 학생의 성과 계산
  const getStudentProgress = () => {
    const completedMissions = safeMissions.filter(mission => {
      if (mission?.type === 'submission') {
        return mission.submissions?.some(sub => 
          sub.studentId === student?.id && sub.status === 'approved'
        );
      } else if (mission?.type === 'challenge') {
        return mission.achievements?.some(ach => 
          ach.studentId === student?.id && ach.status === 'completed'
        );
      }
      return false;
    }).length;

    const currentLevel = student?.level || 1;
    const currentRank = safeStudents.length > 0 
      ? [...safeStudents].sort((a, b) => {
          const levelA = a?.level || 1;
          const levelB = b?.level || 1;
          const expA = a?.experience || 0;
          const expB = b?.experience || 0;
          
          if (levelB !== levelA) return levelB - levelA;
          return expB - expA;
        }).findIndex(s => s?.id === student?.id) + 1
      : 1;

    return {
      missionsCompleted: completedMissions,
      level: currentLevel,
      rank: currentRank
    };
  };

  const progress = getStudentProgress();

  // 칭호 달성 여부 확인 (교사 칭호 시스템용)
  const checkTitleAchievement = (title: any) => {
    if (!title || !title.conditions) return false;
    
    // 조건 확인
    return title.conditions.every((condition: any) => {
      switch (condition.type) {
        case 'missionCount':
          const operator = condition.operator || '>=';
          if (operator === '>=') return progress.missionsCompleted >= (condition.target || 0);
          if (operator === '=') return progress.missionsCompleted === (condition.target || 0);
          if (operator === '>') return progress.missionsCompleted > (condition.target || 0);
          return false;
        case 'levelReached':
          const levelOperator = condition.operator || '>=';
          if (levelOperator === '>=') return progress.level >= (condition.target || 0);
          if (levelOperator === '=') return progress.level === (condition.target || 0);
          if (levelOperator === '>') return progress.level > (condition.target || 0);
          return false;
        case 'specificMission':
          return safeMissions.some(mission => 
            mission?.id === condition.target && 
            mission.achievements?.some(ach => 
              ach.studentId === student?.id && ach.status === 'completed'
            )
          );
        case 'consecutiveDays':
        case 'challengeComplete':
          // 이런 조건들은 실제로는 별도 추적이 필요
          return false;
        default:
          return false;
      }
    });
  };

  // 카테고리별 필터링
  const filteredTitles = allTitles.filter(title => 
    selectedCategory === 'all' || title.category === selectedCategory
  );

  // 달성한 칭호와 미달성 칭호 분리
  const achievedTitles = filteredTitles.filter(title => 
    studentTitles.some(st => st?.titleId === title?.id) || checkTitleAchievement(title)
  );
  
  const unachievedTitles = filteredTitles.filter(title => 
    !studentTitles.some(st => st?.titleId === title?.id) && !checkTitleAchievement(title)
  );

  const categories = [
    { id: 'all', name: '전체', icon: Trophy, color: 'purple' },
    { id: 'learning', name: '배움', icon: BookOpen, color: 'blue' },
    { id: 'character', name: '인성', icon: Heart, color: 'pink' },
    { id: 'special', name: '특별', icon: Sparkles, color: 'yellow' }
  ];

  return (
    <div className="space-y-6">
      {/* 업적 현황 요약 */}
      <Card className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">내 업적 🏆</h2>
              <p className="text-yellow-100">
                멋진 칭호들을 수집해보세요!
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold">{studentTitles.length}</div>
                <div className="text-yellow-100 text-sm">보유 칭호</div>
              </div>
              <div>
                <div className="text-3xl font-bold">{allTitles.length}</div>
                <div className="text-yellow-100 text-sm">전체 칭호</div>
              </div>
            </div>
          </div>
          
          {/* 진행률 */}
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-2">
              <span>칭호 수집 진행률</span>
              <span>{allTitles.length > 0 ? Math.round((studentTitles.length / allTitles.length) * 100) : 0}%</span>
            </div>
            <Progress value={allTitles.length > 0 ? (studentTitles.length / allTitles.length) * 100 : 0} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* 성과 요약 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Medal className="w-5 h-5" />
            내 성과
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">📚</div>
              <div className="text-2xl font-bold text-blue-600">{progress.missionsCompleted}</div>
              <div className="text-sm text-blue-700">완료 미션</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">⭐</div>
              <div className="text-2xl font-bold text-purple-600">{progress.level}</div>
              <div className="text-sm text-purple-700">현재 레벨</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">🎖️</div>
              <div className="text-2xl font-bold text-green-600">{studentTitles.length}</div>
              <div className="text-sm text-green-700">보유 칭호</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 카테고리 필터 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const Icon = category.icon;
              const isSelected = selectedCategory === category.id;
              
              return (
                <Button
                  key={category.id}
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => setSelectedCategory(category.id as any)}
                  className={`${
                    isSelected 
                      ? `bg-${category.color}-500 hover:bg-${category.color}-600 text-white`
                      : `text-${category.color}-700 border-${category.color}-200 hover:bg-${category.color}-50`
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {category.name}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 달성한 칭호 */}
      {achievedTitles.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-green-800 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5" />
            달성한 칭호 ({achievedTitles.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievedTitles.map((title) => (
              <Card key={title?.id || Math.random()} className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="text-4xl mb-3">{title?.emoji || '🏆'}</div>
                    <h4 className="font-bold text-green-800 mb-1">{title?.name || '칭호'}</h4>
                    <p className="text-sm text-green-600 mb-3">{title?.description || '설명이 없습니다'}</p>
                    <div className="flex items-center justify-center gap-2">
                      <Badge className="bg-green-200 text-green-800">
                        {title?.category === 'learning' ? '배움' : 
                         title?.category === 'character' ? '인성' : 
                         title?.category === 'special' ? '특별' : '기타'}
                      </Badge>
                      <Badge className="bg-yellow-200 text-yellow-800">
                        달성완료
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 미달성 칭호 */}
      {unachievedTitles.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
            <Lock className="w-5 h-5" />
            도전할 수 있는 칭호 ({unachievedTitles.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unachievedTitles.map((title) => {
              // 교사 칭호 시스템에 맞는 진행률 계산
              let progressValue = 0;
              let progressText = '';
              
              if (title?.conditions && title.conditions.length > 0) {
                const firstCondition = title.conditions[0];
                switch (firstCondition?.type) {
                  case 'missionCount':
                    progressValue = (progress.missionsCompleted / (firstCondition?.target || 1)) * 100;
                    progressText = `${progress.missionsCompleted} / ${firstCondition?.target || 0} 미션`;
                    break;
                  case 'levelReached':
                    progressValue = (progress.level / (firstCondition?.target || 1)) * 100;
                    progressText = `레벨 ${progress.level} / ${firstCondition?.target || 0}`;
                    break;
                  default:
                    progressValue = 0;
                    progressText = title?.conditionDescription || '조건 확인 필요';
                }
              } else {
                progressText = title?.conditionDescription || '조건 정보 없음';
              }

              return (
                <Card key={title?.id || Math.random()} className="bg-gray-50 border-gray-200 relative overflow-hidden">
                  <CardContent className="p-4">
                    <div className="text-center">
                      <div className="text-4xl mb-3 opacity-50">{title?.emoji || '🔒'}</div>
                      <h4 className="font-bold text-gray-600 mb-1">{title?.name || '칭호'}</h4>
                      <p className="text-sm text-gray-500 mb-3">{title?.description || '설명이 없습니다'}</p>
                      
                      {/* 진행률 */}
                      {title?.conditions && title.conditions.length > 0 && 
                       (title.conditions[0]?.type === 'missionCount' || title.conditions[0]?.type === 'levelReached') ? (
                        <div className="mb-3">
                          <div className="text-xs text-gray-500 mb-1">{progressText}</div>
                          <Progress value={Math.min(progressValue, 100)} className="h-2" />
                        </div>
                      ) : (
                        <div className="mb-3">
                          <div className="text-xs text-gray-500">{progressText}</div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-center gap-2">
                        <Badge className="bg-gray-200 text-gray-600">
                          {title?.category === 'learning' ? '배움' : 
                           title?.category === 'character' ? '인성' : 
                           title?.category === 'special' ? '특별' : '기타'}
                        </Badge>
                        <Badge className="bg-red-200 text-red-600">
                          미달성
                        </Badge>
                      </div>
                    </div>
                    
                    {/* 잠금 오버레이 */}
                    <div className="absolute top-2 right-2">
                      <Lock className="w-4 h-4 text-gray-400" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 칭호가 없는 경우 */}
      {filteredTitles.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              해당 카테고리에 칭호가 없습니다
            </h3>
            <p className="text-gray-500">
              다른 카테고리를 선택해보세요!
            </p>
          </CardContent>
        </Card>
      )}

      {/* 도전 목표 */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Target className="w-5 h-5" />
            다음 목표 🎯
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 가장 가까운 미션 칭호 */}
            {progress.missionsCompleted < 30 && (
              <div className="bg-white p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">🎓 다음 학습 칭호</h4>
                <p className="text-sm text-blue-700 mb-2">
                  {progress.missionsCompleted < 5 ? '"똑똑이" 칭호까지' :
                   progress.missionsCompleted < 15 ? '"천재" 칭호까지' :
                   '"박사" 칭호까지'}
                </p>
                <div className="text-xs text-blue-600">
                  {progress.missionsCompleted < 5 ? `${5 - progress.missionsCompleted}개 미션 더 완료` :
                   progress.missionsCompleted < 15 ? `${15 - progress.missionsCompleted}개 미션 더 완료` :
                   `${30 - progress.missionsCompleted}개 미션 더 완료`}
                </div>
              </div>
            )}
            
            {/* 다음 레벨 칭호 */}
            {progress.level < 10 && (
              <div className="bg-white p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">⭐ 다음 레벨 칭호</h4>
                <p className="text-sm text-purple-700 mb-2">
                  {progress.level < 5 ? '"성장왕" 칭호까지' : '"전설" 칭호까지'}
                </p>
                <div className="text-xs text-purple-600">
                  레벨 {progress.level < 5 ? 5 - progress.level : 10 - progress.level} 더 성장
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}