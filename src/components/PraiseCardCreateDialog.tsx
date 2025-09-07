import { useState } from "react";
import { useClass } from "./ClassContext";
import type { Mission } from "./contexts/CoreTypes";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Plus, Heart, Brain, BookOpen, Palette, Zap, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Label } from "./ui/label";

interface PraiseCardCreateDialogProps {
  trigger: React.ReactNode;
}

export function PraiseCardCreateDialog({ trigger }: PraiseCardCreateDialogProps) {
  const { addNotification, addPraiseCardTemplate } = useClass();
  const [open, setOpen] = useState(false);
  const [newPraiseCard, setNewPraiseCard] = useState({
    title: "",
    description: "",
    icon: "💖",
    expReward: 20,
    mesoReward: 5,
    relatedAbilities: {
      intelligence: 0,
      diligence: 0,
      creativity: 0,
      character: 0,
      fitness: 0,
      communication: 0
    }
  });

  const abilities = [
    { key: 'intelligence', name: '지력', icon: Brain, color: 'text-pink-700', bgColor: 'bg-pink-50', borderColor: 'border-pink-200' },
    { key: 'diligence', name: '성실성', icon: BookOpen, color: 'text-pink-700', bgColor: 'bg-pink-50', borderColor: 'border-pink-200' },
    { key: 'creativity', name: '창의력', icon: Palette, color: 'text-pink-700', bgColor: 'bg-pink-50', borderColor: 'border-pink-200' },
    { key: 'character', name: '인성', icon: Heart, color: 'text-pink-700', bgColor: 'bg-pink-50', borderColor: 'border-pink-200' },
    { key: 'fitness', name: '체력', icon: Zap, color: 'text-pink-700', bgColor: 'bg-pink-50', borderColor: 'border-pink-200' },
    { key: 'communication', name: '의사소통', icon: MessageSquare, color: 'text-pink-700', bgColor: 'bg-pink-50', borderColor: 'border-pink-200' }
  ];

  const handleCreatePraiseCard = () => {
    if (!newPraiseCard.title.trim()) {
      addNotification({
        type: "error",
        title: "입력 오류",
        message: "칭찬카드 제목을 입력해주세요."
      });
      return;
    }

    // 카테고리 자동 결정 (나중에 확장 가능)
    const getCategoryFromTitle = (title: string) => {
      if (title.includes('학습') || title.includes('공부') || title.includes('노력')) return 'academic';
      if (title.includes('협력') || title.includes('도움') || title.includes('협동')) return 'cooperation';
      if (title.includes('창의') || title.includes('창작') || title.includes('아이디어')) return 'creativity';
      if (title.includes('리더') || title.includes('발표') || title.includes('대표')) return 'leadership';
      return 'character';
    };

    // 등급 자동 결정 (보상에 따라)
    const getRarityFromRewards = (exp: number, meso: number) => {
      const total = exp + meso;
      if (total >= 100) return 'diamond';
      if (total >= 50) return 'gold';
      if (total >= 25) return 'silver';
      return 'bronze';
    };

    // 칭찬카드 템플릿을 Context에 저장
    addPraiseCardTemplate({
      title: newPraiseCard.title,
      description: newPraiseCard.description,
      icon: newPraiseCard.icon,
      category: getCategoryFromTitle(newPraiseCard.title),
      rarity: getRarityFromRewards(newPraiseCard.expReward, newPraiseCard.mesoReward),
      expReward: newPraiseCard.expReward,
      mesoReward: newPraiseCard.mesoReward,
      relatedAbilities: newPraiseCard.relatedAbilities,
      isActive: true
    });

    // 칭찬카드가 성공적으로 생성되었다는 알림
    addNotification({
      type: "success", 
      title: "칭찬카드 생성 완료",
      message: `"${newPraiseCard.title}" 칭찬카드가 생성되었습니다! 이제 카드 발급에서 학생들에게 부여할 수 있습니다.`
    });

    // 폼 초기화
    setNewPraiseCard({
      title: "",
      description: "",
      icon: "💖",
      expReward: 20,
      mesoReward: 5,
      relatedAbilities: {
        intelligence: 0,
        diligence: 0,
        creativity: 0,
        character: 0,
        fitness: 0,
        communication: 0
      }
    });
    
    setOpen(false);
  };

  const handleAbilityChange = (abilityKey: string, value: number) => {
    setNewPraiseCard(prev => ({
      ...prev,
      relatedAbilities: {
        ...prev.relatedAbilities,
        [abilityKey]: value
      }
    }));
  };

  // 선택된 능력치 확인
  const selectedAbilities = Object.entries(newPraiseCard.relatedAbilities).filter(([_, value]) => value > 0);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-pink-700">
            <Heart className="w-5 h-5" />
            💖 새 칭찬카드 생성
          </DialogTitle>
          <DialogDescription className="text-pink-600">
            학생들에게 부여할 수 있는 새로운 칭찬카드를 만들어보세요!
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 1단계: 칭찬카드 제목 */}
          <div className="space-y-2">
            <Label className="text-pink-800 font-semibold text-base">✨ 칭찬카드 제목</Label>
            <Input
              value={newPraiseCard.title}
              onChange={(e) => setNewPraiseCard(prev => ({ ...prev, title: e.target.value }))}
              placeholder="예: 노력, 바른 글씨, 협력"
              className="border-pink-200 focus:border-pink-400 text-base"
            />
          </div>

          {/* 2단계: 칭찬카드 설명 */}
          <div className="space-y-2">
            <Label className="text-pink-800 font-semibold text-base">📝 칭찬카드 설명</Label>
            <Textarea
              value={newPraiseCard.description}
              onChange={(e) => setNewPraiseCard(prev => ({ ...prev, description: e.target.value }))}
              placeholder="칭찬할 행동의 상세 내용을 입력하세요..."
              className="border-pink-200 focus:border-pink-400 min-h-20 text-base"
            />
          </div>

          {/* 3단계: 아이콘 */}
          <div className="space-y-2">
            <Label className="text-pink-800 font-semibold text-base">🎨 칭찬카드 아이콘</Label>
            <Input
              value={newPraiseCard.icon}
              onChange={(e) => setNewPraiseCard(prev => ({ ...prev, icon: e.target.value }))}
              placeholder="💖"
              className="border-pink-200 focus:border-pink-400 text-base"
            />
          </div>

          {/* 4단계: 관련 능력치 */}
          <div className="space-y-4">
            <Label className="text-pink-700 font-semibold text-base">🧠 관련 능력치 (다중 선택 가능)</Label>
            <div className="grid grid-cols-3 gap-3">
              {abilities.map(ability => (
                <div key={ability.key} className={`p-3 rounded-lg border-2 ${ability.borderColor} ${ability.bgColor}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <ability.icon className={`w-4 h-4 ${ability.color}`} />
                    <span className={`font-medium ${ability.color} text-sm`}>{ability.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      max="10"
                      value={newPraiseCard.relatedAbilities[ability.key as keyof typeof newPraiseCard.relatedAbilities]}
                      onChange={(e) => handleAbilityChange(ability.key, parseInt(e.target.value) || 0)}
                      className="w-16 text-center border-gray-200"
                      placeholder="0"
                    />
                    <span className="text-sm text-gray-600">점</span>
                  </div>
                </div>
              ))}
            </div>
            {selectedAbilities.length > 0 && (
              <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                <p className="text-purple-700 font-medium text-sm mb-2">선택된 능력치:</p>
                <div className="flex flex-wrap gap-2">
                  {selectedAbilities.map(([key, value]) => {
                    const ability = abilities.find(a => a.key === key);
                    return ability ? (
                      <Badge key={key} className="bg-purple-100 text-purple-700">
                        {ability.name} +{value}점
                      </Badge>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 5단계: 보상 설정 */}
          <div className="space-y-4">
            <Label className="text-pink-700 font-semibold text-base">🎁 보상 설정</Label>
            
            <div className="grid grid-cols-2 gap-4 p-4 bg-green-50 rounded-lg border-2 border-green-200">
              <div className="space-y-2">
                <Label className="text-green-600 font-medium flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  ✨ 경험치 (EXP)
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="10"
                    max="500"
                    value={newPraiseCard.expReward}
                    onChange={(e) => setNewPraiseCard(prev => ({ ...prev, expReward: parseInt(e.target.value) || 20 }))}
                    className="border-green-200 focus:border-green-400"
                  />
                  <span className="text-green-600 text-sm">EXP</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-green-600 font-medium flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  🪙 메소
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    max="1000"
                    value={newPraiseCard.mesoReward}
                    onChange={(e) => setNewPraiseCard(prev => ({ ...prev, mesoReward: parseInt(e.target.value) || 5 }))}
                    className="border-green-200 focus:border-green-400"
                  />
                  <span className="text-green-600 text-sm">메소</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-gray-200">
              <p className="text-gray-700 font-medium text-sm">
                💰 칭찬카드 보상: {newPraiseCard.expReward} EXP + {newPraiseCard.mesoReward} 메소
                {selectedAbilities.length > 0 && ` + 능력치 ${selectedAbilities.length}개`}
              </p>
            </div>
          </div>

          {/* 칭찬카드 생성 버튼 */}
          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              취소
            </Button>
            <Button 
              onClick={handleCreatePraiseCard}
              disabled={!newPraiseCard.title}
              className="flex-1 bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 border-2 border-pink-300"
            >
              <Heart className="w-4 h-4 mr-2" />
              칭찬카드 생성하기 💖
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}