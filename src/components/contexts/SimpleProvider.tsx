import { ReactNode } from "react";

// 단순한 Provider - 기존 코드와의 호환성을 위해
export function SimpleProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

// 기존 useClass hook을 임시로 제공
export function useClass() {
  throw new Error("Context system is being migrated. Please use individual context hooks.");
}