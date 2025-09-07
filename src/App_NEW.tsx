import { useState, useEffect } from "react";
import { ClassProvider } from "./components/ClassContextFixed_NEW";
import { ErrorBoundary } from "./components/ErrorBoundary";
import AppRouter from "./components/AppRouter";
import { useAppRouter } from "./hooks/useAppRouter";

// 앱 내부 컴포넌트 - ClassProvider 내부에서 실행됨
function AppContent() {
  const {
    currentMode,
    authenticatedStudent,
    isDataLoading,
    isQRAccess,
    setCurrentMode,
    switchToTeacherMode,
    handleStudentLogout,
    switchToTeacherAvatarComposer,
    switchToStudentAvatarComposer,
    handleAutoStudentLogin
  } = useAppRouter();

  const [appError, setAppError] = useState<string | null>(null);

  // 클립보드 모니터 초기화 (개발 모드에서만)
  useEffect(() => {
    if (import.meta.env?.DEV) {
      import('./utils/clipboardMonitor').then(({ clipboardMonitor }) => {
        clipboardMonitor.init();
      }).catch(error => {
        console.warn('Failed to initialize clipboard monitor:', error);
      });
    }
  }, []);

  // 앱 로딩 완료 표시 (Service Worker 폴백용)
  useEffect(() => {
    const timer = setTimeout(() => {
      document.body.setAttribute('data-app-loaded', 'true');
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // 앱 레벨 에러 처리
  if (appError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full text-center">
          <div className="text-6xl mb-4">😵</div>
          <h2 className="text-xl font-bold text-red-600 mb-2">앱 로딩 중 오류 발생</h2>
          <p className="text-gray-600 mb-4">{appError}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
          >
            페이지 새로고침
          </button>
        </div>
      </div>
    );
  }

  return (
    <AppRouter
      currentMode={currentMode}
      authenticatedStudent={authenticatedStudent}
      isDataLoading={isDataLoading}
      isQRAccess={isQRAccess}
      onModeChange={setCurrentMode}
      onStudentLogout={handleStudentLogout}
      onSwitchToTeacher={switchToTeacherMode}
      onSwitchToTeacherAvatarComposer={switchToTeacherAvatarComposer}
      onSwitchToStudentAvatarComposer={switchToStudentAvatarComposer}
      onAutoStudentLogin={handleAutoStudentLogin}
    />
  );
}

export default function App() {
  const [appError, setAppError] = useState<string | null>(null);

  // 앱 레벨 에러 처리
  if (appError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full text-center">
          <div className="text-6xl mb-4">😵</div>
          <h2 className="text-xl font-bold text-red-600 mb-2">앱 로딩 중 오류 발생</h2>
          <p className="text-gray-600 mb-4">{appError}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
          >
            페이지 새로고침
          </button>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary onError={(error, errorInfo) => {
      console.error('App level error:', error, errorInfo);
      setAppError(`앱 레벨 오류: ${error.message}`);
    }}>
      <ClassProvider>
        <AppContent />
      </ClassProvider>
    </ErrorBoundary>
  );
}