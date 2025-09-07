import { useState } from "react";
import { useClass } from "./ClassContext";
import type { Mission } from "./contexts/CoreTypes";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Plus, Target, Brain, BookOpen, Palette, Heart, Zap, MessageSquare, CheckCircle, BarChart3 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";

interface MissionCreateDialogProps {
  trigger: React.ReactNode;
}

export function MissionCreateDialog({ trigger }: MissionCreateDialogProps) {
  const { students, assignMission } = useClass();
  const [open, setOpen] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [newMission, setNewMission] = useState({
    title: "",
    description: "",
    type: "completion" as Mission["type"],
    isRepeatable: false,
    isStudentCheckable: false,
    relatedAbilities: {
      intelligence: 0,
      diligence: 0,
      creativity: 0,
      character: 0,
      fitness: 0,
      communication: 0
    },
    expReward: 50,
    mesoReward: 100,
    gradeRewards: {
      high: { expReward: 100, mesoReward: 200 },
      medium: { expReward: 70, mesoReward: 140 },
      low: { expReward: 40, mesoReward: 80 }
    }
  });

  const abilities = [
    { key: 'intelligence', name: '지력', icon: Brain, color: 'text-yellow-700', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' },
    { key: 'diligence', name: '성실성', icon: BookOpen, color: 'text-yellow-700', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' },
    { key: 'creativity', name: '창의력', icon: Palette, color: 'text-yellow-700', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' },
    { key: 'character', name: '인성', icon: Heart, color: 'text-yellow-700', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' },
    { key: 'fitness', name: '체력', icon: Zap, color: 'text-yellow-700', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' },
    { key: 'communication', name: '의사소통', icon: MessageSquare, color: 'text-yellow-700', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' }
  ];

  const handleAssignMission = () => {
    if (selectedStudents.length > 0 && newMission.title) {
      console.log('🐛 학습 미션 생성 시작:', {
        title: newMission.title,
        selectedStudents: selectedStudents.length,
        missionData: newMission
      });
      
      selectedStudents.forEach(studentId => {
        const missionToAssign = {
          ...newMission,
          ...(newMission.type === "graded" && { gradeRewards: newMission.gradeRewards })
        };
        
        console.log('🐛 학생에게 학습 미션 할당:', {
          studentId,
          missionTitle: missionToAssign.title,
          hasSubmissionEmoji: missionToAssign.title.includes('📤')
        });
        
        assignMission(studentId, missionToAssign);
      });
      
      // 폼 초기화
      setNewMission({
        title: "",
        description: "",
        type: "completion",
        isRepeatable: false,
        isStudentCheckable: false,
        relatedAbilities: {
          intelligence: 0,
          diligence: 0,
          creativity: 0,
          character: 0,
          fitness: 0,
          communication: 0
        },
        expReward: 50,
        mesoReward: 100,
        gradeRewards: {
          high: { expReward: 100, mesoReward: 200 },
          medium: { expReward: 70, mesoReward: 140 },
          low: { expReward: 40, mesoReward: 80 }
        }
      });
      setSelectedStudents([]);
      setSelectAll(false);
      setOpen(false);
    }
  };

  const handleSelectAllToggle = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedStudents(students.map(s => s.id));
    } else {
      setSelectedStudents([]);
    }
  };

  const handleStudentToggle = (studentId: string, checked: boolean) => {
    if (checked) {
      setSelectedStudents(prev => [...prev, studentId]);
    } else {
      setSelectedStudents(prev => prev.filter(id => id !== studentId));
      setSelectAll(false);
    }
  };

  const handleAbilityChange = (abilityKey: string, value: number) => {
    setNewMission(prev => ({
      ...prev,
      relatedAbilities: {
        ...prev.relatedAbilities,
        [abilityKey]: value
      }
    }));
  };

  const handleGradeRewardChange = (grade: 'high' | 'medium' | 'low', type: 'expReward' | 'mesoReward', value: number) => {
    setNewMission(prev => ({
      ...prev,
      gradeRewards: {
        ...prev.gradeRewards,
        [grade]: {
          ...prev.gradeRewards[grade],
          [type]: value
        }
      }
    }));
  };

  // 선택된 능력치 확인
  const selectedAbilities = Object.entries(newMission.relatedAbilities).filter(([_, value]) => value > 0);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-pink-700">
            <Plus className="w-5 h-5" />
            🎯 새 미션 생성
          </DialogTitle>
          <DialogDescription>
            학생들에게 미션을 생성하여 보상과 능력치 향상을 제공합니다.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 1단계: 미션 제목 */}
          <div className="space-y-2">
            <Label className="text-pink-800 font-semibold text-base">✨ 미션 제목</Label>
            <Input
              value={newMission.title}
              onChange={(e) => setNewMission(prev => ({ ...prev, title: e.target.value }))}
              placeholder="예: 독서 미션, 체험 활동, 창의적 발표"
              className="border-pink-200 focus:border-pink-400 text-base"
            />
          </div>

          {/* 2단계: 미션 설명 */}
          <div className="space-y-2">
            <Label className="text-pink-800 font-semibold text-base">📝 미션 설명</Label>
            <Textarea
              value={newMission.description}
              onChange={(e) => setNewMission(prev => ({ ...prev, description: e.target.value }))}
              placeholder="미션의 상세 내용과 목표를 입력하세요..."
              className="border-pink-200 focus:border-pink-400 min-h-20 text-base"
            />
          </div>

          {/* 3단계: 미션 옵션 */}
          <div className="space-y-4">
            <Label className="text-pink-700 font-semibold text-base">⚙️ 미션 옵션</Label>
            
            <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
              {/* 자가 체크 설정 */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Switch 
                    checked={newMission.isStudentCheckable}
                    onCheckedChange={(checked) => setNewMission(prev => ({ ...prev, isStudentCheckable: checked }))}
                  />
                  <Label className="text-blue-700 font-medium">🎯 자가 체크 허용</Label>
                </div>
                <p className="text-xs text-blue-600">
                  학생이 스스로 미션 달성 여부를 체크할 수 있습니다
                </p>
              </div>

              {/* 반복 미션 설정 */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Switch 
                    checked={newMission.isRepeatable}
                    onCheckedChange={(checked) => setNewMission(prev => ({ ...prev, isRepeatable: checked }))}
                  />
                  <Label className="text-blue-700 font-medium">🔄 반복 미션</Label>
                </div>
                <p className="text-xs text-blue-600">
                  여러 번 수행할 수 있는 반복 미션입니다
                </p>
              </div>
            </div>

            {/* 미션 옵션 안내 */}
            {(newMission.isStudentCheckable || newMission.isRepeatable) && (
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <p className="text-green-700 font-medium text-sm mb-2">설정된 옵션:</p>
                <div className="flex flex-wrap gap-2">
                  {newMission.isStudentCheckable && (
                    <Badge className="bg-green-100 text-green-700">
                      🎯 자가 체크 가능
                    </Badge>
                  )}
                  {newMission.isRepeatable && (
                    <Badge className="bg-blue-100 text-blue-700">
                      🔄 반복 미션
                    </Badge>
                  )}
                </div>
              </div>
            )}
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
                      value={newMission.relatedAbilities[ability.key as keyof typeof newMission.relatedAbilities]}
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
            
            {newMission.type === "completion" ? (
              <div className="grid grid-cols-2 gap-4 p-4 bg-green-50 rounded-lg border-2 border-green-200">
                <div className="space-y-2">
                  <Label className="text-green-600 font-medium flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    ✨ 경험치 (EXP)
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="10"
                      max="500"
                      value={newMission.expReward}
                      onChange={(e) => setNewMission(prev => ({ ...prev, expReward: parseInt(e.target.value) || 50 }))}
                      className="border-green-200 focus:border-green-400"
                    />
                    <span className="text-green-600 text-sm">EXP</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-green-600 font-medium flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    🪙 메소
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      max="1000"
                      value={newMission.mesoReward}
                      onChange={(e) => setNewMission(prev => ({ ...prev, mesoReward: parseInt(e.target.value) || 100 }))}
                      className="border-green-200 focus:border-green-400"
                    />
                    <span className="text-green-600 text-sm">메소</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  <h4 className="text-blue-700 font-semibold">등급별 보상 설정</h4>
                </div>
                
                {/* 상 등급 */}
                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg">🥇</span>
                    <Label className="text-yellow-700 font-semibold">상 등급 보상</Label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="50"
                        max="500"
                        value={newMission.gradeRewards.high.expReward}
                        onChange={(e) => handleGradeRewardChange('high', 'expReward', parseInt(e.target.value) || 100)}
                        className="border-yellow-200 focus:border-yellow-400"
                      />
                      <span className="text-yellow-700 text-sm">EXP</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="100"
                        max="1000"
                        value={newMission.gradeRewards.high.mesoReward}
                        onChange={(e) => handleGradeRewardChange('high', 'mesoReward', parseInt(e.target.value) || 200)}
                        className="border-yellow-200 focus:border-yellow-400"
                      />
                      <span className="text-yellow-700 text-sm">메소</span>
                    </div>
                  </div>
                </div>

                {/* 중 등급 */}
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg">🥈</span>
                    <Label className="text-blue-700 font-semibold">중 등급 보상</Label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="30"
                        max="300"
                        value={newMission.gradeRewards.medium.expReward}
                        onChange={(e) => handleGradeRewardChange('medium', 'expReward', parseInt(e.target.value) || 70)}
                        className="border-blue-200 focus:border-blue-400"
                      />
                      <span className="text-blue-700 text-sm">EXP</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="50"
                        max="500"
                        value={newMission.gradeRewards.medium.mesoReward}
                        onChange={(e) => handleGradeRewardChange('medium', 'mesoReward', parseInt(e.target.value) || 140)}
                        className="border-blue-200 focus:border-blue-400"
                      />
                      <span className="text-blue-700 text-sm">메소</span>
                    </div>
                  </div>
                </div>

                {/* 하 등급 */}
                <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg">🥉</span>
                    <Label className="text-purple-700 font-semibold">하 등급 보상</Label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="10"
                        max="200"
                        value={newMission.gradeRewards.low.expReward}
                        onChange={(e) => handleGradeRewardChange('low', 'expReward', parseInt(e.target.value) || 40)}
                        className="border-purple-200 focus:border-purple-400"
                      />
                      <span className="text-purple-700 text-sm">EXP</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="20"
                        max="300"
                        value={newMission.gradeRewards.low.mesoReward}
                        onChange={(e) => handleGradeRewardChange('low', 'mesoReward', parseInt(e.target.value) || 80)}
                        className="border-purple-200 focus:border-purple-400"
                      />
                      <span className="text-purple-700 text-sm">메소</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-gray-200">
              <p className="text-gray-700 font-medium text-sm">
                {newMission.type === "completion" ? (
                  <>💰 보상: {newMission.expReward} EXP + {newMission.mesoReward} 메소</>
                ) : (
                  <>💰 등급별 보상: 상({newMission.gradeRewards.high.expReward} EXP + {newMission.gradeRewards.high.mesoReward} 메소) | 중({newMission.gradeRewards.medium.expReward} EXP + {newMission.gradeRewards.medium.mesoReward} 메소) | 하({newMission.gradeRewards.low.expReward} EXP + {newMission.gradeRewards.low.mesoReward} 메소)</>
                )}
                {selectedAbilities.length > 0 && ` + 능력치 ${selectedAbilities.length}개`}
              </p>
            </div>
          </div>

          {/* 6단계: 학생 선택 */}
          <div className="space-y-3">
            <Label className="text-pink-700 font-semibold text-base">👥 대상 학생 선택</Label>
            <div className="flex items-center space-x-2 p-3 bg-white rounded-lg border border-pink-200">
              <Switch 
                checked={selectAll} 
                onCheckedChange={handleSelectAllToggle}
              />
              <span className="font-medium text-pink-600">전체 선택 ({students.length}명)</span>
            </div>
            <div className="grid grid-cols-3 gap-3 max-h-40 overflow-y-auto">
              {students.map(student => (
                <div key={student.id} className="flex items-center space-x-2 p-2 bg-white rounded-lg border border-pink-100">
                  <Switch 
                    checked={selectedStudents.includes(student.id)}
                    onCheckedChange={(checked) => handleStudentToggle(student.id, checked)}
                  />
                  <span className="text-sm text-pink-600">{student.name}</span>
                </div>
              ))}
            </div>
            {selectedStudents.length > 0 && (
              <div className="p-2 bg-pink-100 rounded-lg text-center text-sm text-pink-600 font-medium">
                ✨ {selectedStudents.length}명이 선택되었어요!
              </div>
            )}
          </div>

          {/* 미션 생성 버튼 */}
          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              취소
            </Button>
            <Button 
              onClick={handleAssignMission}
              disabled={selectedStudents.length === 0 || !newMission.title}
              className="flex-1 bg-gradient-to-r from-pink-400 to-purple-400 hover:from-pink-500 hover:to-purple-500 border-2 border-pink-300"
            >
              <Target className="w-4 h-4 mr-2" />
              미션 생성하기 ({selectedStudents.length}명) 🎯
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}