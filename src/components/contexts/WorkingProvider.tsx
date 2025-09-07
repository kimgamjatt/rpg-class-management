/**
 * 작동하는 Context Provider 시스템
 * 복잡한 체인 없이 단순하고 안전한 구조
 */

// 원본 Context를 직접 재export (중간 단계 없음)
export { 
  ClassProvider,
  useClass,
  type Student,
  type Mission,
  type Title,
  type ClassInfo,
  type ErrorState
} from "../ClassContextFixed_NEW_clean_complete_fixed";

// 편의를 위한 별칭 - ClassProvider와 완전히 동일
import { ClassProvider } from "../ClassContextFixed_NEW_clean_complete_fixed";
export { ClassProvider as AppProvider };

// 향후 Context 분리를 위한 준비
export const CONTEXT_VERSION = "legacy-single-context";

/**
 * 사용법:
 * import { AppProvider, useClass } from './components/contexts/WorkingProvider';
 * 
 * 또는
 * 
 * import { ClassProvider, useClass } from './components/contexts/WorkingProvider';
 */