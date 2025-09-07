import { ReactNode } from "react";
import { ClassProvider as OriginalClassProvider, useClass as originalUseClass } from "../ClassContextFixed_NEW_clean_complete_fixed";

// 안전한 wrapper Provider
export function SafeClassProvider({ children }: { children: ReactNode }) {
  return (
    <OriginalClassProvider>
      {children}
    </OriginalClassProvider>
  );
}

// 안전한 useClass hook
export function useClass() {
  return originalUseClass();
}

// Export individual types for future migration
export type {
  Student,
  Mission, 
  Title,
  ClassInfo,
  ErrorState
} from "../ClassContextFixed_NEW_clean_complete_fixed";

// Alias for backward compatibility
export const AppProvider = SafeClassProvider;