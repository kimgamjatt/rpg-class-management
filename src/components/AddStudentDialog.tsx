import { useState } from "react";
import { useClass } from "./ClassContext";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";

// StudentInput 타입 정의 (기존 context에서 분리)
interface StudentInput {
  number: number;
  name: string;
}
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { ScrollArea } from "./ui/scroll-area";
import { Plus, Minus, Users, Heart } from "lucide-react";

interface AddStudentDialogProps {
  children: React.ReactNode;
}

export function AddStudentDialog({ children }: AddStudentDialogProps) {
  const { addStudentsBatch, students } = useClass();
  const [studentInputs, setStudentInputs] = useState<StudentInput[]>([
    { number: 1, name: "" }
  ]);
  const [isOpen, setIsOpen] = useState(false);

  const addStudentRow = () => {
    if (studentInputs.length < 30) {
      // 자동으로 다음 사용 가능한 번호 찾기
      const existingNumbers = [
        ...students.map(s => s.number).filter(n => n !== undefined),
        ...studentInputs.map(s => s.number)
      ];
      let nextNumber = 1;
      while (existingNumbers.includes(nextNumber)) {
        nextNumber++;
      }
      setStudentInputs(prev => [...prev, { number: nextNumber, name: "" }]);
    }
  };

  const removeStudentRow = (index: number) => {
    if (studentInputs.length > 1) {
      setStudentInputs(prev => prev.filter((_, i) => i !== index));
    }
  };

  const updateStudentInput = (index: number, field: keyof StudentInput, value: string | number) => {
    setStudentInputs(prev => prev.map((student, i) => 
      i === index ? { ...student, [field]: value } : student
    ));
  };

  const handleAddStudents = () => {
    const validStudents = studentInputs.filter(student => 
      student.name.trim() && student.number > 0
    );

    // 중복 번호 체크
    const numbers = validStudents.map(s => s.number);
    const existingNumbers = students.map(s => s.number).filter(n => n !== undefined);
    const duplicateNumbers = numbers.filter((num, index) => 
      numbers.indexOf(num) !== index || existingNumbers.includes(num)
    );

    if (duplicateNumbers.length > 0) {
      alert(`중복된 번호가 있습니다: ${duplicateNumbers.join(', ')}`);
      return;
    }

    if (validStudents.length === 0) {
      alert("추가할 수 있는 유효한 학생이 없습니다.");
      return;
    }

    // StudentInput을 Student 형태로 변환 - 모든 화폐를 0부터 시작
    const studentObjects = validStudents.map(input => ({
      name: input.name,
      number: input.number,
      level: 1,
      experience: 0,
      experienceToNext: 100,
      meso: 0,
      diamond: 0,
      job: "초보자",
      missions: [],
      isSelected: false,
      abilities: {
        intelligence: 1,
        diligence: 1,
        creativity: 1,
        character: 1,
        fitness: 1,
        communication: 1
      },
      personalData: {
        inventory: [],
        praiseCards: [],
        submissionHistory: [],
        achievements: [],
        personalStats: {
          totalMissionsCompleted: 0,
          totalExpEarned: 0,
          totalMesoEarned: 0,
          totalDiamondEarned: 0,
          levelUpCount: 0,
          praiseCardsReceived: 0,
          submissionsCount: 0,
          perfectAttendanceDays: 0,
          joinDate: new Date(),
          lastActiveDate: new Date(),
        },
        preferences: {
          favoriteColor: "#e8b4cb",
          motto: "열심히 하자!",
          goals: ["레벨업하기", "친구들과 잘지내기"],
        },
        missionHistory: [],
        titles: [],
        ownedCharacterItems: [],
        characterEquipment: {},
        ownedCoupons: [],
        savedAvatars: [],
        wallet: {
          meso: 0,
          diamond: 0,
          experience: 0
        },
        transactionHistory: [],
      }
    }));

    addStudentsBatch(studentObjects);
    setStudentInputs([{ number: 1, name: "" }]);
    setIsOpen(false);
  };

  const resetForm = () => {
    setStudentInputs([{ number: 1, name: "" }]);
  };

  const validStudentCount = studentInputs.filter(s => s.name.trim() && s.number > 0).length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) resetForm();
    }}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-hidden bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
        <DialogHeader className="text-center">
          <div className="text-4xl mb-2">✨</div>
          <DialogTitle className="flex items-center justify-center gap-2 font-bold text-purple-600">
            <Users className="w-6 h-6" />
            새 친구들 추가하기
            <Heart className="w-6 h-6" />
          </DialogTitle>
          <DialogDescription className="text-purple-500 font-medium text-center mt-2">
            친구 추가 버튼을 눌러 여러 명의 학생을 한 번에 추가할 수 있습니다.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col h-full max-h-[calc(85vh-8rem)] space-y-4">
          {/* 친구 추가 버튼 */}
          <div className="flex justify-between items-center flex-shrink-0">
            <Button 
              onClick={addStudentRow}
              disabled={studentInputs.length >= 30}
              className="bg-gradient-to-r from-green-400 to-green-500 hover:from-green-500 hover:to-green-600 text-white rounded-xl font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" />
              친구 추가 ({studentInputs.length}/30) 🌱
            </Button>
            <div className="text-sm font-semibold text-purple-600 bg-purple-100 px-3 py-1 rounded-lg">
              유효한 친구: {validStudentCount}명
            </div>
          </div>

          {/* 학생 입력 목록 - 스크롤 영역 */}
          <div className="flex-1 min-h-0">
            <ScrollArea className="h-full max-h-[calc(85vh-16rem)]">
              <div className="space-y-3 pr-2">
                {studentInputs.map((student, index) => (
                  <div key={index} className="bg-white p-4 rounded-xl border-2 border-purple-100">
                    <div className="flex items-center gap-3">
                      <div className="w-20">
                        <Label className="text-xs font-semibold text-purple-600 mb-1 block">
                          번호
                        </Label>
                        <Input
                          type="number"
                          min="1"
                          max="99"
                          value={student.number}
                          onChange={(e) => updateStudentInput(index, 'number', parseInt(e.target.value) || 1)}
                          className="text-center font-semibold rounded-lg border-2 border-purple-200 focus:border-purple-400"
                        />
                      </div>
                      <div className="flex-1">
                        <Label className="text-xs font-semibold text-purple-600 mb-1 block">
                          이름
                        </Label>
                        <Input
                          value={student.name}
                          onChange={(e) => updateStudentInput(index, 'name', e.target.value)}
                          placeholder="친구 이름을 입력해주세요"
                          className="font-semibold rounded-lg border-2 border-purple-200 focus:border-purple-400"
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeStudentRow(index)}
                        disabled={studentInputs.length === 1}
                        className="mt-6 rounded-lg bg-red-50 border-2 border-red-200 text-red-600 hover:bg-red-100"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    {/* 상태 표시 */}
                    {student.name.trim() && student.number > 0 && (
                      <div className="mt-2">
                        {students.some(s => s.number === student.number) ? (
                          <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
                            ⚠️ 이미 존재하는 번호입니다
                          </p>
                        ) : studentInputs.filter((s, i) => i !== index && s.number === student.number).length > 0 ? (
                          <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
                            ⚠️ 중복된 번호입니다
                          </p>
                        ) : (
                          <p className="text-xs text-green-600 bg-green-50 p-2 rounded-lg border border-green-200">
                            ✅ 추가 가능합니다
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* 추가하기 버튼 */}
          <div className="flex gap-3 pt-4 flex-shrink-0">
            <Button 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              className="flex-1 rounded-xl font-semibold bg-gray-50 border-2 border-gray-200 text-gray-600 hover:bg-gray-100"
            >
              취소
            </Button>
            <Button 
              onClick={handleAddStudents}
              disabled={validStudentCount === 0}
              className="flex-1 rounded-xl font-semibold bg-gradient-to-r from-pink-400 to-purple-400 hover:from-pink-500 hover:to-purple-500 border-2 border-pink-300 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              {validStudentCount}명 추가하기 ✨
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}