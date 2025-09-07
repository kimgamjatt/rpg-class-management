import { toast } from 'sonner@2.0.3';

// 클립보드 API 가용성 캐시
let clipboardAPIAvailable: boolean | null = null;
let clipboardAPICheckPromise: Promise<boolean> | null = null;

/**
 * 클립보드 API 사용 가능성을 안전하게 체크
 */
async function checkClipboardAPIAvailability(): Promise<boolean> {
  // 이미 체크했으면 캐시된 값 반환
  if (clipboardAPIAvailable !== null) {
    return clipboardAPIAvailable;
  }

  // 이미 체크 중이면 기다림
  if (clipboardAPICheckPromise) {
    return clipboardAPICheckPromise;
  }

  clipboardAPICheckPromise = (async () => {
    try {
      // 1. 기본 API 존재 확인
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        return false;
      }

      // 2. 보안 컨텍스트 확인
      if (!window.isSecureContext) {
        return false;
      }

      // 3. 권한 체크 (Permissions API 사용 가능한 경우)
      if ('permissions' in navigator) {
        try {
          const permission = await navigator.permissions.query({ 
            name: 'clipboard-write' as PermissionName 
          });
          
          if (permission.state === 'denied') {
            return false;
          }
        } catch {
          // permissions.query가 지원되지 않는 경우 계속 진행
        }
      }

      // 4. Feature Policy/Permissions Policy 체크
      if (document.featurePolicy) {
        try {
          if (!document.featurePolicy.allowsFeature('clipboard-write')) {
            return false;
          }
        } catch {
          // 에러 발생 시 계속 진행
        }
      }

      // 5. 실제 테스트 (매우 짧은 텍스트로)
      try {
        await navigator.clipboard.writeText('');
        return true;
      } catch (error: any) {
        // NotAllowedError나 권한 관련 에러면 사용 불가
        if (error.name === 'NotAllowedError' || 
            error.message.includes('permissions policy') ||
            error.message.includes('blocked')) {
          return false;
        }
        
        // 다른 에러는 일시적일 수 있으므로 사용 가능으로 간주
        return true;
      }
    } catch {
      return false;
    }
  })();

  clipboardAPIAvailable = await clipboardAPICheckPromise;
  return clipboardAPIAvailable;
}

/**
 * 클립보드 API 가용성 캐시 리셋 (페이지 포커스 시 등)
 */
export function resetClipboardAPICache(): void {
  clipboardAPIAvailable = null;
  clipboardAPICheckPromise = null;
}

export interface ClipboardCopyOptions {
  onSuccess?: (text: string, label: string) => void;
  onError?: (error: Error, text: string, label: string) => void;
  showToast?: boolean;
  fallbackDialog?: boolean;
}

/**
 * 향상된 클립보드 복사 함수
 * - Modern Clipboard API 우선 사용
 * - execCommand fallback 지원
 * - 사용자 안내 메시지 제공
 */
export async function copyToClipboard(
  text: string, 
  label: string = '텍스트',
  options: ClipboardCopyOptions = {}
): Promise<boolean> {
  const {
    onSuccess,
    onError,
    showToast = true,
    fallbackDialog = true
  } = options;

  // 1. 사전 권한 체크 - 클립보드 API 사용 가능 여부 확인
  const canUseClipboardAPI = await checkClipboardAPIAvailability();
  
  if (canUseClipboardAPI) {
    try {
      await navigator.clipboard.writeText(text);
      
      if (showToast) {
        toast.success(`${label}이(가) 클립보드에 복사되었습니다.`);
      }
      
      onSuccess?.(text, label);
      return true;
    } catch (error) {
      // 클립보드 API가 사용 가능하다고 판단했지만 실패한 경우
      console.warn('Clipboard API 예상치 못한 실패, fallback 시도:', error);
    }
  }

  try {
    // 2. execCommand fallback (더 안전한 방식)
    return await tryExecCommandCopy(text, label, showToast, onSuccess);
  } catch (fallbackError) {
    console.error('execCommand 복사도 실패:', fallbackError);
    
    // 3. 최종 fallback: 사용자 안내 및 수동 복사
    return handleFinalFallback(text, label, showToast, fallbackDialog, onError, fallbackError);
  }
}

