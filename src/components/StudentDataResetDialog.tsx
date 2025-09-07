import { useState } from 'react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { useClass } from './ClassContext';
import { toast } from 'sonner@2.0.3';
import { RotateCcw, AlertTriangle, Users, TrendingDown } from 'lucide-react';

export function StudentDataResetDialog() {
  const { students, updateStudent, addNotification } = useClass();
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // 학생 데이터 초기화 함수
  const resetAllStudentData = async () => {
    if (!confirm('정말로 모든 학생의 경험치, 메소, 다이아, 미션 기록을 초기화하시겠습니까?\n\n⚠️ 이 작업은 되돌릴 수 없습니다!')) {
      return;
    }

    setIsProcessing(true);

    try {
      let processedCount = 0;

      for (const student of students) {
        // 학생 데이터 초기화 (이름과 ID는 유지)
        const resetStudent = {
          ...student,
          level: 1,
          experience: 0,
          experienceToNext: 100,
          meso: 0,
          diamond: 0,
          missions: [], // 모든 미션 제거
          abilities: {
            intelligence: 0,
            diligence: 0,
            creativity: 0,
            character: 0,
            fitness: 0,
            communication: 0
          },
          personalData: {
            ...student.personalData,
            inventory: [],
            praiseCards: [],
            submissionHistory: [],
            achievements: [],
            missionHistory: [],
            titles: [],
            equippedTitleId: undefined,
            ownedCharacterItems: [],
            characterEquipment: {},
            ownedCoupons: [],
            savedAvatars: [],
            characterImage: undefined,
            currentAvatarId: undefined,
            wallet: {
              meso: 0,
              diamond: 0,
              experience: 0
            }
          }
        };

        updateStudent(student.id, resetStudent);
        processedCount++;

        // 진행률 표시를 위한 작은 지연
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      // 성공 알림
      addNotification({
        type: 'success',
        title: '데이터 초기화 완료!',
        message: `${processedCount}명의 학생 데이터가 초기화되었습니다. 🔄`
      });

      toast.success(`${processedCount}명의 학생 데이터가 초기화되었습니다!`);
      
      setIsOpen(false);
    } catch (error) {
      console.error('데이터 초기화 중 오류:', error);
      toast.error('데이터 초기화 중 오류가 발생했습니다.');
    } finally {
      setIsProcessing(false);
    }
  };

  // 현재 학생들의 통계 계산
  const totalExp = students.reduce((sum, student) => sum + student.experience, 0);
  const totalMeso = students.reduce((sum, student) => sum + student.meso, 0);
  const totalDiamond = students.reduce((sum, student) => sum + student.diamond, 0);
  const totalMissions = students.reduce((sum, student) => sum + student.missions.length, 0);
  const completedMissions = students.reduce((sum, student) => 
    sum + student.missions.filter(m => m.isCompleted).length, 0
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="destructive"
          className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 border-2 border-red-400"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          학생 데이터 초기화
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            학생 데이터 초기화
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* 경고 메시지 */}
          <Card className="bg-red-50 border-red-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-red-800 mb-2">⚠️ 주의사항</h4>
                  <ul className="text-sm text-red-700 space-y-1">
                    <li>• 모든 학생의 경험치, 메소, 다이아가 0으로 초기화됩니다</li>
                    <li>• 모든 미션 기록이 삭제됩니다</li>
                    <li>• 모든 칭호, 아이템, 업적이 제거됩니다</li>
                    <li>• 학생 이름과 목록은 유지됩니다</li>
                    <li>• <strong>이 작업은 되돌릴 수 없습니다!</strong></li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 현재 데이터 현황 */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <h4 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                <TrendingDown className="w-4 h-4" />
                초기화될 데이터 현황
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-700">
                    {students.length}
                  </div>
                  <div className="text-sm text-blue-600">대상 학생 수</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-700">
                    {totalExp.toLocaleString()}
                  </div>
                  <div className="text-sm text-purple-600">총 경험치</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-700">
                    {totalMeso.toLocaleString()}
                  </div>
                  <div className="text-sm text-yellow-600">총 메소</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-pink-700">
                    {totalDiamond.toLocaleString()}
                  </div>
                  <div className="text-sm text-pink-600">총 다이아</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-700">
                    {totalMissions}
                  </div>
                  <div className="text-sm text-green-600">전체 미션</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-700">
                    {completedMissions}
                  </div>
                  <div className="text-sm text-orange-600">완료 미션</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 학생 목록 미리보기 */}
          <Card className="bg-gray-50 border-gray-200">
            <CardContent className="p-4">
              <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" />
                초기화 대상 학생 ({students.length}명)
              </h4>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                {students.map(student => (
                  <Badge 
                    key={student.id} 
                    variant="outline"
                    className="text-xs bg-white"
                  >
                    {student.name} (Lv.{student.level})
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 확인 버튼 */}
          <div className="flex justify-end gap-3">
            <Button 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              disabled={isProcessing}
            >
              취소
            </Button>
            <Button 
              variant="destructive"
              onClick={resetAllStudentData}
              disabled={isProcessing}
              className="bg-red-600 hover:bg-red-700"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  초기화 중...
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  데이터 초기화 실행
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}