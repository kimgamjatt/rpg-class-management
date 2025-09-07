import { useState, useCallback, useMemo } from 'react';
import { copyToClipboard as utilCopyToClipboard, ClipboardCopyOptions, getClipboardSupportLevel } from './clipboard';

export interface UseClipboardReturn {
  copy: (text: string, label?: string, options?: ClipboardCopyOptions) => Promise<boolean>;
  copied: boolean;
  isCopying: boolean;
  lastCopiedText: string;
  isSupported: boolean;
  supportLevel: 'full' | 'partial' | 'none';
  reset: () => void;
}

/**
 * 클립보드 복사를 위한 React 훅
 * 
 * @example
 * ```tsx
 * const { copy, copied, isCopying, isSupported } = useClipboard();
 * 
 * const handleCopy = () => {
 *   copy('복사할 텍스트', '라벨');
 * };
 * 
 * return (
 *   <button 
 *     onClick={handleCopy} 
 *     disabled={isCopying || !isSupported}
 *     className={copied ? 'clipboard-success' : ''}
 *   >
 *     {isCopying ? '복사 중...' : copied ? '복사됨!' : '복사하기'}
 *   </button>
 * );
 * ```
 */
export function useClipboard(resetDelay: number = 2000): UseClipboardReturn {
  const [copied, setCopied] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [lastCopiedText, setLastCopiedText] = useState('');
  
  // 클립보드 API 지원 여부 확인 (더 정확한 감지)
  const isSupported = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    
    // execCommand는 거의 모든 브라우저에서 지원되므로 이를 기준으로 판단
    const hasLegacyAPI = !!(document.queryCommandSupported && document.queryCommandSupported('copy'));
    
    // Modern API는 추가 보너스
    const hasModernAPI = !!(navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext);
    
    return hasModernAPI || hasLegacyAPI;
  }, []);

  const reset = useCallback(() => {
    setCopied(false);
    setLastCopiedText('');
  }, []);

  const copy = useCallback(async (
    text: string, 
    label: string = '텍스트',
    options: ClipboardCopyOptions = {}
  ): Promise<boolean> => {
    if (!text) return false;
    
    setIsCopying(true);
    setCopied(false);

    try {
      const success = await utilCopyToClipboard(text, label, {
        ...options,
        showToast: options.showToast !== false, // 기본값 true
        onSuccess: (copiedText, copiedLabel) => {
          setCopied(true);
          setLastCopiedText(copiedText);
          options.onSuccess?.(copiedText, copiedLabel);
        },
        onError: (error, failedText, failedLabel) => {
          setCopied(false);
          options.onError?.(error, failedText, failedLabel);
        }
      });

      // 지정된 시간 후 상태 리셋
      if (success && resetDelay > 0) {
        setTimeout(() => {
          setCopied(false);
        }, resetDelay);
      }

      return success;
    } finally {
      setIsCopying(false);
    }
  }, [resetDelay]);

  // 클립보드 지원 레벨 확인
  const supportLevel = useMemo(() => getClipboardSupportLevel(), []);

  return {
    copy,
    copied,
    isCopying,
    lastCopiedText,
    isSupported,
    supportLevel,
    reset
  };
}

/**
 * 간단한 클립보드 복사 훅 (토스트 없음)
 */
export function useClipboardSimple() {
  const [copied, setCopied] = useState(false);
  
  const copy = useCallback(async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return true;
    } catch {
      try {
        // Fallback
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        textArea.style.opacity = '0';
        
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        const success = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (success) {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
          return true;
        }
      } catch {
        // Silent fail
      }
    }
    return false;
  }, []);

  return { copy, copied };
}