import { useEffect, useState } from 'react';

interface RouteInfo {
  mode: 'teacher' | 'student-login' | 'student-app';
  studentId?: string;
  params?: Record<string, string>;
}

export function useRouter(): RouteInfo {
  const [routeInfo, setRouteInfo] = useState<RouteInfo>(() => parseCurrentRoute());

  function parseCurrentRoute(): RouteInfo {
    const path = window.location.pathname;
    const urlParams = new URLSearchParams(window.location.search);
    const studentId = urlParams.get('id');
    const token = urlParams.get('token');
    const pin = urlParams.get('pin');
    
    console.log('🔍 경로 파싱 중:', { path, studentId, hasToken: !!token, hasPin: !!pin });
    
    // 1. 개별 학생 경로 체크 (/student/[student-id]) - 더 관대한 패턴 적용
    const studentPathMatch = path.match(/^\/student\/([^\/\?#]+)/);
    if (studentPathMatch) {
      const pathStudentId = decodeURIComponent(studentPathMatch[1]);
      console.log('✅ 개별 학생 경로 감지:', pathStudentId);
      
      return {
        mode: 'student-login',
        studentId: pathStudentId,
        params: {
          token: token || '',
          pin: pin || ''
        }
      };
    }
    
    // 2. 파라미터 기반 QR 코드 접근
    if (studentId && (token || pin)) {
      console.log('✅ QR 파라미터 접근 감지:', studentId);
      
      return {
        mode: 'student-login',
        studentId,
        params: {
          token: token || '',
          pin: pin || ''
        }
      };
    }
    
    // 3. 기본 선생님 모드
    console.log('✅ 기본 선생님 모드');
    return {
      mode: 'teacher'
    };
  }

  useEffect(() => {
    const handleRouteChange = () => {
      console.log('🔄 라우트 변경 감지');
      const newRouteInfo = parseCurrentRoute();
      setRouteInfo(newRouteInfo);
    };

    // popstate 이벤트 (뒤로가기/앞으로가기)
    window.addEventListener('popstate', handleRouteChange);
    
    // pushState/replaceState 감지를 위한 커스텀 이벤트
    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;
    
    window.history.pushState = function(...args) {
      originalPushState.apply(window.history, args);
      setTimeout(handleRouteChange, 0);
    };
    
    window.history.replaceState = function(...args) {
      originalReplaceState.apply(window.history, args);
      setTimeout(handleRouteChange, 0);
    };

    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
    };
  }, []);

  return routeInfo;
}

// 학생 페이지로 네비게이션하는 헬퍼 함수
export function navigateToStudent(studentId: string) {
  const studentPath = `/student/${encodeURIComponent(studentId)}`;
  console.log('🚀 학생 페이지로 네비게이션:', studentPath);
  window.history.pushState({}, '', studentPath);
  
  // 커스텀 이벤트 발생
  window.dispatchEvent(new Event('popstate'));
}

// 선생님 페이지로 네비게이션
export function navigateToTeacher() {
  console.log('🚀 선생님 페이지로 네비게이션');
  window.history.pushState({}, '', '/');
  
  // 커스텀 이벤트 발생
  window.dispatchEvent(new Event('popstate'));
}

// URL에서 학생 ID 추출
export function getStudentIdFromUrl(): string | null {
  const path = window.location.pathname;
  const studentPathMatch = path.match(/^\/student\/([^\/\?#]+)/);
  
  if (studentPathMatch) {
    return decodeURIComponent(studentPathMatch[1]);
  }
  
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('id');
}

// QR 코드 접근인지 확인
export function isQRAccess(): boolean {
  const urlParams = new URLSearchParams(window.location.search);
  const path = window.location.pathname;
  const studentPathMatch = path.match(/^\/student\/([^\/\?#]+)/);
  const studentId = urlParams.get('id');
  const token = urlParams.get('token');
  const pin = urlParams.get('pin');
  
  return !!(studentPathMatch || (studentId && (token || pin)));
}

// 현재 접근 방식 감지
export function getAccessType(): 'path' | 'params' | 'direct' {
  const path = window.location.pathname;
  const urlParams = new URLSearchParams(window.location.search);
  const studentPathMatch = path.match(/^\/student\/([^\/\?#]+)/);
  const studentId = urlParams.get('id');
  const token = urlParams.get('token');
  const pin = urlParams.get('pin');
  
  if (studentPathMatch) {
    return 'path';
  } else if (studentId && (token || pin)) {
    return 'params';
  } else {
    return 'direct';
  }
}

// URL 유효성 검증
export function validateStudentUrl(url: string): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  try {
    const urlObj = new URL(url);
    const path = urlObj.pathname;
    const params = urlObj.searchParams;
    
    // 학생 경로 패턴 체크
    const studentPathMatch = path.match(/^\/student\/([^\/\?#]+)/);
    if (!studentPathMatch) {
      // 파라미터 기반 체크
      const studentId = params.get('id');
      if (!studentId) {
        errors.push('학생 ID가 없습니다');
      }
      
      const token = params.get('token');
      const pin = params.get('pin');
      if (!token && !pin) {
        errors.push('인증 정보(토큰 또는 PIN)가 없습니다');
      }
    } else {
      // 경로 기반 접근
      const studentId = decodeURIComponent(studentPathMatch[1]);
      if (!studentId || studentId.trim() === '') {
        errors.push('학생 ID가 유효하지 않습니다');
      }
    }
    
  } catch (error) {
    errors.push('URL 형식이 올바르지 않습니다');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// 브라우저 호환성 체크
export function getBrowserCompatibility(): {
  historyAPI: boolean;
  pushState: boolean;
  localStorage: boolean;
  sessionStorage: boolean;
  serviceWorker: boolean;
} {
  return {
    historyAPI: !!(window.history && window.history.pushState),
    pushState: typeof window.history.pushState === 'function',
    localStorage: typeof Storage !== 'undefined' && !!window.localStorage,
    sessionStorage: typeof Storage !== 'undefined' && !!window.sessionStorage,
    serviceWorker: 'serviceWorker' in navigator
  };
}

// 학생 URL 생성 헬퍼
export function generateStudentUrl(studentId: string, options?: {
  token?: string;
  pin?: string;
  includeQRParams?: boolean;
  baseUrl?: string;
}): string {
  const baseUrl = options?.baseUrl || window.location.origin;
  const path = `/student/${encodeURIComponent(studentId)}`;
  
  if (!options?.includeQRParams) {
    return `${baseUrl}${path}`;
  }
  
  const params = new URLSearchParams();
  if (options?.token) params.set('token', options.token);
  if (options?.pin) params.set('pin', options.pin);
  
  const queryString = params.toString();
  return `${baseUrl}${path}${queryString ? `?${queryString}` : ''}`;
}

// 404 처리를 위한 폴백 함수
export function handleNotFound(originalUrl?: string): void {
  console.log('🚨 404 처리:', originalUrl || window.location.href);
  
  // 학생 경로인지 확인
  const path = window.location.pathname;
  const studentPathMatch = path.match(/^\/student\/([^\/\?#]+)/);
  
  if (studentPathMatch) {
    console.log('🔧 학생 경로 404 복구 시도');
    // 학생 경로는 유지하되 파라미터 체크
    const urlParams = new URLSearchParams(window.location.search);
    const hasAuth = urlParams.get('token') || urlParams.get('pin');
    
    if (!hasAuth) {
      // 인증 정보가 없으면 기본값 추가
      urlParams.set('token', 'default-token');
      const newUrl = `${path}?${urlParams.toString()}`;
      window.history.replaceState({}, '', newUrl);
      console.log('🔧 기본 인증 정보 추가:', newUrl);
    }
  } else {
    // 학생 경로가 아니면 홈으로 리다이렉트
    console.log('🏠 홈으로 리다이렉트');
    window.history.replaceState({}, '', '/');
  }
}

// 페이지 로드 완료 후 URL 검증
export function validateCurrentUrl(): boolean {
  const url = window.location.href;
  const validation = validateStudentUrl(url);
  
  if (!validation.isValid) {
    console.warn('🚨 현재 URL 유효성 문제:', validation.errors);
    handleNotFound(url);
    return false;
  }
  
  return true;
}