/**
 * execCommand를 사용한 복사 시도 (개선된 버전)
 */
async function tryExecCommandCopy(
  text: string, 
  label: string, 
  showToast: boolean, 
  onSuccess?: (text: string, label: string) => void
): Promise<boolean> {
  // execCommand 지원 여부 확인 (더 안전한 체크)
  if (!document.queryCommandSupported) {
    throw new Error('document.queryCommandSupported not available');
  }

  let copySupported = false;
  try {
    copySupported = document.queryCommandSupported('copy');
  } catch {
    throw new Error('execCommand copy not supported');
  }

  if (!copySupported) {
    throw new Error('execCommand copy not supported');
  }

  // 현재 활성 요소 저장 (복원용)
  const activeElement = document.activeElement as HTMLElement;
  
  // 임시 텍스트 영역 생성
  const textArea = document.createElement('textarea');
  textArea.value = text;
  
  // 브라우저별 최적화된 스타일링
  const style = textArea.style;
  style.position = 'fixed';
  style.left = '-9999px';
  style.top = '-9999px';
  style.opacity = '0';
  style.width = '2em';
  style.height = '2em';
  style.padding = '0';
  style.border = 'none';
  style.outline = 'none';
  style.boxShadow = 'none';
  style.background = 'transparent';
  style.fontSize = '1px'; // iOS Safari 줌 방지
  style.userSelect = 'text';
  style.webkitUserSelect = 'text';
  
  // 접근성 속성
  textArea.setAttribute('readonly', 'true');
  textArea.setAttribute('aria-hidden', 'true');
  textArea.setAttribute('tabindex', '-1');
  
  try {
    // DOM에 추가
    document.body.appendChild(textArea);
    
    // 모바일 브라우저 호환성을 위한 추가 설정
    textArea.contentEditable = 'true';
    textArea.readOnly = false;
    
    // 포커스 및 선택
    textArea.focus({ preventScroll: true });
    textArea.select();
    
    // 모든 텍스트 선택 보장 (브라우저별 처리)
    if (textArea.setSelectionRange) {
      textArea.setSelectionRange(0, text.length);
    } else if ((textArea as any).createTextRange) {
      // IE 지원
      const range = (textArea as any).createTextRange();
      range.moveStart('character', 0);
      range.moveEnd('character', text.length);
      range.select();
    }
    
    // 작은 지연 후 복사 실행 (일부 브라우저에서 필요)
    await new Promise(resolve => setTimeout(resolve, 10));
    
    // 복사 명령 실행
    let successful = false;
    try {
      successful = document.execCommand('copy');
    } catch (execError) {
      console.warn('execCommand copy failed:', execError);
      successful = false;
    }
    
    if (successful) {
      if (showToast) {
        toast.success(`${label}이(가) 클립보드에 복사되었습니다.`);
      }
      
      onSuccess?.(text, label);
      return true;
    } else {
      throw new Error('execCommand copy returned false');
    }
  } finally {
    // 정리 작업
    try {
      // 원래 포커스 복원
      if (activeElement && typeof activeElement.focus === 'function') {
        activeElement.focus({ preventScroll: true });
      }
      
      // 텍스트 영역 제거
      if (document.body.contains(textArea)) {
        document.body.removeChild(textArea);
      }
    } catch (cleanupError) {
      console.warn('execCommand cleanup failed:', cleanupError);
    }
  }
}

/**
 * 모든 복사 방법이 실패했을 때 최종 처리
 */
