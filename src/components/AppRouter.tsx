import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { ErrorBoundary } from "./ErrorBoundary";
import { StudentAutoLoginFallback } from "./StudentAutoLoginFallback";

// Lazy load heavy components for better performance
const TeacherMode = lazy(() => import("./modes/TeacherMode"));
const StudentAppMode = lazy(() => import("./modes/StudentAppMode"));
const TeacherAvatarComposerMode = lazy(() => import("./modes/TeacherAvatarComposerMode"));
const StudentAvatarComposerMode = lazy(() => import("./modes/StudentAvatarComposerMode"));

// Lightweight loading component
const AppLoadingFallback = () => (
  <div className="min-h-screen bg-white flex items-center justify-center">
    <div className="text-center space-y-4">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      <p className="text-muted-foreground">앱 로딩 중...</p>
    </div>
  </div>
);

// QR access loading component
const QRLoadingFallback = () => (
  <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
    <div className="text-center space-y-4">
      <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-lg mb-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
      <h2 className="text-xl font-semibold text-purple-900 mb-2">QR 코드 인식 중...</h2>
      <p className="text-purple-600">학생 데이터를 불러오고 있습니다</p>
    </div>
  </div>
);

// 학생 로그인 실패 시 표시할 컴포넌트
const StudentLoginFailedFallback = ({ onSwitchToTeacher }: { onSwitchToTeacher: () => void }) => {
  const [debugInfo, setDebugInfo] = useState<any>(null);

  useEffect(() => {
    const collectDebugInfo = () => {
      const path = window.location.pathname;
      const params = new URLSearchParams(window.location.search);
      const studentsData = localStorage.getItem('studentsData');
      let studentCount = 0;
      let studentList: any[] = [];

      try {
        if (studentsData) {
          const students = JSON.parse(studentsData);
          studentCount = Array.isArray(students) ? students.length : 0;
          studentList = Array.isArray(students) ? students.map(s => ({ id: s.id, name: s.name, number: s.number })) : [];
        }
      } catch (e) {
        console.error('Debug info 수집 실패:', e);
      }

      let studentId = null;
      if (path.startsWith('/student/')) {
        studentId = path.split('/student/')[1];
      } else {
        studentId = params.get('id');
      }

      setDebugInfo({
        path,
        params: Object.fromEntries(params.entries()),
        studentId,
        studentCount,
        studentList,
        hasStudentsData: !!studentsData,
        timestamp: new Date().toLocaleString()
      });
    };

    collectDebugInfo();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl w-full">
        <div className="text-center mb-6">
          <div className="text-6xl mb-4">😅</div>
          <h2 className="text-xl font-bold text-red-600 mb-2">학생 정보를 찾을 수 없습니다</h2>
          <p className="text-gray-600 mb-4">QR 코드가 올바르지 않거나 학생 데이터가 없습니다.</p>
        </div>

        {/* 디버그 정보 (개발 모드에서만) */}
        {import.meta.env?.DEV && debugInfo && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">🔍 디버그 정보</h3>
            <div className="text-xs font-mono space-y-1">
              <div><strong>경로:</strong> {debugInfo.path}</div>
              <div><strong>파라미터:</strong> {JSON.stringify(debugInfo.params)}</div>
              <div><strong>추출된 학생 ID:</strong> {debugInfo.studentId || '없음'}</div>
              <div><strong>저장된 학생 수:</strong> {debugInfo.studentCount}명</div>
              <div><strong>학생 데이터 존재:</strong> {debugInfo.hasStudentsData ? '✅' : '❌'}</div>
              {debugInfo.studentList.length > 0 && (
                <details className="mt-2">
                  <summary className="cursor-pointer">등록된 학생 목록 ({debugInfo.studentList.length}명)</summary>
                  <div className="mt-2 space-y-1">
                    {debugInfo.studentList.map((student: any, index: number) => (
                      <div key={index} className="ml-2">
                        • {student.name} (ID: {student.id}, 번호: {student.number})
                      </div>
                    ))}
                  </div>
                </details>
              )}
              <div className="text-xs text-gray-500 mt-2">수집 시각: {debugInfo.timestamp}</div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onSwitchToTeacher}
            className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            교사 모드로 돌아가기
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            페이지 새로고침
          </button>
        </div>

        {/* 해결 방법 안내 */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-blue-800 mb-2">💡 문제 해결 방법</h4>
          <div className="text-sm text-blue-700 space-y-1">
            <div>1. 교사 모드에서 학생을 등록했는지 확인하세요</div>
            <div>2. QR 코드를 다시 생성해보세요</div>
            <div>3. 브라우저의 개발자 도구를 열어 콘솔 에러를 확인하세요</div>
            <div>4. 페이지를 새로고침해보세요</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface AppRouterProps {
  currentMode: 'teacher' | 'student-app' | 'teacher-avatar-composer' | 'student-avatar-composer';
  authenticatedStudent: any;
  isDataLoading: boolean;
  loginFailed: boolean;
  isQRAccess: boolean;
  onModeChange: (mode: 'teacher' | 'student-app' | 'teacher-avatar-composer' | 'student-avatar-composer') => void;
  onStudentLogout: () => void;
  onSwitchToTeacher: () => void;
  onSwitchToTeacherAvatarComposer: () => void;
  onSwitchToStudentAvatarComposer: () => void;
  onAutoStudentLogin: () => boolean;
}

export function AppRouter({
  currentMode,
  authenticatedStudent,
  isDataLoading,
  loginFailed,
  isQRAccess,
  onModeChange,
  onStudentLogout,
  onSwitchToTeacher,
  onSwitchToTeacherAvatarComposer,
  onSwitchToStudentAvatarComposer,
  onAutoStudentLogin
}: AppRouterProps) {

  // 로딩 상태 처리
  if (isDataLoading) {
    return isQRAccess ? <QRLoadingFallback /> : <AppLoadingFallback />;
  }

  // 각 모드별 컴포넌트 렌더링
  const renderMode = () => {
    switch (currentMode) {
      case 'teacher':
        return (
          <Suspense fallback={<AppLoadingFallback />}>
            <TeacherMode 
              onSwitchToTeacherAvatarComposer={onSwitchToTeacherAvatarComposer}
              authenticatedStudent={authenticatedStudent}
            />
          </Suspense>
        );

      case 'student-app':
        // 로그인 실패 시
        if (loginFailed) {
          return <StudentLoginFailedFallback onSwitchToTeacher={onSwitchToTeacher} />;
        }
        
        // 학생 데이터가 없으면 폴백 화면 표시
        if (!authenticatedStudent) {
          return (
            <StudentAutoLoginFallback 
              onSwitchToTeacher={onSwitchToTeacher}
            />
          );
        }

        return (
          <Suspense fallback={<AppLoadingFallback />}>
            <StudentAppMode 
              student={authenticatedStudent}
              onLogout={onStudentLogout}
              onSwitchToTeacher={onSwitchToTeacher}
              onSwitchToAvatarComposer={onSwitchToStudentAvatarComposer}
            />
          </Suspense>
        );

      case 'teacher-avatar-composer':
        return (
          <Suspense fallback={<AppLoadingFallback />}>
            <TeacherAvatarComposerMode />
          </Suspense>
        );

      case 'student-avatar-composer':
        // 로그인 실패 시
        if (loginFailed) {
          return <StudentLoginFailedFallback onSwitchToTeacher={onSwitchToTeacher} />;
        }
        
        // 학생 데이터가 없으면 폴백 화면 표시
        if (!authenticatedStudent) {
          return (
            <StudentAutoLoginFallback 
              onSwitchToTeacher={onSwitchToTeacher}
            />
          );
        }

        return (
          <Suspense fallback={<AppLoadingFallback />}>
            <StudentAvatarComposerMode 
              student={authenticatedStudent}
              onBack={() => onModeChange('student-app')}
            />
          </Suspense>
        );

      default:
        // Fallback to teacher mode
        return (
          <Suspense fallback={<AppLoadingFallback />}>
            <TeacherMode 
              onSwitchToTeacherAvatarComposer={onSwitchToTeacherAvatarComposer}
              authenticatedStudent={authenticatedStudent}
            />
          </Suspense>
        );
    }
  };

  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        console.error(`Mode "${currentMode}" render error:`, error, errorInfo);
      }}
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full text-center">
            <div className="text-6xl mb-4">😵</div>
            <h2 className="text-xl font-bold text-red-600 mb-2">모드 렌더링 오류</h2>
            <p className="text-gray-600 mb-4">현재 모드: {currentMode}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
            >
              페이지 새로고침
            </button>
          </div>
        </div>
      }
    >
      <div className="min-h-screen w-full">
        {renderMode()}
      </div>
    </ErrorBoundary>
  );
}

export default AppRouter;