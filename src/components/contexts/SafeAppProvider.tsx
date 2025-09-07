import { ReactNode } from "react";

interface SafeAppProviderProps {
  children: ReactNode;
}

// Safe provider that adds contexts one by one to identify issues
export function SafeAppProvider({ children }: SafeAppProviderProps) {
  try {
    // Import contexts dynamically to catch import errors
    const { UIProvider } = require('./UIContext');
    const { StudentProvider } = require('./StudentContext');
    const { NotificationProvider } = require('./NotificationContext');
    const { ClassInfoProvider } = require('./ClassInfoContext');
    const { ShopProvider } = require('./ShopContext');
    const { TitleProvider } = require('./TitleContext');
    
    return (
      <ClassInfoProvider>
        <UIProvider>
          <NotificationProvider>
            <TitleProvider>
              <ShopProvider>
                <StudentProvider>
                  {children}
                </StudentProvider>
              </ShopProvider>
            </TitleProvider>
          </NotificationProvider>
        </UIProvider>
      </ClassInfoProvider>
    );
  } catch (error) {
    console.error('SafeAppProvider error:', error);
    return (
      <div style={{ padding: '20px', backgroundColor: '#ffebee', border: '1px solid #f44336', borderRadius: '4px' }}>
        <h3>Context Provider Error</h3>
        <p>{String(error)}</p>
        <details>
          <summary>Stack Trace</summary>
          <pre>{error instanceof Error ? error.stack : 'No stack trace available'}</pre>
        </details>
      </div>
    );
  }
}