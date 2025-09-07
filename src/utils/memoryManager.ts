// 🧠 메모리 관리 유틸리티
export class MemoryManager {
  private static instance: MemoryManager;
  private observers: Set<() => void> = new Set();
  private memoryCheckInterval?: NodeJS.Timeout;
  private lastGCTime = 0;
  private cleanupTasks: Array<() => void> = [];

  static getInstance(): MemoryManager {
    if (!MemoryManager.instance) {
      MemoryManager.instance = new MemoryManager();
    }
    return MemoryManager.instance;
  }

  // 🔍 메모리 사용량 체크
  getMemoryUsage(): { used: number; total: number; percentage: number } | null {
    try {
      // @ts-ignore - performance.memory는 Chrome에서만 사용 가능
      if (performance.memory) {
        // @ts-ignore
        const memory = performance.memory;
        return {
          used: memory.usedJSHeapSize,
          total: memory.jsHeapSizeLimit,
          percentage: (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100
        };
      }
    } catch (error) {
      console.warn('메모리 정보 수집 실패:', error);
    }
    return null;
  }

  // 🧹 localStorage 정리
  cleanupLocalStorage(): number {
    let cleanedItems = 0;
    const now = Date.now();
    const oneDayAgo = now - (24 * 60 * 60 * 1000);
    
    try {
      // 임시 파일들 정리
      const keysToRemove: string[] = [];
      
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          // 임시 키들
          if (key.startsWith('temp_') || 
              key.startsWith('cache_') ||
              key.startsWith('debug_')) {
            keysToRemove.push(key);
          }
          
          // 오래된 백업들
          if (key.includes('_backup_')) {
            const timestampMatch = key.match(/_(\d+)$/);
            if (timestampMatch) {
              const timestamp = parseInt(timestampMatch[1]);
              if (timestamp < oneDayAgo) {
                keysToRemove.push(key);
              }
            }
          }
          
          // 빈 값들
          if (localStorage[key] === '' || localStorage[key] === 'null' || localStorage[key] === 'undefined') {
            keysToRemove.push(key);
          }
        }
      }
      
      keysToRemove.forEach(key => {
        localStorage.removeItem(key);
        cleanedItems++;
      });
      
      console.log(`🧹 localStorage 정리 완료: ${cleanedItems}개 항목 삭제`);
    } catch (error) {
      console.error('localStorage 정리 실패:', error);
    }
    
