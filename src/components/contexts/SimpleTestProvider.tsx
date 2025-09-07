import { ReactNode } from "react";

interface SimpleTestProviderProps {
  children: ReactNode;
}

// Minimal test provider to verify basic functionality
export function SimpleTestProvider({ children }: SimpleTestProviderProps) {
  console.log('SimpleTestProvider rendering');
  return (
    <div data-testid="simple-test-provider">
      {children}
    </div>
  );
}