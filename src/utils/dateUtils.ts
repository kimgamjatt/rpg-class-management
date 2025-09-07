// 🗓️ 안전한 날짜 처리 유틸리티 함수들

/**
 * 안전하게 날짜를 변환하는 함수
 * @param dateValue - Date 객체, 문자열, 또는 null/undefined
 * @returns 유효한 Date 객체 또는 null
 */
export function safeParseDate(dateValue: any): Date | null {
  if (!dateValue) return null;
  
  // 이미 Date 객체인 경우
  if (dateValue instanceof Date) {
    return isNaN(dateValue.getTime()) ? null : dateValue;
  }
  
  // 문자열이나 숫자인 경우
  if (typeof dateValue === 'string' || typeof dateValue === 'number') {
    const parsed = new Date(dateValue);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
  
  return null;
}

/**
 * 안전하게 날짜를 로케일 문자열로 변환
 * @param dateValue - Date 객체, 문자열, 또는 null/undefined
 * @param locale - 로케일 (기본: 'ko-KR')
 * @param options - 날짜 형식 옵션
 * @returns 형식화된 날짜 문자열 또는 기본값
 */
export function safeToLocaleDateString(
  dateValue: any, 
  locale: string = 'ko-KR',
  options?: Intl.DateTimeFormatOptions,
  fallback: string = '날짜 없음'
): string {
  const date = safeParseDate(dateValue);
  
  if (!date) return fallback;
  
  try {
    return date.toLocaleDateString(locale, options);
  } catch (error) {
    console.warn('날짜 변환 오류:', error);
    return fallback;
  }
}

/**
 * 안전하게 날짜와 시간을 로케일 문자열로 변환
 * @param dateValue - Date 객체, 문자열, 또는 null/undefined
 * @param locale - 로케일 (기본: 'ko-KR')
 * @param options - 날짜 시간 형식 옵션
 * @returns 형식화된 날짜 시간 문자열 또는 기본값
 */
export function safeToLocaleString(
  dateValue: any,
  locale: string = 'ko-KR',
  options?: Intl.DateTimeFormatOptions,
  fallback: string = '날짜 없음'
): string {
  const date = safeParseDate(dateValue);
  
  if (!date) return fallback;
  
  try {
    return date.toLocaleString(locale, options);
  } catch (error) {
    console.warn('날짜 시간 변환 오류:', error);
    return fallback;
  }
}

/**
 * 상대적 시간 표시 (예: "3일 전")
 * @param dateValue - Date 객체, 문자열, 또는 null/undefined
 * @returns 상대적 시간 문자열
 */
export function safeRelativeTimeString(dateValue: any): string {
  const date = safeParseDate(dateValue);
  
  if (!date) return '시간 미상';
  
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  
  if (diffDays > 0) {
    return `${diffDays}일 전`;
  } else if (diffHours > 0) {
    return `${diffHours}시간 전`;
  } else if (diffMinutes > 0) {
    return `${diffMinutes}분 전`;
  } else {
    return '방금 전';
  }
}

/**
 * 날짜 유효성 검사
 * @param dateValue - 검사할 날짜 값
 * @returns 유효한 날짜인지 여부
 */
export function isValidDate(dateValue: any): boolean {
  return safeParseDate(dateValue) !== null;
}

/**
 * 날짜를 ISO 문자열로 안전하게 변환
 * @param dateValue - Date 객체, 문자열, 또는 null/undefined
 * @returns ISO 문자열 또는 null
 */
export function safeToISOString(dateValue: any): string | null {
  const date = safeParseDate(dateValue);
  
  if (!date) return null;
  
  try {
    return date.toISOString();
  } catch (error) {
    console.warn('ISO 문자열 변환 오류:', error);
    return null;
  }
}