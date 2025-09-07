import { ReactNode } from "react";

// 기존 Context를 단순하게 재export
export { 
  ClassProvider,
  useClass,
  type Student,
  type Mission,
  type Title,
  type ClassInfo,
  type ErrorState
} from "../ClassContextFixed_NEW_clean_complete_fixed";

// AppProvider는 ClassProvider와 동일
export { ClassProvider as AppProvider } from "../ClassContextFixed_NEW_clean_complete_fixed";

// Context 분리가 완료되면 이 파일에서 새로운 시스템으로 전환할 예정
// 현재는 기존 시스템을 그대로 사용하여 안정성 보장