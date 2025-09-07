import { ReactNode } from "react";

interface TestProviderProps {
  children: ReactNode;
}

// Simple test provider to verify basic functionality
export function TestProvider({ children }: TestProviderProps) {
  return <div data-testid="test-provider">{children}</div>;
}

// Test individual context imports
export function TestContextImports() {
  try {
    // Test each import individually
    const { StudentProvider } = require('./StudentContext');
    const { UIProvider } = require('./UIContext'); 
    const { ShopProvider } = require('./ShopContext');
    const { NotificationProvider } = require('./NotificationContext');
    const { ClassInfoProvider } = require('./ClassInfoContext');
    const { TitleProvider } = require('./TitleContext');

    console.log('Context import test results:', {
      StudentProvider: !!StudentProvider,
      UIProvider: !!UIProvider,
      ShopProvider: !!ShopProvider,
      NotificationProvider: !!NotificationProvider,
      ClassInfoProvider: !!ClassInfoProvider,
      TitleProvider: !!TitleProvider
    });

    return (
      <div>
        <p>StudentProvider: {StudentProvider ? '✓' : '✗'}</p>
        <p>UIProvider: {UIProvider ? '✓' : '✗'}</p>
        <p>ShopProvider: {ShopProvider ? '✓' : '✗'}</p>
        <p>NotificationProvider: {NotificationProvider ? '✓' : '✗'}</p>
        <p>ClassInfoProvider: {ClassInfoProvider ? '✓' : '✗'}</p>
        <p>TitleProvider: {TitleProvider ? '✓' : '✗'}</p>
      </div>
    );
  } catch (error) {
    return <div>Import error: {String(error)}</div>;
  }
}