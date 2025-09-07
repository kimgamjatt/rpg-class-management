import { ReactNode } from "react";
import { StudentProvider } from "./StudentContext";
import { UIProvider } from "./UIContext";
import { ShopProvider } from "./ShopContext";
import { NotificationProvider } from "./NotificationContext";
import { ClassInfoProvider } from "./ClassInfoContext";
import { TitleProvider } from "./TitleContext";

interface DirectProviderProps {
  children: ReactNode;
}

// Direct provider with static imports to avoid module loading issues
export function DirectProvider({ children }: DirectProviderProps) {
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