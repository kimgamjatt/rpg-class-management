import { useEffect, useCallback, useRef } from "react";

interface PerformanceOptimizerProps {
  enableMemoryOptimization?: boolean;
  enablePerformanceMonitoring?: boolean;
  enableErrorReporting?: boolean;
  enableVirtualization?: boolean;
}

export function PerformanceOptimizer({
  enableMemoryOptimization = true,
  enablePerformanceMonitoring = false,
  enableErrorReporting = true,
  enableVirtualization = true
}: PerformanceOptimizerProps) {
  const performanceObserverRef = useRef<PerformanceObserver | null>(null);
  const memoryCleanupIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 메모리 최적화
  const optimizeMemory = useCallback(() => {
    // 가비지 컬렉션 강제 실행 (지원하는 브라우저에서만)
    if (window.gc && typeof window.gc === 'function') {
      try {
        window.gc();
      } catch (error) {
        console.warn('Manual garbage collection failed:', error);
      }
    }

    // 사용하지 않는 이벤트 리스너 정리
    const oldListeners = document.querySelectorAll('[data-cleanup-listeners]');
    oldListeners.forEach(element => {
      element.remove();
    });

    // 메모리 사용량 모니터링 (지원하는 브라우저에서만)
    if ('memory' in performance) {
      const memoryInfo = (performance as any).memory;
      if (import.meta.env?.DEV) {
        console.log('🔍 메모리 사용량:', {
          used: `${Math.round(memoryInfo.usedJSHeapSize / 1024 / 1024)}MB`,
          total: `${Math.round(memoryInfo.totalJSHeapSize / 1024 / 1024)}MB`,
          limit: `${Math.round(memoryInfo.jsHeapSizeLimit / 1024 / 1024)}MB`
        });
      }

      // 메모리 사용량이 임계값을 초과하면 경고
      const usagePercent = (memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit) * 100;
      if (usagePercent > 80) {
        console.warn('⚠️ 높은 메모리 사용량 감지:', `${usagePercent.toFixed(1)}%`);
      }
    }
  }, []);

  // 성능 모니터링
  const initPerformanceMonitoring = useCallback(() => {
    if (!enablePerformanceMonitoring || !window.PerformanceObserver) {
      return;
    }

    try {
      // Long Task 모니터링
      const longTaskObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (entry.duration > 50) { // 50ms 이상의 작업
            console.warn('⚠️ Long Task 감지:', {
              duration: `${entry.duration.toFixed(2)}ms`,
              startTime: `${entry.startTime.toFixed(2)}ms`,
              name: entry.name
            });
          }
        });
      });

      longTaskObserver.observe({ entryTypes: ['longtask'] });

      // Largest Contentful Paint 모니터링
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        if (lastEntry && import.meta.env?.DEV) {
          console.log('📊 LCP:', `${lastEntry.startTime.toFixed(2)}ms`);
        }
      });

      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

      performanceObserverRef.current = longTaskObserver;
    } catch (error) {
      console.warn('Performance monitoring 초기화 실패:', error);
    }
  }, [enablePerformanceMonitoring]);

  // 에러 리포팅
  const initErrorReporting = useCallback(() => {
    if (!enableErrorReporting) return;

    const handleUnhandledError = (event: ErrorEvent) => {
      console.error('🚨 처리되지 않은 오류:', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error
      });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('🚨 처리되지 않은 Promise 거부:', event.reason);
    };

    window.addEventListener('error', handleUnhandledError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleUnhandledError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [enableErrorReporting]);

  // 가상화 최적화
  const initVirtualization = useCallback(() => {
    if (!enableVirtualization) return;

    // Intersection Observer로 화면에 보이지 않는 요소들 최적화
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const element = entry.target as HTMLElement;
          
          if (entry.isIntersecting) {
            // 화면에 보이는 요소 활성화
            element.style.contentVisibility = 'visible';
            element.removeAttribute('data-virtualized');
          } else {
            // 화면에 보이지 않는 요소 최적화
            element.style.contentVisibility = 'auto';
            element.setAttribute('data-virtualized', 'true');
          }
        });
      },
      {
        rootMargin: '100px', // 100px 여유를 두고 미리 로드
        threshold: 0.1
      }
    );

    // 가상화 대상 요소들 감시
    const virtualizeableElements = document.querySelectorAll(
      '.student-card, .mission-card, .avatar-preview, [data-virtualizable]'
    );
    
    virtualizeableElements.forEach((element) => {
      intersectionObserver.observe(element);
    });

    return () => {
      intersectionObserver.disconnect();
    };
  }, [enableVirtualization]);

  // 초기화
  useEffect(() => {
    const cleanupFunctions: (() => void)[] = [];

    // 성능 모니터링 시작
    initPerformanceMonitoring();

    // 에러 리포팅 시작
    const errorCleanup = initErrorReporting();
    if (errorCleanup) cleanupFunctions.push(errorCleanup);

    // 가상화 시작
    const virtualizationCleanup = initVirtualization();
    if (virtualizationCleanup) cleanupFunctions.push(virtualizationCleanup);

    // 메모리 최적화 스케줄링
    if (enableMemoryOptimization) {
      // 초기 최적화
      setTimeout(optimizeMemory, 1000);

      // 주기적 최적화 (3분마다)
      memoryCleanupIntervalRef.current = setInterval(() => {
        optimizeMemory();
      }, 3 * 60 * 1000);
    }

    // 정리 함수
    return () => {
      cleanupFunctions.forEach(cleanup => cleanup());
      
      if (performanceObserverRef.current) {
        performanceObserverRef.current.disconnect();
      }
      
      if (memoryCleanupIntervalRef.current) {
        clearInterval(memoryCleanupIntervalRef.current);
      }
    };
  }, [enableMemoryOptimization, initPerformanceMonitoring, initErrorReporting, initVirtualization, optimizeMemory]);

  // 페이지 언로드 시 정리
  useEffect(() => {
    const handleBeforeUnload = () => {
      optimizeMemory();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [optimizeMemory]);

  return null; // 이 컴포넌트는 UI를 렌더링하지 않음
}

export default PerformanceOptimizer;