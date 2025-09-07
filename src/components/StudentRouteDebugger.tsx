import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { getStudentIdFromUrl, isQRAccess, getAccessType } from './RouteHandler';

interface StudentRouteDebuggerProps {
  currentMode: string;
  authenticatedStudent?: any;
}

export function StudentRouteDebugger({ currentMode, authenticatedStudent }: StudentRouteDebuggerProps) {
  const [debugInfo, setDebugInfo] = useState<any>({});
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateDebugInfo = () => {
      const info = {
        url: {
          href: window.location.href,
          pathname: window.location.pathname,
          search: window.location.search,
          hash: window.location.hash
        },
        route: {
          studentId: getStudentIdFromUrl(),
          isQRAccess: isQRAccess(),
          accessType: getAccessType()
        },
        app: {
          currentMode,
          hasAuthenticatedStudent: !!authenticatedStudent,
          authenticatedStudentId: authenticatedStudent?.id,
          authenticatedStudentName: authenticatedStudent?.name
        },
        browser: {
          userAgent: navigator.userAgent.substring(0, 100) + '...',
          isMobile: /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
          screenSize: `${window.screen.width}x${window.screen.height}`,
          viewportSize: `${window.innerWidth}x${window.innerHeight}`
        },
        timestamps: {
          pageLoad: performance.now(),
          currentTime: new Date().toISOString()
        }
      };
      
      setDebugInfo(info);
    };

    updateDebugInfo();
    
    // URL 변경 감지
    const handleURLChange = () => {
      console.log('🔄 URL 변경 감지됨');
      updateDebugInfo();
    };
    
    window.addEventListener('popstate', handleURLChange);
    
    const originalPushState = window.history.pushState;
    window.history.pushState = function(...args) {
      originalPushState.apply(window.history, args);
      setTimeout(handleURLChange, 0);
    };
    
    return () => {
      window.removeEventListener('popstate', handleURLChange);
      window.history.pushState = originalPushState;
    };
  }, [currentMode, authenticatedStudent]);

  // 개발 모드에서만 표시
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Button
        onClick={() => setIsVisible(!isVisible)}
        variant="outline"
        size="sm"
        className="mb-2 bg-yellow-100 border-yellow-300 text-yellow-800 hover:bg-yellow-200"
      >
        {isVisible ? '🔍 숨기기' : '🔍 라우트 디버그'}
      </Button>
      
      {isVisible && (
        <Card className="w-96 max-h-96 overflow-y-auto bg-white/95 backdrop-blur shadow-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center justify-between">
              🚀 라우트 디버거
              <div className="flex gap-1">
                <Badge variant={currentMode === 'student-app' ? 'default' : 'secondary'}>
                  {currentMode}
                </Badge>
                {debugInfo.route?.isQRAccess && (
                  <Badge variant="destructive">QR</Badge>
                )}
                {debugInfo.browser?.isMobile && (
                  <Badge variant="outline">📱</Badge>
                )}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {/* URL 정보 */}
            <div>
              <h4 className="font-semibold text-purple-700 mb-1">📍 URL 정보</h4>
              <div className="bg-gray-50 p-2 rounded space-y-1">
                <div><strong>경로:</strong> {debugInfo.url?.pathname}</div>
                <div><strong>쿼리:</strong> {debugInfo.url?.search || '없음'}</div>
                <div><strong>해시:</strong> {debugInfo.url?.hash || '없음'}</div>
              </div>
            </div>

            {/* 라우트 분석 */}
            <div>
              <h4 className="font-semibold text-blue-700 mb-1">🎯 라우트 분석</h4>
              <div className="bg-gray-50 p-2 rounded space-y-1">
                <div><strong>학생 ID:</strong> {debugInfo.route?.studentId || '없음'}</div>
                <div><strong>QR 접근:</strong> {debugInfo.route?.isQRAccess ? '✅' : '❌'}</div>
                <div><strong>접근 방식:</strong> {debugInfo.route?.accessType}</div>
              </div>
            </div>

            {/* 앱 상태 */}
            <div>
              <h4 className="font-semibold text-green-700 mb-1">🎮 앱 상태</h4>
              <div className="bg-gray-50 p-2 rounded space-y-1">
                <div><strong>현재 모드:</strong> {debugInfo.app?.currentMode}</div>
                <div><strong>인증 상태:</strong> {debugInfo.app?.hasAuthenticatedStudent ? '✅' : '❌'}</div>
                {debugInfo.app?.hasAuthenticatedStudent && (
                  <div><strong>인증 학생:</strong> {debugInfo.app?.authenticatedStudentName}</div>
                )}
              </div>
            </div>

            {/* 브라우저 정보 */}
            <div>
              <h4 className="font-semibold text-orange-700 mb-1">📱 브라우저</h4>
              <div className="bg-gray-50 p-2 rounded space-y-1">
                <div><strong>모바일:</strong> {debugInfo.browser?.isMobile ? '✅' : '❌'}</div>
                <div><strong>화면:</strong> {debugInfo.browser?.screenSize}</div>
                <div><strong>뷰포트:</strong> {debugInfo.browser?.viewportSize}</div>
              </div>
            </div>

            {/* 액션 버튼들 */}
            <div className="pt-2 border-t">
              <div className="flex gap-2 flex-wrap">
                <Button
                  onClick={() => navigator.clipboard?.writeText(JSON.stringify(debugInfo, null, 2))}
                  size="sm"
                  variant="outline"
                  className="text-xs"
                >
                  📋 복사
                </Button>
                <Button
                  onClick={() => console.log('🔍 라우트 디버그 정보:', debugInfo)}
                  size="sm"
                  variant="outline"
                  className="text-xs"
                >
                  📝 콘솔
                </Button>
                <Button
                  onClick={() => window.location.reload()}
                  size="sm"
                  variant="outline"
                  className="text-xs"
                >
                  🔄 새로고침
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}