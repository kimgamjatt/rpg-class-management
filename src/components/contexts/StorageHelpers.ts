// 🗄️ 스토리지 관리 헬퍼 함수들

export const STORAGE_KEYS = {
  STUDENTS: 'studentsData',
  CLASS_INFO: 'classInfo',
  TITLES: 'titlesData',
  NOTIFICATIONS: 'notificationsData',
  AVATAR_SHOP: 'avatarShopItems',
  PRAISE_TEMPLATES: 'praiseCardTemplates',
  CHAT_MESSAGES: 'chatMessages',
  CURRENT_TAB: 'currentTab',
  SUBMISSION_GROUP: 'submissionMissionGroup',
  SELECTED_DASHBOARD: 'selectedStudentForDashboard'
} as const;

// 🔧 안전한 스토리지 로딩 함수
export function loadFromStorage<T>(key: string, defaultValue: T, parser?: (data: any) => T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) {
      console.log(`📥 ${key}: 저장된 데이터 없음, 기본값 사용`);
      return defaultValue;
    }
    
    const parsed = JSON.parse(stored);
    const result = parser ? parser(parsed) : parsed;
    
    console.log(`📥 ${key} 성공적으로 로드됨:`, Array.isArray(result) ? `${result.length}개 항목` : typeof result);
    return result;
  } catch (error) {
    console.error(`❌ ${key} 로딩 실패:`, error);
    return defaultValue;
  }
}

// 🔧 안전한 스토리지 저장 함수
export function saveToStorage(key: string, data: any): void {
  try {
    const serializedData = JSON.stringify(data, (key, value) => {
      if (value instanceof Date) {
        return value.toISOString();
      }
      return value;
    });
    
    localStorage.setItem(key, serializedData);
    console.log(`💾 ${key} 성공적으로 저장됨`);
  } catch (error) {
    console.error(`❌ ${key} 저장 실패:`, error);
    
    // 저장 공간 부족 시 오래된 백업 정리
    if (error.name === 'QuotaExceededError') {
      console.warn('📦 저장 공간 부족, 오래된 백업 정리 중...');
      try {
        Object.keys(localStorage).forEach(storageKey => {
          if (storageKey.startsWith('rpg_class_backup_') || storageKey.startsWith('autobackup_')) {
            const timestamp = parseInt(storageKey.split('_').pop() || '0');
            const dayAgo = Date.now() - (24 * 60 * 60 * 1000);
            if (timestamp < dayAgo) {
              localStorage.removeItem(storageKey);
              console.log(`🗑️ 오래된 백업 삭제: ${storageKey}`);
            }
          }
        });
        localStorage.setItem(key, serializedData);
        console.log(`💾 ${key} 재시도 성공`);
      } catch (retryError) {
        console.error(`❌ ${key} 재시도 실패:`, retryError);
      }
    }
  }
}

// 🎯 안전한 Date 파싱 헬퍼
export function parseDate(dateValue: any): Date | undefined {
  if (!dateValue) return undefined;
  
  // 이미 Date 객체인 경우
  if (dateValue instanceof Date) {
    return isNaN(dateValue.getTime()) ? undefined : dateValue;
  }
  
  // 문자열이나 숫자인 경우
  if (typeof dateValue === 'string' || typeof dateValue === 'number') {
    const parsed = new Date(dateValue);
    return isNaN(parsed.getTime()) ? undefined : parsed;
  }
  
  return undefined;
}