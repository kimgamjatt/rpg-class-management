import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Zap, Plus, Trash2, Save, X } from "lucide-react";

interface ChallengeGoal {
  id: string;
  title: string;
  expReward: number;
  mesoReward: number;
}

interface ChallengeMissionEditDialogProps {
  challenge: any;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedChallenge: any) => void;
}

export function ChallengeMissionEditDialog({ challenge, isOpen, onClose, onSave }: ChallengeMissionEditDialogProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    goals: [] as ChallengeGoal[]
  });

  useEffect(() => {
    if (challenge) {
      setFormData({
        title: challenge.title?.replace('🔥 ', '') || "",
        description: challenge.description?.replace(' (챌린지 미션)', '') || "",
        goals: challenge.goals || []
      });
    }
  }, [challenge]);

  const addNewGoal = () => {
    const newGoal: ChallengeGoal = {
      id: Date.now().toString(),
      title: `챌린지 목표 ${formData.goals.length + 1}`,
      expReward: 100,
      mesoReward: 150
    };
    setFormData(prev => ({
      ...prev,
      goals: [...prev.goals, newGoal]
    }));
  };

  const removeGoal = (goalId: string) => {
    if (formData.goals.length > 1) {
      setFormData(prev => ({
        ...prev,
        goals: prev.goals.filter(goal => goal.id !== goalId)
      }));
    }
  };

  const updateGoal = (goalId: string, field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.map(goal => 
        goal.id === goalId 
          ? { ...goal, [field]: field === 'title' ? value : parseInt(value.toString()) || 0 }
          : goal
      )
    }));
  };

  const handleSave = () => {
    if (!formData.title || !formData.description) {
      alert("제목과 설명을 모두 입력해주세요.");
      return;
    }

    if (formData.goals.some(goal => !goal.title.trim())) {
      alert("모든 목표의 제목을 입력해주세요.");
      return;
    }

    const updatedChallenge = {
      title: formData.title,
      description: formData.description,
      goals: formData.goals,
      type: "stepwise" // 챌린지는 항상 단계별
    };

    onSave(updatedChallenge);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-orange-800">
            <Zap className="w-6 h-6" />
            🔥 챌린지 수정하기
          </DialogTitle>
          <DialogDescription>
            챌린지의 정보를 수정하세요. 수정사항은 모든 학생에게 적용됩니다.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* 기본 정보 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-orange-700">📝 챌린지 제목 *</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="예: 한 달 독서 챌린지"
                />
              </div>
            </CardContent>
          </Card>

          {/* 설명 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-orange-700">설명</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="챌린지에 대한 자세한 설명을 입력하세요"
                className="min-h-20"
              />
            </CardContent>
          </Card>

          {/* 목표 설정 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-orange-700 flex items-center justify-between">
                목표
                <Button
                  type="button"
                  onClick={addNewGoal}
                  size="sm"
                  className="bg-orange-100 text-orange-700 hover:bg-orange-200"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  목표 추가하기
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {formData.goals.map((goal, index) => (
                <div key={goal.id} className="p-4 border border-orange-200 rounded-lg bg-orange-50">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="font-semibold text-orange-800">목표 {index + 1}</Label>
                    {formData.goals.length > 1 && (
                      <Button
                        type="button"
                        onClick={() => removeGoal(goal.id)}
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <Input
                        value={goal.title}
                        onChange={(e) => updateGoal(goal.id, 'title', e.target.value)}
                        placeholder="목표 제목을 입력하세요"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>경험치 (EXP)</Label>
                        <Input
                          type="number"
                          value={goal.expReward}
                          onChange={(e) => updateGoal(goal.id, 'expReward', e.target.value)}
                          min="0"
                        />
                      </div>
                      <div>
                        <Label>메소</Label>
                        <Input
                          type="number"
                          value={goal.mesoReward}
                          onChange={(e) => updateGoal(goal.id, 'mesoReward', e.target.value)}
                          min="0"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 액션 버튼 */}
          <div className="flex justify-end gap-3">
            <Button 
              variant="outline" 
              onClick={onClose}
              className="bg-gray-50 text-gray-700 hover:bg-gray-100"
            >
              <X className="w-4 h-4 mr-2" />
              취소
            </Button>
            <Button 
              onClick={handleSave}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
            >
              <Save className="w-4 h-4 mr-2" />
              저장하기 💾
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}