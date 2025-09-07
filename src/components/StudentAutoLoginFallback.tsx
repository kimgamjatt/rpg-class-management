import { useState, useEffect } from "react";
import { AlertCircle, Home, RefreshCw, QrCode, User, School } from "lucide-react";
import { useClass } from "./ClassContext";

interface StudentAutoLoginFallbackProps {
  onSwitchToTeacher: () => void;
}

export function StudentAutoLoginFallback({ onSwitchToTeacher }: StudentAutoLoginFallbackProps) {
  const { students } = useClass();
  const [urlInfo, setUrlInfo] = useState<any>(null);
  const [availableStudents, setAvailableStudents] = useState<any[]>([]);
  const [isWaitingForData, setIsWaitingForData] = useState(true);
  const [autoRetryCount, setAutoRetryCount] = useState(0);

  useEffect(() => {
    // URL 정보 분석
    const path = window.location.pathname;
    const urlParams = new URLSearchParams(window.location.search);
    const searchedId = path.startsWith('/student/') 
      ? path.split('/student/')[1] 
      : urlParams.get('id');
    
    setUrlInfo({
      path,
      searchedId,
      params: Object.fromEntries(urlParams.entries()),
      isQRAccess: urlParams.get('token') || urlParams.get('pin') || urlParams.get('qr')
    });

    // 학생 데이터가 로드되었는지 확인
    if (students.length > 0) {
      console.log('📚 학생 데이터 확인됨, 대기 상태 해제');
      setIsWaitingForData(false);
      setAvailableStudents(students.slice(0, 5)); // 최대 5명만 표시
      
      // 한 번 더 자동 로그인 시도
      if (autoRetryCount < 2) {
        setTimeout(() => {
          console.log('🔄 폴백에서 추가 자동 로그인 시도');
          tryAutoLogin(searchedId);
          setAutoRetryCount(prev => prev + 1);
        }, 500);
      }
    } else {
      console.log('⏳ 학생 데이터 대기 중...');
      setIsWaitingForData(true);
    }
  }, [students, autoRetryCount]);

  const tryAutoLogin = (studentId: string) => {
    if (!studentId || students.length === 0) return;
    
    try {
      // URL 디코딩 시도
      let decodedStudentId = studentId;
      try {
        decodedStudentId = decodeURIComponent(studentId);
      } catch (e) {
        console.warn('⚠️ 폴백에서 URL 디코딩 실패, 원본 사용:', studentId);
      }

      console.log('🔍 폴백에서 학생 검색:', { 
        originalId: studentId, 
        decodedId: decodedStudentId,
        totalStudents: students.length 
      });

      const student = students.find((s: any) => {
        const matches = [
          s.id === studentId,
          s.id === decodedStudentId,
          s.id === encodeURIComponent(studentId),
          s.id === encodeURIComponent(decodedStudentId),
          encodeURIComponent(s.id) === studentId,
          encodeURIComponent(s.id) === decodedStudentId,
          s.number?.toString() === studentId,
          s.number?.toString() === decodedStudentId,
          s.name === studentId,
          s.name === decodedStudentId,
          // 추가: 공백 제거하여 비교
          s.id?.replace(/\s+/g, '') === studentId?.replace(/\s+/g, ''),
          s.name?.replace(/\s+/g, '') === studentId?.replace(/\s+/g, '')
        ];

        const isMatch = matches.some(Boolean);
        
        if (isMatch) {
          console.log('✅ 폴백에서 학생 매칭 성공:', { 
            studentData: { id: s.id, name: s.name, number: s.number },
            searchIds: [studentId, decodedStudentId],
            matchTypes: matches.map((m, i) => ({ type: i, matched: m })).filter(x => x.matched)
          });
        }
        
        return isMatch;
      });
      
      if (student) {
        console.log('✅ 폴백에서 학생 찾음, 페이지 이동:', student.name);
        const studentPath = `/student/${encodeURIComponent(student.id)}`;
        
        // history API 사용으로 변경 (새로고침 방지)
        window.history.pushState({}, '', studentPath);
        window.dispatchEvent(new PopStateEvent('popstate'));
        
        return true;
      } else {
        console.log('❌ 폴백에서 학생 찾기 실패:', {
          searchIds: [studentId, decodedStudentId],
          availableStudents: students.map(s => ({ id: s.id, name: s.name, number: s.number }))
        });
      }
    } catch (error) {
      console.error('❌ 폴백 자동 로그인 오류:', error);
    }
    return false;
  };

  const handleStudentSelect = (student: any) => {
    // 학생 선택 시 해당 학생 페이지로 이동
    const studentPath = `/student/${encodeURIComponent(student.id)}`;
    window.location.href = studentPath;
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
        {/* 아이콘 */}
        <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-100 rounded-full mb-6">
          {isWaitingForData ? (
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-600"></div>
          ) : (
            <AlertCircle className="w-10 h-10 text-orange-600" />
          )}
        </div>

        {/* 제목 */}
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          {isWaitingForData ? "학생 데이터 로딩 중..." : "학생 정보를 찾을 수 없습니다"}
        </h2>

        {/* 설명 */}
        <p className="text-gray-600 mb-6">
          {isWaitingForData 
            ? "학급 데이터를 불러오고 있습니다. 잠시만 기다려 주세요."
            : urlInfo?.isQRAccess 
              ? "QR 코드로 접근하셨지만 해당 학생 정보를 찾을 수 없습니다."
              : "URL에 포함된 학생 ID로 정보를 찾을 수 없습니다."
          }
        </p>

        {/* URL 정보 (개발 모드에서만) */}
        {import.meta.env?.DEV && urlInfo && !isWaitingForData && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <h4 className="font-semibold text-gray-700 mb-2">디버그 정보:</h4>
            <div className="text-xs text-gray-600 space-y-1">
              <p><strong>경로:</strong> {urlInfo.path}</p>
              <p><strong>검색한 ID:</strong> {urlInfo.searchedId || '없음'}</p>
              <p><strong>QR 접근:</strong> {urlInfo.isQRAccess ? '예' : '아니오'}</p>
              <p><strong>파라미터:</strong> {JSON.stringify(urlInfo.params)}</p>
              <p><strong>학생 수:</strong> {students.length}명</p>
              <p><strong>재시도 횟수:</strong> {autoRetryCount}</p>
            </div>
          </div>
        )}

        {/* 사용 가능한 학생 목록 */}
        {availableStudents.length > 0 && !isWaitingForData && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-3">
              또는 다른 학생을 선택하세요:
            </h3>
            <div className="space-y-2">
              {availableStudents.map((student) => (
                <button
                  key={student.id}
                  onClick={() => handleStudentSelect(student)}
                  className="w-full flex items-center gap-3 p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                >
                  <User className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-purple-800">{student.name}</span>
                  <span className="text-sm text-purple-600">레벨 {student.level || 1}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 액션 버튼들 */}
        {!isWaitingForData && (
          <div className="space-y-3">
            <button
              onClick={handleRefresh}
              className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              페이지 새로고침
            </button>

            <button
              onClick={onSwitchToTeacher}
              className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <School className="w-4 h-4" />
              교사 페이지로 이동
            </button>
          </div>
        )}

        {/* 도움말 */}
        {!isWaitingForData && (
          <div className="mt-6 text-sm text-gray-500">
            <p className="mb-2">QR 코드가 올바르지 않거나 만료되었을 수 있습니다.</p>
            <p>교사에게 새로운 QR 코드를 요청하세요.</p>
          </div>
        )}
      </div>
    </div>
  );
}