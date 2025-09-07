import { useState } from "react";
import { useClass } from "./ClassContext";
import { useRewardedFunctions } from "./RewardedFunctions";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { CheckCircle2, Clock, Plus, Award, Trophy, Users, Heart, BookOpen, DollarSign, Zap, Star, Target, Lightbulb } from "lucide-react";
import { PraiseCardCreateDialog } from "./PraiseCardCreateDialog";
import { MissionAchievementDialog } from "./MissionAchievementDialog";
import { PraiseCardCleanupTool } from "./PraiseCardCleanupTool";
import { PraiseCardForceCleanup } from "./PraiseCardForceCleanup";

// 기본 칭찬카드 템플릿 (사용자가 직접 추가할 수 있도록 빈 배열로 설정)
const defaultPraiseCardTemplates: any[] = [];

export function PraiseCardPanel() {
  const { students, praiseCardTemplates, deletePraiseCardTemplate } = useClass();
  const { givePraiseCardWithRewards } = useRewardedFunctions();
  
  // 디버깅용 로그 - 더 자세한 정보 포함
  console.log('💖 PraiseCardPanel - praiseCardTemplates:', praiseCardTemplates);
  console.log('💖 localStorage에 저장된 칭찬카드:', localStorage.getItem('praiseCardTemplates'));
  const [selectedCardForAchievement, setSelectedCardForAchievement] = useState<any>(null);

  // 희귀도별 그라데이션 색상
  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "bronze": return "from-yellow-200 to-yellow-300";
      case "silver": return "from-gray-200 to-gray-300";
      case "gold": return "from-yellow-300 to-yellow-400";
      case "diamond": return "from-blue-200 to-purple-300";
      default: return "from-pink-200 to-pink-300";
    }
  };

  // 사용자가 생성한 칭찬카드 템플릿만 사용 (기본 템플릿 제거)
  const allPraiseCardTemplates = [
    ...defaultPraiseCardTemplates, // 빈 배열
    ...praiseCardTemplates.map(template => ({
      id: template.id,
      title: template.title,
      icon: template.icon,
      expReward: template.expReward,
      mesoReward: template.mesoReward,
      relatedAbilities: template.relatedAbilities,
      description: template.description,
      color: getRarityColor(template.rarity),
      category: template.category,
      rarity: template.rarity
    }))
  ];

  const getAbilityIcon = (ability: string) => {
    switch (ability) {
      case "intelligence": return <BookOpen className="w-3 h-3" />;
      case "diligence": return <Target className="w-3 h-3" />;
      case "creativity": return <Lightbulb className="w-3 h-3" />;
      case "character": return <Heart className="w-3 h-3" />;
      case "fitness": return <Zap className="w-3 h-3" />;
      case "communication": return <Users className="w-3 h-3" />;
      default: return <Star className="w-3 h-3" />;
    }
  };

  const getAbilityName = (ability: string) => {
    switch (ability) {
      case "intelligence": return "지적";
      case "diligence": return "성실성";
      case "creativity": return "창의성";
      case "character": return "인성";
      case "fitness": return "체력";
      case "communication": return "소통";
      default: return ability;
    }
  };

  const handleCardClick = (template: any) => {
    // 해당 칭찬카드를 발급할 수 있는 미션 그룹 생성
    const missionGroup = {
      mission: {
        title: template.title,
        description: template.description,
        type: "completion",
        expReward: template.expReward,
        mesoReward: template.mesoReward,
        diamondReward: 0,
        isRepeatable: true,
        isStudentCheckable: false,
        relatedAbilities: template.abilityBonus || template.relatedAbilities
      },
      assignedStudents: students.map(student => ({
        studentId: student.id,
        studentName: student.name,
        missionId: `praise-card-${template.id}-${student.id}`
      }))
    };
    setSelectedCardForAchievement(missionGroup);
  };

  // 통계 계산
  const allMissions = students.flatMap(student => 
    student.missions.map(mission => ({ ...mission, studentName: student.name, studentId: student.id }))
  );
  const completedMissions = allMissions.filter(m => m.isCompleted);
  const totalPraiseCards = completedMissions.length;

  return (
    <div className="space-y-6">
      {/* 헤더 영역 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Award className="w-6 h-6 text-pink-600" />
          <h1 className="text-pink-800 text-center font-semibold text-xl">
            💖 칭찬카드 관리
          </h1>
          <Award className="w-6 h-6 text-pink-600" />
        </div>
        <p className="text-pink-700 text-center font-medium mb-4">
          {allPraiseCardTemplates.length === 0 
            ? "첫 번째 칭찬카드를 만들어 보세요! 🎉" 
            : "친구들의 좋은 행동을 칭찬하고 보상해요! ✨"
          }
        </p>
        
        {/* 버튼 */}
        <div className="flex justify-center">
          <PraiseCardCreateDialog
            trigger={
              <Button className="bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 border-2 border-pink-300 px-6 py-3 font-semibold rounded-2xl">
                <Plus className="w-5 h-5 mr-2" />
                새 칭찬 카드 추가하기 💖
              </Button>
            }
          />
        </div>
      </div>

      {/* 개발/디버깅 도구 */}
      {import.meta.env?.DEV && (
        <div className="space-y-4">
          <PraiseCardCleanupTool />
          <PraiseCardForceCleanup />
        </div>
      )}

      {/* 칭찬 통계 */}
      <div className="grid grid-cols-4 gap-2">
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">💖</div>
            <div className="text-xs text-pink-700 font-semibold mb-1">칭찬카드 종류</div>
            <div className="text-sm font-bold text-pink-800">{allPraiseCardTemplates.length}개</div>
          </div>
        </Card>
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">🏆</div>
            <div className="text-xs text-pink-700 font-semibold mb-1">발급된 카드</div>
            <div className="text-sm font-bold text-pink-800">{totalPraiseCards}개</div>
          </div>
        </Card>
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">👥</div>
            <div className="text-xs text-pink-700 font-semibold mb-1">참여 학생</div>
            <div className="text-sm font-bold text-pink-800">{students.length}명</div>
          </div>
        </Card>
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">⭐</div>
            <div className="text-xs text-pink-700 font-semibold mb-1">평균 칭찬</div>
            <div className="text-sm font-bold text-pink-800">{students.length > 0 ? Math.round(totalPraiseCards / students.length) : 0}개</div>
          </div>
        </Card>
      </div>

      {/* 칭찬 카드 목록 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-pink-800">
            <Heart className="w-5 h-5" />
            💖 칭찬 카드 ({allPraiseCardTemplates.length}개)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {allPraiseCardTemplates.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">💝</div>
              <h3 className="text-pink-800 text-lg font-semibold mb-2">
                아직 칭찬카드가 없어요
              </h3>
              <p className="text-pink-600 mb-6">
                새로운 칭찬카드를 만들어서 학생들의 좋은 행동을 격려해보세요!
              </p>
              <PraiseCardCreateDialog
                trigger={
                  <Button className="bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 border-2 border-pink-300 px-8 py-3 font-semibold rounded-2xl">
                    <Plus className="w-5 h-5 mr-2" />
                    첫 번째 칭찬카드 만들기 ✨
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {allPraiseCardTemplates.map((template) => (
              <div
                key={template.id}
                className={`bg-gradient-to-br ${template.color} p-4 rounded-2xl shadow-sm cursor-pointer transition-all hover:shadow-md hover:-translate-y-1`}
                onClick={() => handleCardClick(template)}
              >
                {/* 카드 헤더 */}
                <div className="bg-white rounded-xl p-3 mb-3">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                      <Heart className="w-4 h-4 text-pink-600" />
                    </div>
                    <span className="font-semibold text-gray-800 text-sm">{template.title}</span>
                  </div>

                  {/* 보상 정보 */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <BookOpen className="w-3 h-3 text-blue-600" />
                      </div>
                      <div className="text-xs text-gray-600 mb-1">EXP</div>
                      <div className="text-sm font-bold text-blue-600">{template.expReward}</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <DollarSign className="w-3 h-3 text-yellow-600" />
                      </div>
                      <div className="text-xs text-gray-600 mb-1">골드</div>
                      <div className="text-sm font-bold text-yellow-600">{template.mesoReward}</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-1">
                        <Zap className="w-3 h-3 text-purple-600" />
                      </div>
                      <div className="text-xs text-gray-600 mb-1">능력치</div>
                      <div className="text-sm font-bold text-purple-600">+2</div>
                    </div>
                  </div>

                  {/* 능력치 보너스 */}
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-600">
                    {Object.entries(template.relatedAbilities || template.abilityBonus || {}).map(([ability, bonus]) => (
                      <div key={ability} className="flex items-center gap-1">
                        {getAbilityIcon(ability)}
                        <span>{getAbilityName(ability)} +{bonus}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 발급 및 삭제 버튼 */}
                <div className="space-y-2">
                  <Button
                    className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold rounded-xl text-xs py-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCardClick(template);
                    }}
                  >
                    카드 발급 및 상세정보
                  </Button>
                  {/* 모든 칭찬카드 삭제 가능 (기본 템플릿 제거됨) */}
                  {allPraiseCardTemplates.length > 0 && (
                    <Button
                      variant="outline"
                      className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 rounded-xl text-xs py-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('💖 삭제 버튼 클릭됨:', template.id, template.title);
                        if (confirm(`"${template.title}" 칭찬카드를 삭제하시겠습니까?`)) {
                          console.log('💖 삭제 확인됨, deletePraiseCardTemplate 호출:', template.id);
                          deletePraiseCardTemplate(template.id);
                        }
                      }}
                    >
                      🗑️ 삭제하기
                    </Button>
                  )}
                </div>
              </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 달성자 관리 Dialog */}
      <MissionAchievementDialog
        isOpen={!!selectedCardForAchievement}
        onClose={() => setSelectedCardForAchievement(null)}
        missionGroup={selectedCardForAchievement}
      />
    </div>
  );
}