function handleFinalFallback(
  text: string,
  label: string,
  showToast: boolean,
  fallbackDialog: boolean,
  onError?: (error: Error, text: string, label: string) => void,
  originalError: any
): boolean {
  console.error('모든 클립보드 복사 방법 실패:', originalError);
  
  const error = originalError instanceof Error ? originalError : new Error(String(originalError));
  
  if (showToast) {
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isPermissionError = error.message.includes('NotAllowedError') || 
                             error.message.includes('permissions policy') ||
                             error.message.includes('blocked');
    
    let errorMessage = '';
    let actionLabel = '수동 복사';
    
    if (isPermissionError) {
      errorMessage = isMobile 
        ? '브라우저 정책으로 자동 복사가 차단되었습니다. 텍스트를 직접 선택하여 복사해주세요.'
        : '브라우저의 보안 정책으로 자동 복사가 차단되었습니다. HTTPS 사이트에서 다시 시도하거나 수동으로 복사해주세요.';
    } else {
      errorMessage = isMobile 
        ? '자동 복사가 지원되지 않습니다. 텍스트를 직접 선택하여 복사해주세요.'
        : '클립보드 복사를 사용할 수 없습니다. 브라우저 설정을 확인하거나 수동으로 복사해주세요.';
    }
    
    toast.error(errorMessage, {
      duration: 6000,
      action: fallbackDialog ? {
        label: actionLabel,
        onClick: () => showManualCopyFallback(text, label)
      } : undefined
    });
  }
  
  onError?.(error, text, label);
  return false;
}

/**
 * 수동 복사를 위한 향상된 fallback
 */
