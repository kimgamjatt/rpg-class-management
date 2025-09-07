// 🚀 수정된 App.tsx - 안정적이고 깔끔한 버전
import { useState, useEffect } from "react";
import { ClassProvider } from "./components/ClassContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import AppRouter from "./components/AppRouter";
import { useAppRouter } from "./hooks/useAppRouter";
import { DataRecoveryDialog } from "./components/DataRecoveryDialog";
import { DevTools } from "./components/DevTools";
import { EmergencyDataClearButton } from "./components/EmergencyDataClearButton";

// 앱 내부 컴포넌트 - ClassProvider 내부에서 실행됨
function AppContent() {
  const {
    currentMode,
    authenticatedStudent,
    isDataLoading,
    loginFailed,
    isQRAccess,
    setCurrentMode,
    switchToTeacherMode,
    handleStudentLogout,
    switchToTeacherAvatarComposer,
    switchToStudentAvatarComposer,
    handleAutoStudentLogin
  } = useAppRouter();

  const [appError, setAppError] = useState<string | null>(null);
  const [showDataRecovery, setShowDataRecovery] = useState(false);
  const [showDevTools, setShowDevTools] = useState(false);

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

  // 데이터 손실 감지 및 복구 다이얼로그 표시
  useEffect(() => {
    const checkDataLoss = () => {
      const studentsData = localStorage.getItem('studentsData');
      const classInfo = localStorage.getItem('classInfo');
      
      if (!studentsData || !classInfo) {
        const hasBackups = Object.keys(localStorage).some(key => 
          key.startsWith('backup_') || key.startsWith('autobackup_')
        ) || sessionStorage.getItem('studentsData_backup');
        
        if (hasBackups) {
          setTimeout(() => {
            setShowDataRecovery(true);
          }, 1000);
        }
      }
    };

    const timer = setTimeout(checkDataLoss, 2000);
    return () => clearTimeout(timer);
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
    <>
      <AppRouter
        currentMode={currentMode}
        authenticatedStudent={authenticatedStudent}
        isDataLoading={isDataLoading}
        loginFailed={loginFailed}
        isQRAccess={isQRAccess}
        onModeChange={setCurrentMode}
        onStudentLogout={handleStudentLogout}
        onSwitchToTeacher={switchToTeacherMode}
        onSwitchToTeacherAvatarComposer={switchToTeacherAvatarComposer}
        onSwitchToStudentAvatarComposer={switchToStudentAvatarComposer}
        onAutoStudentLogin={handleAutoStudentLogin}
      />
      
      {/* 데이터 복구 다이얼로그 */}
      <DataRecoveryDialog
        isOpen={showDataRecovery}
        onClose={() => setShowDataRecovery(false)}
        onDataRecovered={() => {
          setShowDataRecovery(false);
        }}
      />
      
      {/* 개발 도구 (개발 환경에서만) */}
      <DevTools
        isVisible={showDevTools}
        onToggle={() => setShowDevTools(!showDevTools)}
      />
      
      {/* 긴급 삭제 버튼 (개발 환경에서만) */}
      <EmergencyDataClearButton />
    </>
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