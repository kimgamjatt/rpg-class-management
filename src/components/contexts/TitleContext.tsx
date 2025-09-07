import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { toast } from 'sonner@2.0.3';
import { calculateTitleRewards, awardRewards } from '../../utils/rewardSystem';
// Note: 순환 참조를 피하기 위해 직접적인 context 의존성 제거

export interface TitleCondition {
  type: "missionCount" | "levelReached" | "specificMission" | "consecutiveDays" | "challengeComplete";
  target: number | string;
  operator?: ">=" | "=" | ">";
  additionalData?: any;
}

export interface Title {
  id: string;
  name: string;
  description: string;
  emoji: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  category: "learning" | "character" | "special";
  conditions: TitleCondition[];
  conditionDescription?: string;
  isActive: boolean;
  isAutoAward: boolean;
  isLimited: boolean;
  limitedPeriod?: {
    startDate: Date;
    endDate: Date;
    eventName: string;
  };
  createdDate: Date;
  expReward?: number;
  mesoReward?: number;
}

interface TitleContextType {
  titles: Title[];
  addTitle: (title: Omit<Title, "id" | "createdDate">) => void;
  updateTitle: (titleId: string, updates: Partial<Title>) => void;
  deleteTitle: (titleId: string) => void;
  checkAndAwardTitles: (studentId: string) => void;
  manualAwardTitle: (studentId: string, titleId: string, reason?: string) => void;
}

const TitleContext = createContext<TitleContextType | undefined>(undefined);

export function useTitles() {
  const context = useContext(TitleContext);
  if (!context) {
    throw new Error("useTitles must be used within a TitleProvider");
  }
  return context;
}

interface TitleProviderProps {
  children: ReactNode;
  students: any[];
  updateStudent: (id: string, updates: any) => void;
  addNotification: (notification: any) => void;
}

export function TitleProvider({ children, students, updateStudent, addNotification }: TitleProviderProps) {
  const [titles, setTitles] = useState<Title[]>([]);

  const addTitle = useCallback((title: Omit<Title, "id" | "createdDate">) => {
    const newTitle: Title = {
      ...title,
      id: `title-${Date.now()}`,
      createdDate: new Date()
    };
    
    setTitles(prev => [...prev, newTitle]);
    toast.success(`칭호 "${newTitle.name}"이 생성되었습니다.`);
  }, []);

  const updateTitle = useCallback((titleId: string, updates: Partial<Title>) => {
    setTitles(prev => prev.map(title => 
      title.id === titleId ? { ...title, ...updates } : title
    ));
    toast.success('칭호가 업데이트되었습니다.');
  }, []);

  const deleteTitle = useCallback((titleId: string) => {
    setTitles(prev => prev.filter(title => title.id !== titleId));
    toast.success('칭호가 삭제되었습니다.');
  }, []);

  // 칭호 수동 지급 함수
  const manualAwardTitle = useCallback((studentId: string, titleId: string, reason?: string) => {
    console.log('👑 manualAwardTitle 시작:', { studentId, titleId, reason });
    
    const student = students.find(s => s.id === studentId);
    const title = titles.find(t => t.id === titleId);
    
    if (!student || !title) return;

    // 이미 보유한 칭호인지 확인
    const hasTitle = student.personalData.titles?.some(t => t.titleId === titleId);
    if (hasTitle) return;

    // 칭호 지급
    const newTitleRecord = {
      titleId: titleId,
      title: title,
      awardedDate: new Date(),
      reason: reason || '수동 지급',
      isEquipped: student.personalData.titles?.length === 0 // 첫 번째 칭호는 자동 장착
    };

    // 칭호 보상 계산 및 지급
    const rewards = calculateTitleRewards(title.rarity);
    const finalRewards = {
      ...rewards,
      expReward: rewards.expReward + (title.expReward || 0),
      mesoReward: rewards.mesoReward + (title.mesoReward || 0)
    };

    const updatedStudent = {
      ...student,
      personalData: {
        ...student.personalData,
        titles: [...(student.personalData.titles || []), newTitleRecord],
        equippedTitleId: student.personalData.titles?.length === 0 ? titleId : student.personalData.equippedTitleId
      }
    };

    // 보상 지급
    awardRewards(updatedStudent, finalRewards, updateStudent);

    addNotification({
      type: "success",
      title: "칭호 획득!",
      message: `${student.name}님이 "${title.name}" 칭호를 획득했습니다! 🏆 (+${finalRewards.expReward} EXP, +${finalRewards.mesoReward} 메소)`
    });
  }, [students, titles, updateStudent, addNotification]);

  // 칭호 자동 조건 검사 및 지급
  const checkAndAwardTitles = useCallback((studentId: string) => {
    console.log('👑 checkAndAwardTitles 시작:', studentId);
    
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    // 자동 지급 칭호들만 체크
    const autoTitles = titles.filter(title => title.isAutoAward && title.isActive);
    
    autoTitles.forEach(title => {
      // 이미 보유한 칭호는 건너뛰기
      const hasTitle = student.personalData.titles?.some(t => t.titleId === title.id);
      if (hasTitle) return;

      // 조건 검사
      let conditionMet = true;
      
      for (const condition of title.conditions) {
        switch (condition.type) {
          case 'missionCount':
            const completedMissions = student.personalData.missionHistory?.filter(m => m.isCompleted).length || 0;
            const operator = condition.operator || '>=';
            if (operator === '>=' && completedMissions < condition.target) conditionMet = false;
            if (operator === '>' && completedMissions <= condition.target) conditionMet = false;
            if (operator === '=' && completedMissions !== condition.target) conditionMet = false;
            break;
            
          case 'levelReached':
            const operator2 = condition.operator || '>=';
            if (operator2 === '>=' && student.level < condition.target) conditionMet = false;
            if (operator2 === '>' && student.level <= condition.target) conditionMet = false;
            if (operator2 === '=' && student.level !== condition.target) conditionMet = false;
            break;
            
          default:
            conditionMet = false;
        }
        
        if (!conditionMet) break;
      }

      // 조건을 만족하면 칭호 지급
      if (conditionMet) {
        manualAwardTitle(studentId, title.id, '자동 조건 달성');
      }
    });
  }, [students, titles, manualAwardTitle]);

  const value: TitleContextType = {
    titles,
    addTitle,
    updateTitle,
    deleteTitle,
    checkAndAwardTitles,
    manualAwardTitle,
  };

  return (
    <TitleContext.Provider value={value}>
      {children}
    </TitleContext.Provider>
  );
}