    return cleanedItems;
  }

  // 🔄 가비지 컬렉션 강제 실행
  forceGarbageCollection(): void {
    const now = Date.now();
    
    // 최소 5초 간격으로만 실행
    if (now - this.lastGCTime < 5000) {
      return;
    }
    
    try {
      // 개발 환경에서 브라우저가 지원하는 경우
      if (process.env.NODE_ENV === 'development' && window.gc) {
        window.gc();
        this.lastGCTime = now;
        console.log('🔄 가비지 컬렉션 실행됨');
      }
      
      // 등록된 정리 작업들 실행
      this.cleanupTasks.forEach(task => {
        try {
          task();
        } catch (error) {
          console.warn('정리 작업 실행 실패:', error);
        }
      });
      
    } catch (error) {
      console.error('가비지 컬렉션 실패:', error);
    }
  }

  // 🖼️ 이미지 메모리 최적화
  optimizeImages(): number {
    let optimizedCount = 0;
    
    try {
      const images = document.querySelectorAll('img');
      
      images.forEach(img => {
        // 화면에 보이지 않는 이미지들의 src 제거
        const rect = img.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (!isVisible && !img.dataset.preserve) {
          // 원본 src 백업 후 제거
          if (img.src && !img.dataset.originalSrc) {
            img.dataset.originalSrc = img.src;
            img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMSIgaGVpZ2h0PSIxIiB2aWV3Qm94PSIwIDAgMSAxIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjwvc3ZnPg==';
            optimizedCount++;
          }
        }
        
        // Intersection Observer로 lazy loading 설정
        if (!img.dataset.lazyObserver) {
          this.setupLazyLoading(img);
          img.dataset.lazyObserver = 'true';
        }
      });
      
      console.log(`🖼️ 이미지 최적화 완료: ${optimizedCount}개 이미지 최적화`);
    } catch (error) {
      console.error('이미지 최적화 실패:', error);
    }
    
    return optimizedCount;
  }

  // 👁️ Lazy Loading 설정
  private setupLazyLoading(img: HTMLImageElement): void {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const image = entry.target as HTMLImageElement;
          if (image.dataset.originalSrc) {
            image.src = image.dataset.originalSrc;
            delete image.dataset.originalSrc;
          }
          observer.unobserve(image);
        }
      });
    }, {
      rootMargin: '50px'
    });
    
    observer.observe(img);
  }

  // 📊 DOM 요소 정리
  cleanupDOMElements(): number {
    let cleanedCount = 0;
    
    try {
      // 숨겨진 요소들 중 불필요한 것들 제거
      const hiddenElements = document.querySelectorAll('[style*="display: none"]');
      hiddenElements.forEach(el => {
        if (el.dataset.cleanup === 'true') {
          el.remove();
          cleanedCount++;
        }
      });
      
      // 빈 텍스트 노드들 정리
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: (node) => {
            return node.textContent?.trim() === '' ? 
              NodeFilter.FILTER_ACCEPT : 
              NodeFilter.FILTER_REJECT;
          }
        }
      );
      
      const emptyTextNodes: Node[] = [];
      let node;
      while (node = walker.nextNode()) {
        emptyTextNodes.push(node);
      }
      
      emptyTextNodes.forEach(textNode => {
        textNode.remove();
        cleanedCount++;
      });
      
    } catch (error) {
      console.error('DOM 정리 실패:', error);
    }
    
    return cleanedCount;
  }

  // 🎯 메모리 압박 상황 감지 및 대응
  handleMemoryPressure(): void {
    const memoryInfo = this.getMemoryUsage();
    
    if (memoryInfo && memoryInfo.percentage > 80) {
      console.warn('🚨 메모리 압박 상황 감지, 자동 정리 시작...');
      
      // 단계별 정리
      this.cleanupLocalStorage();
      this.optimizeImages();
      this.cleanupDOMElements();
      
      // 가비지 컬렉션 실행
      setTimeout(() => {
        this.forceGarbageCollection();
      }, 1000);
      
      // 관찰자들에게 알림
      this.notifyObservers();
    }
  }

  // 🔔 관찰자 패턴
  addObserver(callback: () => void): void {
    this.observers.add(callback);
  }

  removeObserver(callback: () => void): void {
    this.observers.delete(callback);
  }

  private notifyObservers(): void {
    this.observers.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.warn('관찰자 콜백 실행 실패:', error);
      }
    });
  }

  // 🧩 정리 작업 등록
  registerCleanupTask(task: () => void): void {
    this.cleanupTasks.push(task);
  }

  // 🚀 모니터링 시작
  startMonitoring(interval: number = 10000): void {
    if (this.memoryCheckInterval) {
      clearInterval(this.memoryCheckInterval);
    }
    
    this.memoryCheckInterval = setInterval(() => {
      this.handleMemoryPressure();
    }, interval);
    
    console.log('🧠 메모리 모니터링 시작됨');
  }

  // 🛑 모니터링 중지
  stopMonitoring(): void {
    if (this.memoryCheckInterval) {
      clearInterval(this.memoryCheckInterval);
      this.memoryCheckInterval = undefined;
    }
    
    console.log('🛑 메모리 모니터링 중지됨');
  }

  // 📈 전체 최적화 실행
  performFullOptimization(): Promise<{
    localStorageCleanup: number;
    imageOptimization: number;
    domCleanup: number;
    memoryBefore: number;
    memoryAfter: number;
    savings: number;
  }> {
    return new Promise((resolve) => {
      const memoryBefore = this.getMemoryUsage()?.used || 0;
      
      const localStorageCleanup = this.cleanupLocalStorage();
      const imageOptimization = this.optimizeImages();
      const domCleanup = this.cleanupDOMElements();
      
      // 가비지 컬렉션 후 메모리 측정
      setTimeout(() => {
        this.forceGarbageCollection();
        
        setTimeout(() => {
          const memoryAfter = this.getMemoryUsage()?.used || 0;
          const savings = memoryBefore - memoryAfter;
          
          resolve({
            localStorageCleanup,
            imageOptimization,
            domCleanup,
            memoryBefore,
            memoryAfter,
            savings
          });
        }, 500);
      }, 500);
    });
  }
}

// 싱글톤 인스턴스 export
export const memoryManager = MemoryManager.getInstance();