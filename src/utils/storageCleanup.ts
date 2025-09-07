// 🧹 저장소 정리 유틸리티
export class StorageCleanup {
  
  /**
   * 칭찬카드 관련 모든 데이터를 완전히 삭제
   */
  static async clearAllPraiseCardData(): Promise<void> {
    console.log('🧹 칭찬카드 데이터 완전 삭제 시작');
    
    // 1. localStorage 정리
    const localStorageKeys = [
      'praiseCardTemplates',
      'praise_card_templates',
      'classPraiseCards',
      'userPraiseCards',
      'customPraiseCards',
      'praise-cards',
      'praiseCards'
    ];
    
    localStorageKeys.forEach(key => {
      try {
        localStorage.removeItem(key);
        console.log(`✅ localStorage ${key} 삭제됨`);
      } catch (error) {
        console.error(`❌ localStorage ${key} 삭제 실패:`, error);
      }
    });
    
    // 2. sessionStorage 정리
    localStorageKeys.forEach(key => {
      try {
        sessionStorage.removeItem(key);
        sessionStorage.removeItem(`${key}_backup`);
        console.log(`✅ sessionStorage ${key} 삭제됨`);
      } catch (error) {
        console.error(`❌ sessionStorage ${key} 삭제 실패:`, error);
      }
    });
    
    // 3. 모든 백업에서 칭찬카드 데이터 제거
    this.cleanBackupData();
    
    // 4. IndexedDB 정리
    await this.cleanIndexedDB();
    
    // 5. 빈 배열로 재설정
    localStorage.setItem('praiseCardTemplates', '[]');
    console.log('✅ 칭찬카드 템플릿을 빈 배열로 재설정');
    
    console.log('🎉 칭찬카드 데이터 완전 삭제 완료');
  }
  
  /**
   * 백업 데이터에서 칭찬카드 제거
   */
  private static cleanBackupData(): void {
    console.log('🧹 백업 데이터 정리 시작');
    
    const allKeys = Object.keys(localStorage);
    let cleanedCount = 0;
    
    allKeys.forEach(key => {
      if (key.toLowerCase().includes('backup')) {
        try {
          const data = localStorage.getItem(key);
          if (data) {
            const parsed = JSON.parse(data);
            if (parsed.praiseCardTemplates) {
              parsed.praiseCardTemplates = [];
              localStorage.setItem(key, JSON.stringify(parsed));
              cleanedCount++;
              console.log(`✅ 백업 ${key}에서 칭찬카드 제거됨`);
            }
          }
        } catch (error) {
          console.error(`❌ 백업 ${key} 정리 실패:`, error);
        }
      }
    });
    
    console.log(`✅ ${cleanedCount}개 백업에서 칭찬카드 데이터 제거됨`);
  }
  
  /**
   * IndexedDB에서 칭찬카드 데이터 삭제
   */
  private static async cleanIndexedDB(): Promise<void> {
    return new Promise((resolve) => {
      try {
        if (!('indexedDB' in window)) {
          console.log('IndexedDB 지원하지 않음');
          resolve();
          return;
        }
        
        const dbRequest = indexedDB.open('RPGClassDB', 1);
        
        dbRequest.onsuccess = () => {
          try {
            const db = dbRequest.result;
            
            if (db.objectStoreNames.contains('classData')) {
              const transaction = db.transaction(['classData'], 'readwrite');
              const store = transaction.objectStore('classData');
              
              const deleteRequest = store.delete('praiseCardTemplates');
              
              deleteRequest.onsuccess = () => {
                console.log('✅ IndexedDB에서 칭찬카드 삭제됨');
                resolve();
              };
              
              deleteRequest.onerror = () => {
                console.error('❌ IndexedDB 삭제 실패');
                resolve();
              };
            } else {
              console.log('IndexedDB에 classData 스토어 없음');
              resolve();
            }
          } catch (error) {
            console.error('❌ IndexedDB 처리 중 오류:', error);
            resolve();
          }
        };
        
        dbRequest.onerror = () => {
          console.error('❌ IndexedDB 연결 실패');
          resolve();
        };
        
      } catch (error) {
        console.error('❌ IndexedDB 정리 중 오류:', error);
        resolve();
      }
    });
  }
  
  /**
   * 전체 저장소에서 칭찬카드 관련 데이터 검색
   */
  static inspectPraiseCardData(): void {
    console.group('🔍 칭찬카드 데이터 검사');
    
    // localStorage 검사
    console.group('📦 localStorage');
    const localKeys = Object.keys(localStorage);
    const praiseKeys = localKeys.filter(key => 
      key.toLowerCase().includes('praise') || 
      key.toLowerCase().includes('card') ||
      key.toLowerCase().includes('template')
    );
    
    if (praiseKeys.length > 0) {
      praiseKeys.forEach(key => {
        try {
          const value = localStorage.getItem(key);
          const parsed = value ? JSON.parse(value) : null;
          console.log(`${key}:`, parsed);
          
          if (Array.isArray(parsed)) {
            console.log(`  └─ 배열 길이: ${parsed.length}`);
          }
        } catch (error) {
          console.log(`${key} (파싱 실패):`, localStorage.getItem(key));
        }
      });
    } else {
      console.log('✅ 칭찬카드 관련 데이터 없음');
    }
    console.groupEnd();
    
    // sessionStorage 검사
    console.group('🗃️ sessionStorage');
    const sessionKeys = Object.keys(sessionStorage);
    const sessionPraiseKeys = sessionKeys.filter(key => 
      key.toLowerCase().includes('praise') || 
      key.toLowerCase().includes('card')
    );
    
    if (sessionPraiseKeys.length > 0) {
      sessionPraiseKeys.forEach(key => {
        try {
          const value = sessionStorage.getItem(key);
          const parsed = value ? JSON.parse(value) : null;
          console.log(`${key}:`, parsed);
        } catch (error) {
          console.log(`${key} (파싱 실패):`, sessionStorage.getItem(key));
        }
      });
    } else {
      console.log('✅ 칭찬카드 관련 데이터 없음');
    }
    console.groupEnd();
    
    console.groupEnd();
  }
  
  /**
   * 브라우저 캐시 정리
   */
  static async clearBrowserCache(): Promise<void> {
    try {
      // Service Worker 캐시 정리
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
        console.log('✅ Service Worker 캐시 정리됨');
      }
      
      // Service Worker 업데이트
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          registrations.map(registration => registration.update())
        );
        console.log('✅ Service Worker 업데이트됨');
      }
      
    } catch (error) {
      console.error('❌ 캐시 정리 실패:', error);
    }
  }
  
  /**
   * 메모리 정리 (가능한 경우)
   */
  static performGarbageCollection(): void {
    try {
      // Chrome DevTools에서 사용 가능한 가비지 컬렉션
      if (typeof window !== 'undefined' && 'gc' in window) {
        (window as any).gc();
        console.log('✅ 가비지 컬렉션 실행됨');
      } else {
        console.log('가비지 컬렉션 사용 불가');
      }
    } catch (error) {
      console.log('가비지 컬렉션 실행 실패:', error);
    }
  }
  
  /**
   * 페이지 강제 새로고침
   */
  static forcePageReload(): void {
    // 캐시 우회하여 페이지 새로고침
    const url = new URL(window.location.href);
    url.searchParams.set('_t', Date.now().toString());
    window.location.href = url.toString();
  }
}