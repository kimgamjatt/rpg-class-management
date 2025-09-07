/**
 * 레거시 호환성 모듈
 * 기존 ClassContext와 새로운 분리된 Context 시스템 사이의 다리 역할
 */

// 기존 시스템을 그대로 재export
export { 
  ClassProvider, 
  useClass,
  type Student,
  type Mission,
  type Title,
  type ClassInfo,
  type ErrorState
} from "../ClassContextFixed_NEW_clean_complete_fixed";

// 새로운 이름으로도 사용 가능
export { ClassProvider as AppProvider } from "../ClassContextFixed_NEW_clean_complete_fixed";

// 향후 마이그레이션을 위한 타입 별칭
export type AppContextType = ReturnType<typeof useClass>;

/**
 * Context Migration Guide:
 * 
 * 현재 상태: 모든 기능이 하나의 큰 Context에 있음
 * 향후 계획: 점진적으로 작은 Context들로 분리
 * 
 * 사용법:
 * import { useClass, AppProvider } from './contexts/LegacyCompat';
 */