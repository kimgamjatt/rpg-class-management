/**
 * 클립보드 상태를 전역적으로 모니터링하고 관리하는 모듈
 */

import { resetClipboardAPICache } from './clipboard';

// 클립보드 상태 변경 이벤트
export type ClipboardStatusChangeEvent = CustomEvent<{
  isAvailable: boolean;
  supportLevel: 'full' | 'partial' | 'none';
}>;

class ClipboardMonitor {
  private isInitialized = false;
  private lastKnownStatus: 'full' | 'partial' | 'none' | null = null;

  init() {
    if (this.isInitialized || typeof window === 'undefined') return;

    // 페이지 가시성 변경 시 클립보드 상태 재확인
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    
    // 페이지 포커스 시 클립보드 상태 재확인
    window.addEventListener('focus', this.handleFocus);
    
    // 권한 변경 감지 (지원하는 브라우저에서)
    if ('permissions' in navigator) {
      this.monitorPermissions();
    }

    this.isInitialized = true;
    console.log('📋 클립보드 모니터 초기화 완료');
  }

  private handleVisibilityChange = () => {
    if (!document.hidden) {
      this.checkStatusChange();
    }
  };

  private handleFocus = () => {
    this.checkStatusChange();
  };

  private async monitorPermissions() {
    try {
      const permission = await navigator.permissions.query({
        name: 'clipboard-write' as PermissionName
      });
      
      permission.addEventListener('change', () => {
        console.log('📋 클립보드 권한 상태 변경:', permission.state);
        this.checkStatusChange();
      });
    } catch (error) {
      // 권한 API가 지원되지 않는 경우 무시
      console.log('📋 클립보드 권한 모니터링 지원되지 않음');
    }
  }

  private async checkStatusChange() {
    // 클립보드 캐시 리셋
    resetClipboardAPICache();
    
    // 약간의 지연 후 상태 확인
    setTimeout(async () => {
      const { getClipboardSupportLevel } = await import('./clipboard');
      const currentStatus = getClipboardSupportLevel();
      
      if (this.lastKnownStatus !== currentStatus) {
        console.log('📋 클립보드 지원 상태 변경:', this.lastKnownStatus, '->', currentStatus);
        this.lastKnownStatus = currentStatus;
        
        // 커스텀 이벤트 발생
        window.dispatchEvent(new CustomEvent('clipboardStatusChange', {
          detail: {
            isAvailable: currentStatus !== 'none',
            supportLevel: currentStatus
          }
        }) as ClipboardStatusChangeEvent);
      }
    }, 100);
  }

  destroy() {
    if (!this.isInitialized) return;

    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('focus', this.handleFocus);
    
    this.isInitialized = false;
    console.log('📋 클립보드 모니터 정리 완료');
  }
}

// 싱글톤 인스턴스
const clipboardMonitor = new ClipboardMonitor();

// 자동 초기화 (브라우저 환경에서만)
if (typeof window !== 'undefined') {
  // DOM 로드 후 초기화
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      clipboardMonitor.init();
    });
  } else {
    // 이미 로드된 경우 즉시 초기화
    clipboardMonitor.init();
  }
}

export { clipboardMonitor };

/**
 * 클립보드 상태 변경 이벤트 리스너 등록
 */
export function onClipboardStatusChange(
  callback: (event: ClipboardStatusChangeEvent) => void
) {
  window.addEventListener('clipboardStatusChange', callback as EventListener);
  
  return () => {
    window.removeEventListener('clipboardStatusChange', callback as EventListener);
  };
}

/**
 * 현재 클립보드 지원 상태 확인
 */
export async function getCurrentClipboardStatus() {
  const { getClipboardSupportLevel } = await import('./clipboard');
  return {
    supportLevel: getClipboardSupportLevel(),
    isAvailable: getClipboardSupportLevel() !== 'none'
  };
}