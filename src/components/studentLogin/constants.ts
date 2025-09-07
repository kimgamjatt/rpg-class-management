// StudentLogin 관련 상수들
export const MOBILE_USER_AGENTS = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
export const LOCALHOST_HOSTS = ['localhost', '127.0.0.1'];
export const AUTO_LOGIN_DELAY = 200;
export const DATA_LOADING_TIMEOUT = 3000;

// PIN 생성 관련 상수
export const PIN_BASE = 1000;
export const PIN_LENGTH = 4;

// 디버그 메시지
export const DEBUG_MESSAGES = {
  QR_ACCESS_DETECTED: '📱 QR 코드로 모바일 접근 감지됨',
  AUTO_LOGIN_START: '=== 자동 로그인 시도 시작 ===',
  AUTO_LOGIN_END: '=== 자동 로그인 시도 종료 ===',
  TOKEN_SUCCESS: '🎉 토큰 매치! 로그인 성공',
  TOKEN_MISMATCH: '❌ 토큰 불일치',
  TOKEN_DECODE_FAIL: '❌ 토큰 디코딩 실패',
  PIN_SUCCESS: '🎉 PIN 매치! 로그인 성공',
  PIN_MISMATCH: '❌ PIN 불일치',
  STUDENT_FOUND: '✅ 학생 찾음',
  STUDENT_NOT_FOUND: '❌ 해당 ID의 학생을 찾을 수 없음',
  DATA_NOT_LOADED: '❌ 학생 데이터가 아직 로드되지 않음',
  NO_STUDENT_ID: '❌ studentId가 없어서 자동 로그인 불가',
  LOGIN_CHECK: '🔍 자동 로그인 체크',
  LOGIN_START_EMOJI: '🚀 자동 로그인 시작'
} as const;