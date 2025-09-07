import { ReactNode } from "react";
import { StudentProvider } from "./StudentContext";
import { UIProvider } from "./UIContext";
import { NotificationProvider } from "./NotificationContext";
import { ClassInfoProvider } from "./ClassInfoContext";
import { ShopProvider } from "./ShopContext";
import { TitleProvider } from "./TitleContext";

interface SimpleClassProviderProps {
  children: ReactNode;
}

// Full provider - should be equivalent to AppProvider
export function SimpleClassProvider({ children }: SimpleClassProviderProps) {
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
}