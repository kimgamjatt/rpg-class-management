// 🧪 레벨업 다이아 지급 테스터 - 즉시 테스트용
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useClass } from './ClassContext';
import { toast } from 'sonner@2.0.3';

export function QuickLevelUpTester() {
  const { students, updateStudent } = useClass();
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [isVisible, setIsVisible] = useState(false);

  // 학생에게 경험치 100 추가 (레벨업)
  const addExperience = (studentId: string, expAmount: number) => {
    const student = students.find(s => s.id === studentId);
    if (!student) {
      console.error('🚨 학생을 찾을 수 없습니다:', studentId);
      return;
    }

    const currentExp = student.experience || 0;
    const newExp = currentExp + expAmount;
    
    console.log(`🧪🧪🧪 테스트 시작: ${student.name}에게 경험치 ${expAmount} 추가`, {
      학생ID: studentId,
      이전경험치: currentExp,
      추가경험치: expAmount,
      새경험치: newExp,
      이전레벨: student.level,
      예상레벨: Math.floor(newExp / 100) + 1
    });

    console.log('🔥 updateStudent 호출 직전!');
    updateStudent(studentId, {
      experience: newExp
    });
    console.log('🔥 updateStudent 호출 완료!');

    toast.success(`🧪 테스트: ${student.name}에게 경험치 +${expAmount}!`, {
      description: `경험치: ${currentExp} → ${newExp}`,
      duration: 3000
    });
  };

  // 학생을 특정 레벨로 설정
  const setStudentLevel = (studentId: string, targetLevel: number) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const requiredExp = (targetLevel - 1) * 100;
    
    console.log(`🧪 레벨 설정: ${student.name}을 레벨 ${targetLevel}로 설정`, {
      이전레벨: student.level,
      이전경험치: student.experience,
      새레벨: targetLevel,
      필요경험치: requiredExp
    });

    updateStudent(studentId, {
      level: targetLevel,
      experience: requiredExp
    });

    toast.success(`🧪 레벨 설정: ${student.name} → 레벨 ${targetLevel}!`, {
      description: `경험치도 ${requiredExp}으로 조정됨`,
      duration: 3000
    });
  };

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 z-40 bg-green-600 text-white p-2 rounded-full shadow-lg hover:bg-green-700"
        title="🧪 레벨업 테스터"
      >
        🧪
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80">
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">🧪 레벨업 테스터</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsVisible(false)}
              className="h-6 w-6 p-0"
            >
              ✕
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-3">
          {/* 학생 선택 */}
          <div>
            <label className="text-xs font-medium mb-1 block">학생 선택:</label>
            <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
              <SelectTrigger className="h-8">
                <SelectValue placeholder="학생을 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {students.map(student => (
                  <SelectItem key={student.id} value={student.id}>
                    {student.name} (Lv.{student.level}, {student.experience}EXP, 💎{student.diamond})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedStudentId && (
            <div className="space-y-2">
              {/* 경험치 추가 버튼들 */}
              <div className="grid grid-cols-3 gap-1">
                <Button
                  size="sm"
                  onClick={() => addExperience(selectedStudentId, 50)}
                  className="h-7 text-xs"
                >
                  +50 EXP
                </Button>
                <Button
                  size="sm"
                  onClick={() => addExperience(selectedStudentId, 100)}
                  className="h-7 text-xs bg-yellow-600 hover:bg-yellow-700"
                >
                  +100 EXP
                </Button>
                <Button
                  size="sm"
                  onClick={() => addExperience(selectedStudentId, 250)}
                  className="h-7 text-xs"
                >
                  +250 EXP
                </Button>
              </div>

              {/* 레벨 설정 버튼들 */}
              <div className="grid grid-cols-4 gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setStudentLevel(selectedStudentId, 5)}
                  className="h-7 text-xs"
                >
                  Lv.5
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setStudentLevel(selectedStudentId, 10)}
                  className="h-7 text-xs"
                >
                  Lv.10
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setStudentLevel(selectedStudentId, 15)}
                  className="h-7 text-xs"
                >
                  Lv.15
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setStudentLevel(selectedStudentId, 20)}
                  className="h-7 text-xs"
                >
                  Lv.20
                </Button>
              </div>

              {/* 현재 상태 표시 */}
              {(() => {
                const student = students.find(s => s.id === selectedStudentId);
                if (!student) return null;
                return (
                  <div className="text-xs bg-gray-50 p-2 rounded">
                    <div><strong>{student.name}</strong></div>
                    <div>레벨: {student.level} ({student.experience} EXP)</div>
                    <div>다이아: {student.diamond}개</div>
                    <div>메소: {student.meso}개</div>
                  </div>
                );
              })()}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}