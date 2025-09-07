import { createContext, useContext, useState, ReactNode } from "react";

interface UIContextType {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  submissionMissionGroup: any;
  setSubmissionMissionGroup: (missionGroup: any) => void;
  selectedStudentForDashboard: string | null;
  setSelectedStudentForDashboard: (studentId: string | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export function useUI() {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error("useUI must be used within a UIProvider");
  }
  return context;
}

export function UIProvider({ children }: { children: ReactNode }) {
  const [currentTab, setCurrentTab] = useState<string>("students");
  const [submissionMissionGroup, setSubmissionMissionGroup] = useState<any>(null);
  const [selectedStudentForDashboard, setSelectedStudentForDashboard] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const value: UIContextType = {
    currentTab,
    setCurrentTab,
    submissionMissionGroup,
    setSubmissionMissionGroup,
    selectedStudentForDashboard,
    setSelectedStudentForDashboard,
    isLoading,
    setIsLoading
  };

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  );
}