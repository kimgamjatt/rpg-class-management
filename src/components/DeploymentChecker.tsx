import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react';

interface CheckItem {
  id: string;
  label: string;
  status: 'pass' | 'fail' | 'warning' | 'info';
  details?: string;
  suggestion?: string;
}

export function DeploymentChecker() {
  const [checks, setChecks] = useState<CheckItem[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 개발 모드에서만 실행
    if (import.meta.env?.MODE !== 'development' && !import.meta.env?.DEV) return;

    const performChecks = () => {
      const checkResults: CheckItem[] = [];

      // 1. 환경 변수 체크
      const mode = import.meta.env?.MODE || 'unknown';
      const isDev = import.meta.env?.DEV || false;
      const isProd = import.meta.env?.PROD || false;
      
      checkResults.push({
        id: 'env-mode',
        label: '환경 모드',
        status: mode ? 'pass' : 'warning',
        details: mode ? `모드: ${mode} (개발: ${isDev}, 프로덕션: ${isProd})` : '모드 정보 없음',
        suggestion: mode ? undefined : 'Vite 환경 변수가 올바르게 설정되지 않았습니다'
      });

      // 2. 로컬 스토리지 체크
      try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        checkResults.push({
          id: 'localStorage',
          label: '로컬 스토리지',
          status: 'pass',
          details: '정상 작동'
        });
      } catch (error) {
        checkResults.push({
          id: 'localStorage',
          label: '로컬 스토리지',
          status: 'fail',
          details: '접근 불가',
          suggestion: '개인정보 보호 모드를 해제하거나 시크릿 모드를 종료해주세요'
        });
      }

      // 3. Service Worker 체크
      if ('serviceWorker' in navigator) {
        checkResults.push({
          id: 'serviceWorker',
          label: 'Service Worker',
          status: 'pass',
          details: '지원됨'
        });
      } else {
        checkResults.push({
          id: 'serviceWorker',
          label: 'Service Worker',
          status: 'warning',
          details: '지원되지 않음',
          suggestion: '최신 브라우저를 사용해주세요'
        });
      }

      // 4. 클립보드 API 체크
      if (navigator.clipboard) {
        checkResults.push({
          id: 'clipboard',
          label: 'Clipboard API',
          status: 'pass',
          details: '지원됨'
        });
      } else {
        checkResults.push({
          id: 'clipboard',
          label: 'Clipboard API',
          status: 'warning',
          details: '지원되지 않음',
          suggestion: 'HTTPS에서 사용하거나 최신 브라우저를 사용해주세요'
        });
      }

      // 5. 필수 DOM 요소 체크
      const requiredElements = ['root'];
      requiredElements.forEach(elementId => {
        const element = document.getElementById(elementId);
        checkResults.push({
          id: `dom-${elementId}`,
          label: `DOM 요소 #${elementId}`,
          status: element ? 'pass' : 'fail',
          details: element ? '존재함' : '존재하지 않음',
          suggestion: element ? undefined : `#${elementId} 요소가 HTML에 있는지 확인해주세요`
        });
      });

      // 6. 폰트 로딩 체크
      if (document.fonts) {
        document.fonts.ready.then(() => {
          const notoSansKR = document.fonts.check('16px "Noto Sans KR"');
          checkResults.push({
            id: 'font-noto-sans-kr',
            label: 'Noto Sans KR 폰트',
            status: notoSansKR ? 'pass' : 'warning',
            details: notoSansKR ? '로드됨' : '로드 실패',
            suggestion: notoSansKR ? undefined : '폰트 로딩을 확인해주세요'
          });
          setChecks([...checkResults]);
        });
      }

      // 7. 메모리 사용량 체크 (지원되는 경우)
      if ('memory' in performance) {
        try {
          const memory = (performance as any).memory;
          const usedMB = Math.round(memory.usedJSHeapSize / 1024 / 1024);
          const limitMB = Math.round(memory.jsHeapSizeLimit / 1024 / 1024);
          const usage = (usedMB / limitMB) * 100;
          
          checkResults.push({
            id: 'memory',
            label: '메모리 사용량',
            status: usage > 90 ? 'fail' : usage > 80 ? 'warning' : 'pass',
            details: `${usedMB}MB / ${limitMB}MB (${usage.toFixed(1)}%)`,
            suggestion: usage > 80 ? '메모리 사용량이 높습니다. 브라우저 탭을 정리해주세요.' : undefined
          });
        } catch (error) {
          checkResults.push({
            id: 'memory',
            label: '메모리 사용량',
            status: 'info',
            details: '메모리 정보 접근 실패',
            suggestion: '브라우저에서 메모리 API 접근이 차단되었습니다'
          });
        }
      }

      // 8. 접근성 체크
      const altTexts = document.querySelectorAll('img:not([alt])');
      checkResults.push({
        id: 'accessibility-alt',
        label: 'alt 텍스트 누락',
        status: altTexts.length === 0 ? 'pass' : 'warning',
        details: altTexts.length === 0 ? '모든 이미지에 alt 텍스트 있음' : `${altTexts.length}개 이미지에 alt 텍스트 누락`,
        suggestion: altTexts.length > 0 ? 'alt 텍스트를 추가해주세요' : undefined
      });

      // 9. 콘솔 에러 체크
      const originalError = console.error;
      let errorCount = 0;
      console.error = (...args) => {
        errorCount++;
        originalError(...args);
      };

      setTimeout(() => {
        checkResults.push({
          id: 'console-errors',
          label: '콘솔 에러',
          status: errorCount === 0 ? 'pass' : errorCount < 5 ? 'warning' : 'fail',
          details: errorCount === 0 ? '에러 없음' : `${errorCount}개 에러`,
          suggestion: errorCount > 0 ? '콘솔 에러를 확인하고 수정해주세요' : undefined
        });
        console.error = originalError;
        setChecks([...checkResults]);
      }, 3000);

      return checkResults;
    };

    const initialChecks = performChecks();
    setChecks(initialChecks);

    // Ctrl+Shift+D로 토글
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        setIsVisible(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if ((import.meta.env?.MODE !== 'development' && !import.meta.env?.DEV) || !isVisible) {
    return null;
  }

  const passCount = checks.filter(c => c.status === 'pass').length;
  const warningCount = checks.filter(c => c.status === 'warning').length;
  const failCount = checks.filter(c => c.status === 'fail').length;

  const getStatusIcon = (status: CheckItem['status']) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'fail':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'info':
        return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  const getStatusColor = (status: CheckItem['status']) => {
    switch (status) {
      case 'pass':
        return 'bg-green-50 border-green-200';
      case 'fail':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      case 'info':
        return 'bg-blue-50 border-blue-200';
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md">
      <div className="bg-white rounded-lg shadow-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">배포 전 체크리스트</h3>
          <button
            onClick={() => setIsVisible(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        
        <div className="grid grid-cols-3 gap-2 mb-3 text-sm">
          <div className="flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-green-600" />
            <span className="text-green-600">{passCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-yellow-600" />
            <span className="text-yellow-600">{warningCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <XCircle className="w-3 h-3 text-red-600" />
            <span className="text-red-600">{failCount}</span>
          </div>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto">
          {checks.map(check => (
            <div
              key={check.id}
              className={`p-2 rounded border ${getStatusColor(check.status)}`}
            >
              <div className="flex items-center gap-2 mb-1">
                {getStatusIcon(check.status)}
                <span className="font-medium text-sm">{check.label}</span>
              </div>
              <div className="text-xs text-gray-600 ml-6">
                {check.details}
              </div>
              {check.suggestion && (
                <div className="text-xs text-gray-500 ml-6 mt-1">
                  💡 {check.suggestion}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="text-xs text-gray-500 text-center">
            Ctrl+Shift+D로 토글
          </div>
        </div>
      </div>
    </div>
  );
}