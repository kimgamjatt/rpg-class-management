import { createContext, useContext, useState, ReactNode, useCallback } from "react";

export interface ClassInfo {
  schoolName: string;
  className: string;
  studentCount: number;
  teacher: string;
  createdAt: Date;
}

export interface ErrorState {
  hasError: boolean;
  type?: 'validation' | 'network' | 'general';
  message?: string;
}

interface ClassInfoContextType {
  classInfo: ClassInfo;
  updateClassInfo: (info: Partial<ClassInfo>) => void;
  error: ErrorState;
  clearError: () => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  chatMessages: any[];
  setChatMessages: (messages: any[]) => void;
}

const ClassInfoContext = createContext<ClassInfoContextType | undefined>(undefined);

export function useClassInfo() {
  const context = useContext(ClassInfoContext);
  if (!context) {
    throw new Error("useClassInfo must be used within a ClassInfoProvider");
  }
  return context;
}

export function ClassInfoProvider({ children }: { children: ReactNode }) {
  const [classInfo, setClassInfo] = useState<ClassInfo>({
    schoolName: "학교명을 입력하세요",
    className: "학급명을 입력하세요",
    studentCount: 0,
    teacher: "선생님 성함을 입력하세요",
    createdAt: new Date()
  });

  const [error, setError] = useState<ErrorState>({
    hasError: false
  });

  const [isLoading, setIsLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState<string>("students");
  const [chatMessages, setChatMessages] = useState<any[]>([]);

  // Class info update function - 로컬스토리지에도 저장
  const updateClassInfo = useCallback((info: Partial<ClassInfo>) => {
    const updatedInfo = { ...classInfo, ...info };
    setClassInfo(updatedInfo);
    localStorage.setItem('classInfo', JSON.stringify(updatedInfo));
    console.log('💾 학급 정보 저장됨:', updatedInfo);
  }, [classInfo]);

  // Clear error function
  const clearError = useCallback(() => {
    setError({ hasError: false });
  }, []);

  const value: ClassInfoContextType = {
    classInfo,
    updateClassInfo,
    error,
    clearError,
    isLoading,
    setIsLoading,
    currentTab,
    setCurrentTab,
    chatMessages,
    setChatMessages,
  };

  return (
    <ClassInfoContext.Provider value={value}>
      {children}
    </ClassInfoContext.Provider>
  );
}