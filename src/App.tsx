// 🚀 메모리 최적화된 App.tsx - 성능 개선 버전
import { useState, useEffect, lazy, Suspense, memo } from "react";
import { ClassProvider } from "./components/ClassContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import AppRouter from "./components/AppRouter";
import { useAppRouter } from "./hooks/useAppRouter";
import { LoadingIndicator } from "./components/LoadingIndicator";
import { QuickLevelUpTester } from "./components/QuickLevelUpTester";

// 🔥 조건부 로딩을 위한 Lazy Components
const DataRecoveryDialog = lazy(() => import("./components/DataRecoveryDialog").then(module => ({ default: module.DataRecoveryDialog })));
const DevTools = lazy(() => import("./components/DevTools").then(module => ({ default: module.DevTools })));
const EmergencyDataClearButton = lazy(() => import("./components/EmergencyDataClearButton").then(module => ({ default: module.EmergencyDataClearButton })));
const MemoryOptimizer = lazy(() => import("./components/MemoryOptimizer").then(module => ({ default: module.MemoryOptimizer })));
const LevelUpFixTool = lazy(() => import("./components/LevelUpFixTool").then(module => ({ default: module.LevelUpFixTool })));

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
  const [showMemoryOptimizer, setShowMemoryOptimizer] = useState(false);
  const [showLevelUpFixTool, setShowLevelUpFixTool] = useState(false);
  const [memoryWarning, setMemoryWarning] = useState(false);

  // 메모리 모니터링 및 최적화
  useEffect(() => {
    let memoryCheckInterval: NodeJS.Timeout;
    
    if (typeof window !== 'undefined') {
      // 메모리 사용량 체크
      const checkMemoryUsage = () => {
        try {
          // @ts-ignore - performance.memory는 Chrome에서만 사용 가능
          if (performance.memory) {
            // @ts-ignore
            const memoryInfo = performance.memory;
            const usagePercentage = (memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit) * 100;
            
            if (usagePercentage > 75) {
              setMemoryWarning(true);
              console.warn(`🚨 메모리 사용량 경고: ${usagePercentage.toFixed(1)}%`);
            } else {
              setMemoryWarning(false);
            }
          }
        } catch (error) {
          console.warn('메모리 체크 실패:', error);
        }
      };
      
      // 5초마다 메모리 체크
      memoryCheckInterval = setInterval(checkMemoryUsage, 5000);
      
      // 초기 체크
      setTimeout(checkMemoryUsage, 1000);
    }
    
    return () => {
      if (memoryCheckInterval) {
        clearInterval(memoryCheckInterval);
      }
    };
  }, []);

  // 개발 환경에서만 클립보드 모니터 초기화
  useEffect(() => {
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      const timer = setTimeout(async () => {
        try {
          const module = await import('./utils/clipboardMonitor');
          if (module.clipboardMonitor) {
            module.clipboardMonitor.init();
          }
        } catch (error) {
          console.warn('클립보드 모니터 초기화 실패:', error);
        }
      }, 3000); // 지연 시간 증가
      return () => clearTimeout(timer);
    }
  }, []);

  // 데이터 손실 감지 및 복구 다이얼로그 표시
  useEffect(() => {
    const checkDataLoss = () => {
      try {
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
      } catch (error) {
        console.warn('데이터 손실 체크 실패:', error);
      }
    };

    const timer = setTimeout(checkDataLoss, 2000);
    return () => clearTimeout(timer);
  }, []);

  // 앱 로딩 완료 표시
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        document.body.setAttribute('data-app-loaded', 'true');
      } catch (error) {
        console.warn('앱 로딩 표시 실패:', error);
      }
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
      
      {/* 메모리 경고 메시지 */}
      {memoryWarning && (
        <div className="fixed top-4 right-4 z-50 bg-red-50 border border-red-200 rounded-lg p-3 shadow-lg max-w-sm">
          <div className="flex items-center gap-2 text-red-800">
            <span className="text-lg">🚨</span>
            <div>
              <div className="font-medium">메모리 사용량 경고</div>
              <div className="text-sm">메모리 최적화를 권장합니다.</div>
            </div>
            <button
              onClick={() => setShowMemoryOptimizer(true)}
              className="bg-red-600 text-white px-2 py-1 rounded text-xs hover:bg-red-700"
            >
              최적화
            </button>
          </div>
        </div>
      )}
      
      {/* 데이터 복구 다이얼로그 */}
      {showDataRecovery && (
        <Suspense fallback={<LoadingIndicator />}>
          <DataRecoveryDialog
            isOpen={showDataRecovery}
            onClose={() => setShowDataRecovery(false)}
            onDataRecovered={() => {
              setShowDataRecovery(false);
            }}
          />
        </Suspense>
      )}
      
      {/* 메모리 최적화 도구 */}
      {showMemoryOptimizer && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[80vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-lg font-semibold">메모리 최적화 도구</h2>
              <button
                onClick={() => setShowMemoryOptimizer(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="p-4">
              <Suspense fallback={<LoadingIndicator />}>
                <MemoryOptimizer />
              </Suspense>
            </div>
          </div>
        </div>
      )}
      
      {/* 개발 도구 (개발 환경에서만) */}
      {process.env.NODE_ENV === 'development' && showDevTools && (
        <Suspense fallback={<LoadingIndicator />}>
          <DevTools
            isVisible={showDevTools}
            onToggle={() => setShowDevTools(!showDevTools)}
          />
        </Suspense>
      )}
      
      {/* 레벨업 수정 도구 - 항상 사용 가능 */}
      {showLevelUpFixTool && (
        <Suspense fallback={<LoadingIndicator />}>
          <LevelUpFixTool
            isVisible={showLevelUpFixTool}
            onClose={() => setShowLevelUpFixTool(false)}
          />
        </Suspense>
      )}
      
      {/* 긴급 삭제 버튼 (개발 환경에서만) */}
      {process.env.NODE_ENV === 'development' && (
        <Suspense fallback={null}>
          <EmergencyDataClearButton />
        </Suspense>
      )}
      
      {/* 레벨업 테스터 - 즉시 테스트용 */}
      <QuickLevelUpTester />
      
      {/* 관리자 도구 토글 버튼 - 항상 표시 */}
      <div className="fixed bottom-4 left-4 z-40 flex flex-col gap-2">
        <button
          onClick={() => setShowLevelUpFixTool(!showLevelUpFixTool)}
          className="bg-yellow-600 text-white p-2 rounded-full shadow-lg hover:bg-yellow-700"
          title="💎 레벨업 다이아 수정 (관리자 전용)"
        >
          💎
        </button>
        <button
          onClick={() => setShowMemoryOptimizer(!showMemoryOptimizer)}
          className="bg-blue-600 text-white p-2 rounded-full shadow-lg hover:bg-blue-700"
          title="🧠 메모리 최적화"
        >
          🧠
        </button>
        {process.env.NODE_ENV === 'development' && (
          <button
            onClick={() => setShowDevTools(!showDevTools)}
            className="bg-purple-600 text-white p-2 rounded-full shadow-lg hover:bg-purple-700"
            title="🔧 개발 도구"
          >
            🔧
          </button>
        )}
      </div>
    </>
  );
}

export default function App() {
  const [globalError, setGlobalError] = useState<string | null>(null);

  // 전역 에러 처리
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      console.error('전역 에러:', event.error);
      setGlobalError(`전역 에러: ${event.error?.message || '알 수 없는 오류'}`);
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('처리되지 않은 Promise 거부:', event.reason);
      setGlobalError(`Promise 거부: ${event.reason?.message || '알 수 없는 오류'}`);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  // 전역 에러 발생시 표시
  if (globalError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🚨</div>
          <h2 className="text-xl font-bold text-red-600 mb-2">시스템 오류 발생</h2>
          <p className="text-gray-600 mb-4">{globalError}</p>
          <div className="space-y-2">
            <button
              onClick={() => setGlobalError(null)}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              계속하기
            </button>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
            >
              페이지 새로고침
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary 
      onError={(error, errorInfo) => {
        console.error('App ErrorBoundary 에러:', error, errorInfo);
        setGlobalError(`컴포넌트 에러: ${error.message}`);
      }}
    >
      <ClassProvider>
        <AppContent />
      </ClassProvider>
    </ErrorBoundary>
  );
}