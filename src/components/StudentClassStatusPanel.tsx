import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { 
  Users, 
  TrendingUp
} from "lucide-react";

interface StudentClassStatusPanelProps {
  student: any;
}

export function StudentClassStatusPanel({ student }: StudentClassStatusPanelProps) {
  const { students } = useClass();

  // 방어 코드: students가 undefined일 수 있음
  const safeStudents = students || [];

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

  // 번호순으로 정렬
  const sortedByNumber = [...safeStudents].sort((a, b) => {
    const numberA = a?.number || 0;
    const numberB = b?.number || 0;
    return numberA - numberB;
  });

  // 학생의 선택된 칭호들 가져오기 (최대 2개)
  const getStudentSelectedTitles = (studentData: any) => {
    const selectedTitleIds = studentData?.personalData?.selectedTitles || [];
    const allTitles = studentData?.personalData?.titles || [];
    
    if (selectedTitleIds.length === 0) {
      // 선택된 칭호가 없으면 기존 방식대로 첫 번째 칭호 사용 (호환성)
      return allTitles.length > 0 ? [allTitles[0]] : [];
    }
    
    // 선택된 칭호 ID를 기반으로 실제 칭호 데이터 반환
    return selectedTitleIds
      .map(titleId => allTitles.find(t => t.titleId === titleId))
      .filter(Boolean)
      .slice(0, 2); // 최대 2개 보장
  };



  return (
    <div className="space-y-6">

      {/* 우리 반 친구들 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Users className="w-5 h-5" />
            🏫 우리 반 친구들 (번호순)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {safeStudents.length > 0 ? (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-4">
              {sortedByNumber.map((friend) => {
                const selectedTitles = getStudentSelectedTitles(friend);
                
                return (
                  <div 
                    key={friend?.id || Math.random()} 
                    className={`bg-gradient-to-r p-2 md:p-4 rounded-lg border mobile-compact ${
                      friend?.id === student?.id 
                        ? 'from-yellow-50 to-orange-50 border-yellow-300 border-2' 
                        : 'from-blue-50 to-purple-50 border-blue-200'
                    }`}
                  >
                    <div className="flex flex-col items-center text-center">
                      {/* 캐릭터 이미지 */}
                      <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center overflow-hidden border-2 border-blue-200 mb-1 md:mb-2">
                        {friend?.avatarUrl ? (
                          <img 
                            src={friend.avatarUrl} 
                            alt={`${friend?.name || '학생'} 캐릭터`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-white font-bold text-sm md:text-lg">
                            {(friend?.name || '?').charAt(0)}
                          </span>
                        )}
                      </div>

                      {/* 이름과 번호 */}
                      <div className="flex flex-col items-center gap-1 mb-1">
                        <span className={`font-semibold text-xs md:text-sm ${
                          friend?.id === student?.id ? 'text-orange-800' : 'text-purple-900'
                        }`}>
                          {(friend?.name || '학생').length > 4 ? 
                            (friend?.name || '학생').substring(0, 3) + '...' : 
                            (friend?.name || '학생')
                          }
                        </span>
                        <div className="flex gap-1">
                          <Badge className="bg-blue-200 text-blue-800 text-xs">
                            {friend?.number || 0}번
                          </Badge>
                          {friend?.id === student?.id && (
                            <Badge className="bg-orange-200 text-orange-800 text-xs">나</Badge>
                          )}
                        </div>
                      </div>

                      {/* 레벨 정보 */}
                      <div className="mb-1 md:mb-2">
                        <span className={`font-bold text-xs md:text-sm ${
                          friend?.id === student?.id ? 'text-orange-600' : 'text-purple-600'
                        }`}>
                          Lv.{friend?.level || 1}
                        </span>
                      </div>

                      {/* 직업 표시 */}
                      <div className="mb-1">
                        <Badge className="bg-purple-100 text-purple-700 text-xs">
                          🏅 초보자
                        </Badge>
                      </div>

                      {/* 칭호 표시 (최대 2개) */}
                      <div className="space-y-1">
                        {selectedTitles.length > 0 ? (
                          selectedTitles.map((title, index) => (
                            <Badge 
                              key={index} 
                              className="bg-yellow-100 text-yellow-800 text-xs block"
                            >
                              {title.emoji || '🏆'} {(title.name || '칭호').length > 4 ? 
                                (title.name || '칭호').substring(0, 4) + '...' : 
                                (title.name || '칭호')
                              }
                            </Badge>
                          ))
                        ) : (
                          <Badge className="bg-gray-100 text-gray-600 text-xs">
                            칭호 없음
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">등록된 학생이 없습니다</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 성장 동기부여 */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <TrendingUp className="w-5 h-5" />
            함께 성장해요! 🌱
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <p className="text-green-700 mb-4">
              우리 반은 모두 함께 성장하는 공간입니다. 
              친구들과 협력하며 더 높은 목표를 향해 나아가세요!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg">
                <div className="text-2xl mb-2">🤝</div>
                <div className="font-semibold text-green-800">협력</div>
                <div className="text-sm text-green-600">친구와 함께 미션 수행</div>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <div className="text-2xl mb-2">💪</div>
                <div className="font-semibold text-green-800">도전</div>
                <div className="text-sm text-green-600">새로운 미션에 도전</div>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <div className="text-2xl mb-2">🎉</div>
                <div className="font-semibold text-green-800">성취</div>
                <div className="text-sm text-green-600">목표 달성의 기쁨</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}