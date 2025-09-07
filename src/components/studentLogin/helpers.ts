import { PIN_BASE, LOCALHOST_HOSTS, MOBILE_USER_AGENTS } from './constants';

// PIN 생성 함수 (학생 번호 기반)
export const generatePin = (studentNumber: number): string => {
  return (PIN_BASE + studentNumber).toString();
};

// 실제 배포 URL 가져오기
export const getBaseUrl = (): string => {
  if (LOCALHOST_HOSTS.includes(window.location.hostname)) {
    console.warn('개발 환경에서는 QR 코드가 외부에서 접근되지 않습니다.');
    return `${window.location.protocol}//${window.location.host}`;
  }
  return `${window.location.protocol}//${window.location.host}`;
};

// QR 코드 URL 생성 (SPA 호환 방식) - 개선된 버전
export const generateQRUrl = (studentId: string, pin: string): string => {
  const baseUrl = getBaseUrl();
  
  try {
    const tokenData = `${studentId}:${pin}`;
    console.log('🔗 QR URL 생성:', { studentId, pin, tokenData });
    
    // Base64 인코딩을 더 안전하게 처리
    const token = btoa(tokenData).replace(/[+/=]/g, (match) => {
      return { '+': '-', '/': '_', '=': '' }[match] || match;
    });
    
    // SPA 호환 방식: 쿼리 파라미터 사용 (더 안정적)
    const params = new URLSearchParams();
    params.set('mode', 'student');
    params.set('id', studentId);
    params.set('token', token);
    params.set('pin', pin);
    params.set('qr', '1'); // QR 접근 표시
    params.set('mobile', '1'); // 모바일 최적화 표시
    
    const url = `${baseUrl}/?${params.toString()}`;
    console.log('✅ 생성된 SPA 호환 QR URL:', url);
    
    // 토큰 검증 테스트
    try {
      const testToken = addBase64Padding(token);
      const testDecoded = atob(testToken);
      console.log('🧪 토큰 검증 테스트:', { original: tokenData, decoded: testDecoded, match: testDecoded === tokenData });
    } catch (testError) {
      console.warn('⚠️ 토큰 검증 테스트 실패:', testError);
    }
    
    // 백업 URL들도 로그에 출력 (디버깅용)
    const legacyUrl = `${baseUrl}/student/${encodeURIComponent(studentId)}?token=${token}`;
    const hashUrl = `${baseUrl}/#student?id=${encodeURIComponent(studentId)}&token=${token}`;
    const simpleUrl = `${baseUrl}/?mode=student&id=${encodeURIComponent(studentId)}`;
    console.log('📋 백업 URL들:');
    console.log('  - 기존 경로 방식:', legacyUrl);
    console.log('  - 해시 방식:', hashUrl);
    console.log('  - 단순 파라미터:', simpleUrl);
    
    return url;
  } catch (error) {
    console.error('❌ QR URL 생성 실패:', error);
    // 오류 시 단순 파라미터 방식 URL 반환
    const fallbackUrl = `${baseUrl}/?mode=student&id=${encodeURIComponent(studentId)}`;
    console.log('🔄 폴백 URL 사용:', fallbackUrl);
    return fallbackUrl;
  }
};

// 모바일 기기 감지
export const isMobileDevice = (): boolean => {
  return MOBILE_USER_AGENTS.test(navigator.userAgent);
};

// 개발 환경 감지
export const isLocalhost = (): boolean => {
  return LOCALHOST_HOSTS.includes(window.location.hostname);
};

// Base64 패딩 추가
export const addBase64Padding = (token: string): string => {
  let paddedToken = token.replace(/[-_]/g, (match) => {
    return { '-': '+', '_': '/' }[match] || match;
  });
  
  // 패딩 추가
  while (paddedToken.length % 4) {
    paddedToken += '=';
  }
  
  return paddedToken;
};

// URL 파라미터 가져오기 (경로 기반 및 파라미터 기반 모두 지원)
export const getURLParams = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const path = window.location.pathname;
  
  // 1. 개별 학생 경로에서 학생 ID 추출 (/student/[student-id]) - 더 관대한 패턴 적용
  const studentPathMatch = path.match(/^\/student\/([^\/\?#]+)/);
  const pathStudentId = studentPathMatch ? decodeURIComponent(studentPathMatch[1]) : '';
  
  // 2. 기존 파라미터에서 학생 ID 추출
  const paramStudentId = decodeURIComponent(urlParams.get('id') || '');
  
  // 경로 기반 우선, 없으면 파라미터 기반 사용
  const studentId = pathStudentId || paramStudentId;
  
  console.log('🔍 URL 파라미터 추출:', {
    fullUrl: window.location.href,
    path,
    search: window.location.search,
    pathStudentId,
    paramStudentId,
    finalStudentId: studentId,
    token: urlParams.get('token'),
    pin: urlParams.get('pin'),
    mode: urlParams.get('mode'),
    timestamp: new Date().toISOString()
  });
  
  return {
    studentId,
    pathStudentId, // 개별 경로에서 추출된 ID
    paramStudentId, // 파라미터에서 추출된 ID
    token: urlParams.get('token'),
    pin: urlParams.get('pin'),
    mode: urlParams.get('mode'),
    isPathBased: !!pathStudentId, // 경로 기반 접근인지 여부
    fullUrl: window.location.href,
    path,
    search: window.location.search
  };
};

// QR 코드 접근 확인 (경로 기반 및 파라미터 기반 모두 지원) - 개선된 버전
export const isQRAccess = (params?: ReturnType<typeof getURLParams>): boolean => {
  const urlParams = params || getURLParams();
  
  // 1. 개별 학생 경로 접근 확인 (토큰/PIN 있음)
  if (urlParams.pathStudentId && (urlParams.token || urlParams.pin)) {
    console.log('✅ 개별 경로 기반 QR 접근 확인됨 (인증 포함):', urlParams.pathStudentId);
    return true;
  }
  
  // 2. 기존 파라미터 기반 접근 확인
  if (urlParams.paramStudentId && (urlParams.token || urlParams.pin)) {
    console.log('✅ 파라미터 기반 QR 접근 확인됨:', urlParams.paramStudentId);
    return true;
  }
  
  // 3. 개별 경로 접근만으로도 QR 접근으로 간주 (토큰/PIN 없어도) - 가장 중요!
  if (urlParams.pathStudentId) {
    console.log('✅ 개별 경로 접근 확인됨 (자동 로그인 허용):', urlParams.pathStudentId);
    return true;
  }
  
  // 4. 모바일 기기에서 학생 모드 접근도 QR 접근으로 간주
  if (urlParams.mode === 'student' && urlParams.studentId && isMobileDevice()) {
    console.log('✅ 모바일 학생 모드 접근 확인됨:', urlParams.studentId);
    return true;
  }
  
  return false;
};

// 디버그 정보 생성
export const generateDebugInfo = (params: ReturnType<typeof getURLParams>, studentsLength: number): string => {
  return `URL 체크: 경로ID=${params.pathStudentId}, 파라미터ID=${params.paramStudentId}, 최종ID=${params.studentId}, 토큰=${!!params.token}, PIN=${!!params.pin}, 경로기반=${params.isPathBased}, 학생수=${studentsLength}`;
};