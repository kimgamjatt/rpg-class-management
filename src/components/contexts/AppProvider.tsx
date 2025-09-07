import { ReactNode, useEffect, useCallback } from "react";
import { StudentProvider, useStudents } from "./StudentContext";
import { MissionProvider } from "./MissionContext";
import { NotificationProvider, useNotifications } from "./NotificationContext";
import { TitleProvider } from "./TitleContext";
import { ShopProvider } from "./ShopContext";
import { ClassInfoProvider } from "./ClassInfoContext";

// 내부 Provider들을 연결하는 컴포넌트
function ConnectedProviders({ children }: { children: ReactNode }) {
  const studentContext = useStudents();
  const notificationContext = useNotifications();

  return (
    <TitleProvider
      students={studentContext.students}
      updateStudent={studentContext.updateStudent}
      addNotification={notificationContext.addNotification}
    >
      <MissionProvider
        students={studentContext.students}
        setStudents={studentContext.setStudents}
        updateStudent={studentContext.updateStudent}
        addNotification={notificationContext.addNotification}
      >
        <ShopProvider>
          {children}
        </ShopProvider>
      </MissionProvider>
    </TitleProvider>
  );
}

// 모든 Context를 조합하는 Provider
export function AppProvider({ children }: { children: ReactNode }) {
  // Auto backup function
  const createAutoBackup = useCallback(() => {
    try {
      const studentsData = localStorage.getItem('studentsData');
      const classInfo = localStorage.getItem('classInfo');
      const titles = localStorage.getItem('titles');
      const avatarShopItems = localStorage.getItem('avatarShopItems');
      const praiseCardTemplates = localStorage.getItem('praiseCardTemplates');
      
      if (studentsData || classInfo) {
        const backupData = {
          studentsData,
          classInfo,
          titles,
          avatarShopItems,
          praiseCardTemplates,
          timestamp: new Date().toISOString()
        };
        const backupKey = `rpg_class_backup_${Date.now()}`;
        localStorage.setItem(backupKey, JSON.stringify(backupData));
        console.log('🔒 자동 백업 생성됨:', backupKey);
      }
    } catch (error) {
      console.warn('자동 백업 생성 실패:', error);
    }
  }, []);

  // Auto backup every 30 minutes
  useEffect(() => {
    const interval = setInterval(createAutoBackup, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [createAutoBackup]);

  return (
    <ClassInfoProvider>
      <NotificationProvider>
        <StudentProvider>
          <ConnectedProviders>
            {children}
          </ConnectedProviders>
        </StudentProvider>
      </NotificationProvider>
    </ClassInfoProvider>
  );
}