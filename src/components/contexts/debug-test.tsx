// Debug test file to check Context exports
import React from 'react';
import { AppProvider } from './AppProvider';
import { useStudent } from './StudentContext';
import { useUI } from './UIContext';

// Test component to verify Context is working
function TestComponent() {
  try {
    const student = useStudent();
    const ui = useUI();
    
    console.log('Context test successful:', {
      studentsCount: student.students.length,
      currentTab: ui.currentTab
    });
    
    return <div>Context test passed</div>;
  } catch (error) {
    console.error('Context test failed:', error);
    return <div>Context test failed</div>;
  }
}

// Export test provider
export function ContextTestProvider({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <TestComponent />
      {children}
    </AppProvider>
  );
}

export { AppProvider };