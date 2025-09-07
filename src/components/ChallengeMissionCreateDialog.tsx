import { useState } from "react";
import { useClass } from "./ClassContext";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { Zap, Plus, Users, Trophy, Crown, Trash2 } from "lucide-react";

interface ChallengeGoal {
  id: string;
  title: string;
  expReward: number;
  mesoReward: number;
}

interface ChallengeMissionCreateDialogProps {
  trigger: React.ReactNode;
}

export function ChallengeMissionCreateDialog({ trigger }: ChallengeMissionCreateDialogProps) {
  const { students, assignMission, addNotification } = useClass();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    goals: [
      {
        id: "1",
        title: "챌린지 목표 1",
        expReward: 100,
        mesoReward: 150
      }
    ] as ChallengeGoal[]
  });

  const handleStudentToggle = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(s => s.id));
    }
    setSelectAll(!selectAll);
  };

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

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      goals: [
        {
          id: "1",
          title: "챌린지 목표 1",
          expReward: 100,
          mesoReward: 150
        }
      ]
    });
    setSelectedStudents([]);
    setSelectAll(false);
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.description || selectedStudents.length === 0) {
      alert("제목, 설명, 참여 학생을 모두 입력해주세요.");
      return;
    }

    if (formData.goals.some(goal => !goal.title.trim())) {
      alert("모든 목표의 제목을 입력해주세요.");
      return;
    }

    const mission = {
      title: `🔥 ${formData.title}`, // 챌린지 구분자 추가
      description: formData.description + " (챌린지 미션)", // 챌린지 구분자 추가
      type: "stepwise", // 새로운 단계별 챌린지 타입
      goals: formData.goals,
      currentGoalIndex: 0, // 현재 진행 중인 목표 인덱스
      isCompleted: false,
      completedGoals: [] as string[], // 완료된 목표들의 ID 배열
      isStudentCheckable: true
    };

    selectedStudents.forEach(studentId => {
      assignMission(studentId, { ...mission, id: `${Date.now()}_${studentId}` });
    });

    addNotification({
      type: "success",
      title: "챌린지 생성 완료",
      message: `🔥 "${formData.title}" 챌린지가 ${selectedStudents.length}명의 학생에게 할당되었습니다!`
    });

    resetForm();
    setIsOpen(false);
  };



  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-orange-800">
            <Zap className="w-6 h-6" />
            🔥 새로운 챌린지 만들기
          </DialogTitle>
          <DialogDescription>
            학생들에게 특별한 도전을 제공할 챌린지 미션을 생성하세요. 완료형과 등급형 중 선택하여 적절한 보상을 설정할 수 있습니다.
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

          {/* 참여 학생 선택 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-orange-700 flex items-center gap-2">
                <Users className="w-5 h-5" />
                👥 챌린지 참여 학생 ({selectedStudents.length}명)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="selectAll"
                  checked={selectAll}
                  onCheckedChange={handleSelectAll}
                />
                <Label htmlFor="selectAll" className="font-semibold">전체 선택</Label>
              </div>
              <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto">
                {students.map(student => (
                  <div key={student.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={student.id}
                      checked={selectedStudents.includes(student.id)}
                      onCheckedChange={() => handleStudentToggle(student.id)}
                    />
                    <Label htmlFor={student.id} className="text-sm">
                      {student.name}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 액션 버튼 */}
          <div className="flex justify-end gap-3">
            <Button 
              variant="outline" 
              onClick={() => {
                resetForm();
                setIsOpen(false);
              }}
            >
              취소
            </Button>
            <Button 
              onClick={handleSubmit}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
            >
              <Zap className="w-4 h-4 mr-2" />
              챌린지 생성하기 🔥
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}