function showManualCopyFallback(text: string, label: string) {
  // 기존 다이얼로그가 있으면 제거
  const existingDialog = document.getElementById('clipboard-fallback-dialog');
  if (existingDialog) {
    existingDialog.remove();
  }

  // 오버레이 생성
  const overlay = document.createElement('div');
  overlay.id = 'clipboard-fallback-dialog';
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, sans-serif;
  `;

  // 모달 컨테이너
  const container = document.createElement('div');
  container.style.cssText = `
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    max-width: 90vw;
    max-height: 80vh;
    width: 100%;
    max-width: 500px;
    overflow: hidden;
  `;

  // 모바일 감지
  const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  container.innerHTML = `
    <div style="margin-bottom: 20px; text-align: center;">
      <div style="font-size: 32px; margin-bottom: 12px;">📋</div>
      <h3 style="margin: 0 0 8px 0; font-size: 18px; font-weight: 600; color: #1f2937;">텍스트 수동 복사</h3>
      <p style="margin: 0; font-size: 14px; color: #6b7280; line-height: 1.5;">
        ${isMobile 
          ? '아래 텍스트를 길게 눌러서 복사해주세요' 
          : '아래 텍스트를 선택한 후 Ctrl+C (또는 Cmd+C)를 눌러 복사해주세요'
        }
      </p>
    </div>
    
    <div style="margin-bottom: 16px;">
      <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500; color: #374151;">
        ${label}
      </label>
      <textarea
        id="clipboard-text-area"
        style="
          width: 100%; 
          height: 120px; 
          padding: 12px; 
          border: 2px solid #e5e7eb; 
          border-radius: 8px; 
          font-size: 14px; 
          font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
          resize: vertical;
          background: #f9fafb;
          color: #1f2937;
          line-height: 1.4;
        "
        readonly
        onfocus="this.select(); this.style.borderColor = '#8b5cf6';"
        onblur="this.style.borderColor = '#e5e7eb';"
      >${text}</textarea>
    </div>

    <div style="
      padding: 12px; 
      background: #f0f9ff; 
      border: 1px solid #bae6fd; 
      border-radius: 8px; 
      margin-bottom: 20px;
      font-size: 13px;
      color: #0369a1;
      line-height: 1.4;
    ">
      <div style="font-weight: 600; margin-bottom: 4px;">💡 복사 방법:</div>
      ${isMobile ? `
        <div>• <strong>모바일:</strong> 텍스트를 길게 눌러 "복사" 선택</div>
        <div>• <strong>아이폰:</strong> 텍스트 선택 후 "복사" 탭</div>
      ` : `
        <div>• <strong>Windows:</strong> 텍스트 선택 후 <kbd style="background: white; padding: 2px 6px; border-radius: 4px; border: 1px solid #cbd5e1;">Ctrl + C</kbd></div>
        <div>• <strong>Mac:</strong> 텍스트 선택 후 <kbd style="background: white; padding: 2px 6px; border-radius: 4px; border: 1px solid #cbd5e1;">⌘ + C</kbd></div>
      `}
    </div>
    
    <div style="display: flex; gap: 12px; justify-content: flex-end;">
      <button
        id="close-button"
        style="
          padding: 10px 20px; 
          border: 1px solid #d1d5db; 
          background: white; 
          border-radius: 8px; 
          cursor: pointer; 
          font-size: 14px;
          font-weight: 500;
          color: #374151;
          transition: all 0.2s;
        "
        onmouseover="this.style.background = '#f9fafb';"
        onmouseout="this.style.background = 'white';"
      >
        닫기
      </button>
      <button
        id="select-button"
        style="
          padding: 10px 20px; 
          border: none; 
          background: #8b5cf6; 
          color: white; 
          border-radius: 8px; 
          cursor: pointer; 
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s;
        "
        onmouseover="this.style.background = '#7c3aed';"
        onmouseout="this.style.background = '#8b5cf6';"
      >
        텍스트 선택
      </button>
    </div>
  `;

  overlay.appendChild(container);
  document.body.appendChild(overlay);

  // 이벤트 리스너 추가
  const textarea = container.querySelector('#clipboard-text-area') as HTMLTextAreaElement;
  const closeButton = container.querySelector('#close-button') as HTMLButtonElement;
  const selectButton = container.querySelector('#select-button') as HTMLButtonElement;

  const closeDialog = () => {
    if (document.body.contains(overlay)) {
      document.body.removeChild(overlay);
    }
    document.removeEventListener('keydown', handleKeydown);
  };

  const selectText = () => {
    if (textarea) {
      textarea.focus();
      textarea.select();
      
      // 모바일에서는 선택 완료 메시지 표시
      if (isMobile) {
        selectButton.textContent = '선택됨! 길게 눌러 복사';
        selectButton.style.background = '#10b981';
        setTimeout(() => {
          selectButton.textContent = '텍스트 선택';
          selectButton.style.background = '#8b5cf6';
        }, 2000);
      }
    }
  };

  const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeDialog();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
      // 복사 감지 (선택이 되어 있을 때)
      if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
        setTimeout(() => {
          selectButton.textContent = '복사 완료! ✅';
          selectButton.style.background = '#10b981';
          setTimeout(closeDialog, 1500);
        }, 100);
      }
    }
  };

  closeButton.addEventListener('click', closeDialog);
  selectButton.addEventListener('click', selectText);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeDialog();
  });
  document.addEventListener('keydown', handleKeydown);

  // 자동 포커스 및 선택
  setTimeout(() => {
    selectText();
  }, 100);

  // 30초 후 자동 제거
  setTimeout(() => {
    closeDialog();
  }, 30000);
}

/**
 * 클립보드 읽기 지원 여부 확인
 */
export function isClipboardReadSupported(): boolean {
  return !!(navigator.clipboard && navigator.clipboard.readText && window.isSecureContext);
}

/**
 * 클립보드 쓰기 지원 여부 확인 (더 정확한 감지)
 */
export function isClipboardWriteSupported(): boolean {
  // 1. 기본 API 존재 확인
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    return false;
  }
  
  // 2. 보안 컨텍스트 확인
  if (!window.isSecureContext) {
    return false;
  }
  
  // 3. Permissions Policy 확인 (가능한 경우)
  if ('permissions' in navigator) {
    try {
      // permissions.query가 지원되는 경우 clipboard-write 권한 확인
      // 하지만 이는 비동기이므로 동기적 확인은 어려움
      return true; // 일단 true로 두고 실제 사용 시 확인
    } catch {
      return true;
    }
  }
  
  return true;
}

/**
 * 보안 컨텍스트 여부 확인
 */
export function isSecureContext(): boolean {
  return window.isSecureContext;
}

/**
 * 클립보드 API 상태 진단 (향상된 진단)
 */
export async function diagnoseClipboardSupport() {
  const info: any = {
    hasClipboardAPI: !!navigator.clipboard,
    isSecureContext: window.isSecureContext,
    canWrite: isClipboardWriteSupported(),
    canRead: isClipboardReadSupported(),
    userAgent: navigator.userAgent,
    protocol: window.location.protocol,
    hostname: window.location.hostname,
    hasExecCommand: !!document.queryCommandSupported && document.queryCommandSupported('copy'),
    permissionsAPI: 'permissions' in navigator,
    permissionsPolicy: 'permissionsPolicy' in document || 'featurePolicy' in document
  };

  // Permissions API를 통한 클립보드 권한 확인 (비동기)
  if (info.permissionsAPI) {
    try {
      const permission = await navigator.permissions.query({ name: 'clipboard-write' as PermissionName });
      info.clipboardWritePermission = permission.state;
    } catch (error) {
      info.clipboardWritePermission = 'unknown';
      info.clipboardWriteError = error.message;
    }
  }

  // Feature Policy/Permissions Policy 확인
  if (document.featurePolicy) {
    try {
      info.clipboardWriteAllowed = document.featurePolicy.allowsFeature('clipboard-write');
    } catch {
      info.clipboardWriteAllowed = 'unknown';
    }
  } else if (document.permissionsPolicy) {
    try {
      info.clipboardWriteAllowed = document.permissionsPolicy.allowsFeature('clipboard-write');
    } catch {
      info.clipboardWriteAllowed = 'unknown';
    }
  }

  // 실제 테스트 (매우 짧은 텍스트로)
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText('test');
      info.actualClipboardTest = 'success';
    }
  } catch (error: any) {
    info.actualClipboardTest = 'failed';
    info.actualClipboardError = error.message;
  }

  console.log('🔍 클립보드 지원 상태 (상세):', info);
  return info;
}

// 페이지 포커스 시 클립보드 상태 재확인
if (typeof window !== 'undefined') {
  const handleFocus = () => {
    // 페이지가 다시 포커스되면 클립보드 상태 재확인
    resetClipboardAPICache();
  };

  const handleVisibilityChange = () => {
    if (!document.hidden) {
      resetClipboardAPICache();
    }
  };

  window.addEventListener('focus', handleFocus);
  document.addEventListener('visibilitychange', handleVisibilityChange);
}

/**
 * 클립보드 지원 상태를 동기적으로 확인하는 함수 (캐시 활용)
 */
export function getClipboardSupportLevel(): 'full' | 'partial' | 'none' {
  // 캐시된 값이 있으면 그에 따라 판단
  if (clipboardAPIAvailable === false) {
    // 클립보드 API가 사용 불가능한 것으로 확인됨
    if (document.queryCommandSupported && document.queryCommandSupported('copy')) {
      return 'partial';
    }
    return 'none';
  }
  
  if (clipboardAPIAvailable === true) {
    return 'full';
  }
  
  // 아직 체크하지 않은 경우 기본 체크
  if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
    // 실제로는 권한이 차단될 수 있으므로 'partial'로 보수적 판단
    return 'partial';
  }
  
  // execCommand fallback 지원
  if (document.queryCommandSupported && document.queryCommandSupported('copy')) {
    return 'partial';
  }
  
  // 아무것도 지원하지 않음
  return 'none';
}