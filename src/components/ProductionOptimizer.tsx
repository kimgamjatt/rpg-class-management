import { useEffect, useCallback } from 'react';

interface ProductionOptimizerProps {
  enableMemoryOptimization?: boolean;
  enablePerformanceMonitoring?: boolean;
  enableErrorReporting?: boolean;
}

export function ProductionOptimizer({
  enableMemoryOptimization = true,
  enablePerformanceMonitoring = false,
  enableErrorReporting = true
}: ProductionOptimizerProps) {
  
  // 메모리 최적화
  const optimizeMemory = useCallback(() => {
    // DOM 정리
    const cleanupDOM = () => {
      // 사용하지 않는 이미지 정리
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        if (!img.complete || img.naturalWidth === 0) {
          img.src = '';
        }
      });
      
      // 빈 텍스트 노드 정리
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null
      );
      
      const emptyNodes: Node[] = [];
      let node;
      while (node = walker.nextNode()) {
        if (node.textContent?.trim() === '') {
          emptyNodes.push(node);
        }
      }
      
      emptyNodes.forEach(node => {
        node.parentNode?.removeChild(node);
      });
    };
    
    // 로컬스토리지 정리
    const cleanupStorage = () => {
      try {
        const storageKeys = Object.keys(localStorage);
        const expiredKeys = storageKeys.filter(key => {
          if (key.startsWith('temp_') || key.startsWith('cache_')) {
            const data = localStorage.getItem(key);
            if (data) {
              try {
                const parsed = JSON.parse(data);
                if (parsed.expires && Date.now() > parsed.expires) {
                  return true;
                }
              } catch (e) {
                return true; // 파싱 실패시 삭제
              }
            }
          }
          return false;
        });
        
        expiredKeys.forEach(key => localStorage.removeItem(key));
      } catch (error) {
        console.warn('Storage cleanup failed:', error);
      }
    };
    
    cleanupDOM();
    cleanupStorage();
    
    // 가비지 컬렉션 제안 (가능한 경우)
    if (window.gc) {
      window.gc();
    }
  }, []);

  // 성능 모니터링
  const monitorPerformance = useCallback(() => {
    if (!enablePerformanceMonitoring || (!import.meta.env?.DEV && import.meta.env?.MODE !== 'development')) return;
    
    // 메모리 사용량 모니터링
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      if (memory.usedJSHeapSize > 50 * 1024 * 1024) { // 50MB 초과시
        console.warn('High memory usage detected:', {
          used: Math.round(memory.usedJSHeapSize / 1024 / 1024) + 'MB',
          limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024) + 'MB'
        });
      }
    }
    
    // 긴 작업 감지
    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.duration > 50) { // 50ms 초과시
          console.warn('Long task detected:', {
            duration: entry.duration,
            startTime: entry.startTime
          });
        }
      });
    });
    
    try {
      observer.observe({ entryTypes: ['longtask'] });
    } catch (e) {
      // longtask를 지원하지 않는 브라우저
    }
    
    return () => observer.disconnect();
  }, [enablePerformanceMonitoring]);

  // 에러 리포팅
  const setupErrorReporting = useCallback(() => {
    if (!enableErrorReporting) return;
    
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason);
      
      // 프로덕션에서는 에러 리포팅 서비스로 전송 가능
      if (import.meta.env?.PROD || import.meta.env?.MODE === 'production') {
        // 여기에 에러 리포팅 로직 추가
        // 예: Sentry, LogRocket 등
      }
    };
    
    const handleError = (event: ErrorEvent) => {
      console.error('Global error:', event.error);
      
      if (import.meta.env?.PROD || import.meta.env?.MODE === 'production') {
        // 에러 리포팅
      }
    };
    
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);
    
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, [enableErrorReporting]);

  // 프리로딩 최적화
  const optimizePreloading = useCallback(() => {
    // 중요한 리소스 프리로드
    const preloadCriticalResources = () => {
      const criticalImages = [
        // 기본 아바타 이미지들
        '/figma/asset/72445430ca719e2b2be351e37f374345b12c24a0.png'
      ];
      
      criticalImages.forEach(src => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = src;
        document.head.appendChild(link);
      });
    };
    
    // 폰트 프리로드 확인
    const ensureFontPreload = () => {
      const fontLinks = document.querySelectorAll('link[href*="fonts.googleapis.com"]');
      fontLinks.forEach(link => {
        if (!link.hasAttribute('rel') || link.getAttribute('rel') !== 'preload') {
          const preloadLink = document.createElement('link');
          preloadLink.rel = 'preload';
          preloadLink.as = 'style';
          preloadLink.href = link.getAttribute('href') || '';
          document.head.insertBefore(preloadLink, link);
        }
      });
    };
    
    preloadCriticalResources();
    ensureFontPreload();
  }, []);

  useEffect(() => {
    let cleanupFunctions: (() => void)[] = [];
    
    // 초기 최적화
    optimizePreloading();
    
    // 메모리 최적화 (정기적 실행)
    if (enableMemoryOptimization) {
      optimizeMemory(); // 즉시 실행
      const memoryInterval = setInterval(optimizeMemory, 5 * 60 * 1000); // 5분마다
      cleanupFunctions.push(() => clearInterval(memoryInterval));
    }
    
    // 성능 모니터링 설정
    if (enablePerformanceMonitoring) {
      const perfCleanup = monitorPerformance();
      if (perfCleanup) cleanupFunctions.push(perfCleanup);
    }
    
    // 에러 리포팅 설정
    if (enableErrorReporting) {
      const errorCleanup = setupErrorReporting();
      if (errorCleanup) cleanupFunctions.push(errorCleanup);
    }
    
    // 페이지 가시성 변경시 최적화
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // 페이지가 숨겨졌을 때 리소스 절약
        optimizeMemory();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    cleanupFunctions.push(() => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    });
    
    // 정리 함수
    return () => {
      cleanupFunctions.forEach(cleanup => cleanup());
    };
  }, [
    enableMemoryOptimization,
    enablePerformanceMonitoring,
    enableErrorReporting,
    optimizeMemory,
    monitorPerformance,
    setupErrorReporting,
    optimizePreloading
  ]);

  return null; // 이 컴포넌트는 UI를 렌더링하지 않음
}