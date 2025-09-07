import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { 
  TrendingDown, 
  DollarSign,
  Users,
  AlertTriangle,
  Coins,
  Send
} from "lucide-react";

export function TaxCollectionPanel() {
  const { students, removeMeso, addNotification } = useClass();
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [taxForm, setTaxForm] = useState({
    amount: 0,
    reason: ""
  });

  const handleStudentSelection = (studentId: string, checked: boolean) => {
    if (checked) {
      setSelectedStudents([...selectedStudents, studentId]);
    } else {
      setSelectedStudents(selectedStudents.filter(id => id !== studentId));
    }
  };

  const selectAllStudents = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(s => s.id));
    }
  };

  const collectTax = () => {
    if (selectedStudents.length === 0 || taxForm.amount <= 0) return;

    let totalCollected = 0;
    const failedStudents: string[] = [];

    selectedStudents.forEach(studentId => {
      const student = students.find(s => s.id === studentId);
      if (student && student.meso >= taxForm.amount) {
        removeMeso(studentId, taxForm.amount);
        totalCollected += taxForm.amount;
      } else {
        failedStudents.push(student?.name || '알 수 없는 학생');
      }
    });

    if (failedStudents.length > 0) {
      addNotification({
        type: "warning",
        title: "세금 징수 부분 완료",
        message: `${selectedStudents.length - failedStudents.length}명에게서 세금을 징수했습니다. ${failedStudents.length}명은 잔액 부족으로 실패했습니다.${taxForm.reason ? ` (사유: ${taxForm.reason})` : ""}`
      });
    } else {
      addNotification({
        type: "success",
        title: "세금 징수 완료",
        message: `${selectedStudents.length}명에게서 총 ${totalCollected.toLocaleString()} 메소를 징수했습니다.${taxForm.reason ? ` (사유: ${taxForm.reason})` : ""}`
      });
    }

    // 폼 초기화
    setTaxForm({
      amount: 0,
      reason: ""
    });
    setSelectedStudents([]);
  };

  // 잔액 부족 학생 확인
  const getInsufficientFundsStudents = () => {
    return selectedStudents.filter(studentId => {
      const student = students.find(s => s.id === studentId);
      return student && student.meso < taxForm.amount;
    });
  };

  const insufficientFundsStudents = getInsufficientFundsStudents();

  return (
    <Card className="bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-800">
          <TrendingDown className="w-5 h-5" />
          세금 징수
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 세금 설정 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-red-700 font-medium flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              징수할 금액 (메소)
            </Label>
            <Input
              type="number"
              value={taxForm.amount}
              onChange={(e) => setTaxForm({...taxForm, amount: parseInt(e.target.value) || 0})}
              min="0"
              placeholder="0"
              className="border-red-200 focus:border-red-400"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-red-700 font-medium">예상 총 징수액</Label>
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <span className="text-red-800 font-semibold">
                {(taxForm.amount * selectedStudents.length).toLocaleString()} 메소
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-red-700 font-medium">징수 사유</Label>
          <Textarea
            value={taxForm.reason}
            onChange={(e) => setTaxForm({...taxForm, reason: e.target.value})}
            placeholder="세금 징수 사유를 입력해주세요... (예: 학급 기금 모금, 체험 활동비)"
            className="border-red-200 focus:border-red-400"
          />
        </div>

        {/* 학생 선택 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-red-700 font-medium flex items-center gap-2">
              <Users className="w-4 h-4" />
              대상 학생 선택 ({selectedStudents.length}/{students.length})
            </Label>
            <Button
              variant="outline"
              size="sm"
              onClick={selectAllStudents}
              className="text-red-700 border-red-200 hover:bg-red-50"
            >
              {selectedStudents.length === students.length ? "전체 해제" : "전체 선택"}
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {students.map(student => {
              const isSelected = selectedStudents.includes(student.id);
              const hasInsufficientFunds = taxForm.amount > 0 && student.meso < taxForm.amount;
              
              return (
                <div
                  key={student.id}
                  className={`p-3 rounded-lg border-2 transition-all cursor-pointer ${
                    isSelected
                      ? hasInsufficientFunds
                        ? "border-orange-300 bg-orange-50"
                        : "border-red-300 bg-red-50"
                      : "border-gray-200 bg-gray-50 hover:border-red-200"
                  }`}
                  onClick={() => handleStudentSelection(student.id, !isSelected)}
                >
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={isSelected}
                      onChange={() => {}}
                      className="data-[state=checked]:bg-red-600"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-red-800">{student.name}</div>
                      <div className="text-sm text-red-600 flex items-center gap-1">
                        <Coins className="w-3 h-3" />
                        {student.meso.toLocaleString()} 메소
                      </div>
                      {hasInsufficientFunds && isSelected && (
                        <div className="text-xs text-orange-600 flex items-center gap-1 mt-1">
                          <AlertTriangle className="w-3 h-3" />
                          잔액 부족
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 경고 메시지 */}
        {insufficientFundsStudents.length > 0 && (
          <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <span className="font-medium text-orange-800">잔액 부족 경고</span>
            </div>
            <p className="text-sm text-orange-700">
              {insufficientFundsStudents.length}명의 학생이 잔액이 부족합니다. 
              이 학생들은 세금 징수에서 제외됩니다.
            </p>
          </div>
        )}

        {/* 징수 미리보기 */}
        <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg">
          <Label className="text-red-700 font-medium mb-2 block">징수 미리보기</Label>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-red-700">선택된 학생 수:</span>
              <span className="font-semibold">{selectedStudents.length}명</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-red-700">학생당 징수액:</span>
              <span className="font-semibold">{taxForm.amount.toLocaleString()} 메소</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-red-700">예상 총 징수액:</span>
              <span className="font-semibold text-red-800">
                {((selectedStudents.length - insufficientFundsStudents.length) * taxForm.amount).toLocaleString()} 메소
              </span>
            </div>
            {insufficientFundsStudents.length > 0 && (
              <div className="flex items-center justify-between text-orange-600">
                <span>잔액 부족으로 제외:</span>
                <span className="font-semibold">{insufficientFundsStudents.length}명</span>
              </div>
            )}
          </div>
          {taxForm.reason && (
            <div className="mt-2 text-sm text-red-600 bg-red-100 p-2 rounded">
              📝 사유: {taxForm.reason}
            </div>
          )}
        </div>

        <Button
          onClick={collectTax}
          disabled={selectedStudents.length === 0 || taxForm.amount <= 0}
          className="w-full bg-gradient-to-r from-red-400 to-orange-400 hover:from-red-500 hover:to-orange-500 border-2 border-red-300"
        >
          <Send className="w-4 h-4 mr-2" />
          선택된 학생들에게서 세금 징수하기 💸
        </Button>
      </CardContent>
    </Card>
  );
}