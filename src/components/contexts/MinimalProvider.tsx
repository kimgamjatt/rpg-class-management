import { ReactNode } from "react";

interface MinimalProviderProps {
  children: ReactNode;
}

// Minimal provider to test if the issue is with the provider chain
export function MinimalProvider({ children }: MinimalProviderProps) {
  return <>{children}</>;
}