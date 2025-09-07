// Simple route utilities without external dependencies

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

// QR 코드 접근인지 확인 (QR 파라미터가 있을 때만)
export function isQRAccess(): boolean {
  const urlParams = new URLSearchParams(window.location.search);
  const studentId = urlParams.get('id');
  const token = urlParams.get('token');
  const pin = urlParams.get('pin');
  const qr = urlParams.get('qr');
  
  // QR 코드로만 접근한 경우만 true 반환 (URL path만으로는 QR 접근으로 간주하지 않음)
  return !!(studentId && (token || pin || qr));
}

// 현재 접근 방식 감지
export function getAccessType(): 'path' | 'qr' | 'direct' {
  const path = window.location.pathname;
  const urlParams = new URLSearchParams(window.location.search);
  const studentPathMatch = path.match(/^\/student\/([^\/\?#]+)/);
  const studentId = urlParams.get('id');
  const token = urlParams.get('token');
  const pin = urlParams.get('pin');
  const qr = urlParams.get('qr');
  
  if (studentPathMatch) {
    return 'path';
  } else if (studentId && (token || pin || qr)) {
    return 'qr';
  } else {
    return 'direct';
  }
}