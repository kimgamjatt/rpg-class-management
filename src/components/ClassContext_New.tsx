// ✨ 새로운 모듈화된 ClassContext - 2024년 12월 최적화 버전
import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { toast } from 'sonner@2.0.3';
import type { Student, Title, ClassInfo, ErrorState, Mission } from './contexts/CoreTypes';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from './contexts/StorageHelpers';
import { parseStudents, parseClassInfo, parseTitles } from './contexts/DataParsers';
import { awardRewards, calculateMissionRewards, calculateTitleRewards } from '../utils/rewardSystem';

// 🎯 Context 타입 정의
interface ClassContextType {
  // 🔥 데이터 상태
  students: Student[];
  setStudents: (students: Student[]) => void;
  notifications: any[];
  chatMessages: any[];
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  submissionMissionGroup: any;
  setSubmissionMissionGroup: (missionGroup: any) => void;
  selectedStudentForDashboard: string | null;
  setSelectedStudentForDashboard: (studentId: string | null) => void;
  titles: Title[];
  avatarShopItems: any[];
  praiseCardTemplates: any[];
  classInfo: ClassInfo;
  error: ErrorState;
  isLoading: boolean;
  
  // 🎯 미션 관리 함수들
  assignMission: (studentId: string, mission: Omit<Mission, "id" | "isCompleted" | "assignedDate">) => void;
  updateMission: (missionId: string, studentId: string, updates: Partial<Mission>) => void;
  deleteMission: (missionId: string, studentId: string) => void;
  deleteMissionByTitle: (missionTitle: string) => void;
  completeMission: (missionId: string, studentId: string, gradeLevel?: 'high' | 'medium' | 'low') => void;
  updateStudentMission: (studentId: string, missionId: string, updates: Partial<Mission>) => void;
  
  // 🎓 학생 관리 함수들
  updateStudent: (id: string, updates: Partial<Student>) => void;
  updateStudentData: (studentId: string, dataType: string, updates: any) => void;
  removeStudent: (studentId: string) => void;
  addStudent: (student: Omit<Student, 'id'>) => void;
  addStudentsBatch: (students: Omit<Student, 'id'>[]) => void;
  
  // 🏆 칭호 관리 함수들
  addTitle: (title: Omit<Title, "id" | "createdDate">) => void;
  updateTitle: (titleId: string, updates: Partial<Title>) => void;
  deleteTitle: (titleId: string) => void;
  checkAndAwardTitles: (studentId: string) => void;
  manualAwardTitle: (studentId: string, titleId: string, reason?: string) => void;
  
  // 🎮 챌린지 관리 함수들
  updateChallenge: (originalTitle: string, updatedMission: Partial<Mission>) => void;
  deleteChallenge: (challengeTitle: string) => void;
  
  // 🛒 상점 관련 함수들
  purchaseItem: (studentId: string, itemId: string, itemType: 'avatar' | 'coupon', price: number, currency: 'meso' | 'diamond') => boolean;
  
  // 🎉 칭찬카드 관련 함수들
  addPraiseCardTemplate: (template: any) => void;
  deletePraiseCardTemplate: (templateId: string) => void;
  
  // ⚙️ 기타 함수들
  addNotification: (notification: any) => void;
  updateClassInfo: (info: Partial<ClassInfo>) => void;
  clearError: () => void;
}

// Context 생성
const ClassContext = createContext<ClassContextType | undefined>(undefined);

// 🔥 커스텀 훅
export function useClass() {
  const context = useContext(ClassContext);
  if (!context) {
    console.error("❌ useClass hook은 ClassProvider 내부에서만 사용할 수 있습니다");
    throw new Error("useClass must be used within a ClassProvider");
  }
  return context;
}

// 🚀 메인 Provider 컴포넌트
export function ClassProvider({ children }: { children: ReactNode }) {
  // 🚀 상태 변수들 - 초기값을 단순화
  const [students, setStudents] = useState<Student[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [currentTab, setCurrentTab] = useState<string>("students");
  const [submissionMissionGroup, setSubmissionMissionGroup] = useState<any>(null);
  const [selectedStudentForDashboard, setSelectedStudentForDashboard] = useState<string | null>(null);
  const [titles, setTitles] = useState<Title[]>([]);
  const [avatarShopItems, setAvatarShopItems] = useState<any[]>([]);
  const [praiseCardTemplates, setPraiseCardTemplates] = useState<any[]>([]);
  const [classInfo, setClassInfo] = useState<ClassInfo>({
    schoolName: "학교명을 입력하세요",
    className: "학급명을 입력하세요",
    studentCount: 0,
    teacher: "선생님 성함을 입력하세요",
    createdAt: new Date()
  });
  const [error, setError] = useState<ErrorState>({ hasError: false });
  const [isLoading, setIsLoading] = useState(false);

  // 초기 데이터 로딩
  useEffect(() => {
    const loadInitialData = () => {
      try {
        setStudents(loadFromStorage(STORAGE_KEYS.STUDENTS, [], parseStudents));
        setNotifications(loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, []));
        setChatMessages(loadFromStorage(STORAGE_KEYS.CHAT_MESSAGES, []));
        setCurrentTab(loadFromStorage(STORAGE_KEYS.CURRENT_TAB, "students"));
        setSubmissionMissionGroup(loadFromStorage(STORAGE_KEYS.SUBMISSION_GROUP, null));
        setSelectedStudentForDashboard(loadFromStorage(STORAGE_KEYS.SELECTED_DASHBOARD, null));
        setTitles(loadFromStorage(STORAGE_KEYS.TITLES, [], parseTitles));
        setAvatarShopItems(loadFromStorage(STORAGE_KEYS.AVATAR_SHOP, []));
        setPraiseCardTemplates(loadFromStorage(STORAGE_KEYS.PRAISE_TEMPLATES, []));
        setClassInfo(loadFromStorage(STORAGE_KEYS.CLASS_INFO, {
          schoolName: "학교명을 입력하세요",
          className: "학급명을 입력하세요",
          studentCount: 0,
          teacher: "선생님 성함을 입력하세요",
          createdAt: new Date()
        }, parseClassInfo));
      } catch (error) {
        console.error('초기 데이터 로딩 실패:', error);
        setError({ hasError: true, type: 'general', message: '데이터 로딩에 실패했습니다' });
      }
    };

    loadInitialData();
  }, []);

  // 🔄 자동 저장 시스템 - 단순화
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.STUDENTS, students);
    if (students.length > 0) {
      window.dispatchEvent(new CustomEvent('studentsDataLoaded'));
    }
  }, [students]);

  useEffect(() => { saveToStorage(STORAGE_KEYS.CLASS_INFO, classInfo); }, [classInfo]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.TITLES, titles); }, [titles]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications); }, [notifications]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.AVATAR_SHOP, avatarShopItems); }, [avatarShopItems]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.PRAISE_TEMPLATES, praiseCardTemplates); }, [praiseCardTemplates]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, chatMessages); }, [chatMessages]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.CURRENT_TAB, currentTab); }, [currentTab]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.SUBMISSION_GROUP, submissionMissionGroup); }, [submissionMissionGroup]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.SELECTED_DASHBOARD, selectedStudentForDashboard); }, [selectedStudentForDashboard]);

  // 📅 간단한 백업 시스템
  const createAutoBackup = useCallback(() => {
    try {
      const backupData = {
        students, titles, avatarShopItems, praiseCardTemplates, classInfo,
        notifications, chatMessages, timestamp: new Date().toISOString(), version: '3.0'
      };
      saveToStorage(`rpg_class_backup_${Date.now()}`, backupData);
    } catch (error) {
      console.warn('자동 백업 실패:', error);
    }
  }, [students, titles, avatarShopItems, praiseCardTemplates, classInfo, notifications, chatMessages]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (students.length > 0) createAutoBackup();
    }, 10 * 60 * 1000); // 10분마다
    return () => clearInterval(interval);
  }, [createAutoBackup, students.length]);

  // 🔧 기본 함수들
  const updateClassInfo = useCallback((info: Partial<ClassInfo>) => {
    setClassInfo(prev => ({ ...prev, ...info }));
  }, []);

  const clearError = useCallback(() => {
    setError({ hasError: false });
  }, []);

  const addNotification = useCallback((notification: any) => {
    setNotifications(prev => [...prev, {
      ...notification,
      id: `notification-${Date.now()}`,
      timestamp: new Date(),
      isRead: false
    }]);
  }, []);

  const updateStudent = useCallback((id: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, ...updates } : student
    ));
  }, []);

  const updateStudentData = useCallback((studentId: string, dataType: string, updates: any) => {
    setStudents(prev => {
      const studentIndex = prev.findIndex(s => s.id === studentId);
      if (studentIndex === -1) return prev;

      const student = prev[studentIndex];
      const updatedStudent = dataType === 'personalData' ? {
        ...student,
        personalData: { ...student.personalData, ...updates }
      } : {
        ...student,
        [dataType]: updates
      };

      const newStudents = [...prev];
      newStudents[studentIndex] = updatedStudent;
      return newStudents;
    });
  }, []);

  // 👥 학생 관리 함수들
  const removeStudent = useCallback((studentId: string) => {
    setStudents(prev => prev.filter(student => student.id !== studentId));
    toast.success('학생이 삭제되었습니다.');
  }, []);

  const addStudent = useCallback((student: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...student,
      id: `student-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    setStudents(prev => [...prev, newStudent]);
    toast.success(`${newStudent.name} 학생이 추가되었습니다.`);
  }, []);

  const addStudentsBatch = useCallback((students: Omit<Student, 'id'>[]) => {
    const newStudents: Student[] = students.map(student => ({
      ...student,
      id: `student-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }));
    setStudents(prev => [...prev, ...newStudents]);
    toast.success(`${newStudents.length}명의 학생이 추가되었습니다.`);
  }, []);

  // 🏆 칭호 관리 함수들 - 단순화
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

  const manualAwardTitle = useCallback((studentId: string, titleId: string, reason?: string) => {
    const student = students.find(s => s.id === studentId);
    const title = titles.find(t => t.id === titleId);
    if (!student || !title) return;

    const hasTitle = student.personalData.titles?.some(t => t.titleId === titleId);
    if (hasTitle) return;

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
        titles: [...(student.personalData.titles || []), {
          titleId, title, awardedDate: new Date(), reason: reason || '수동 지급',
          isEquipped: student.personalData.titles?.length === 0
        }],
        equippedTitleId: student.personalData.titles?.length === 0 ? titleId : student.personalData.equippedTitleId
      }
    };

    awardRewards(updatedStudent, finalRewards, updateStudent);
    addNotification({
      type: "success", title: "칭호 획득!",
      message: `${student.name}님이 "${title.name}" 칭호를 획득했습니다! 🏆`
    });
  }, [students, titles, updateStudent, addNotification]);

  const checkAndAwardTitles = useCallback((studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const autoTitles = titles.filter(title => title.isAutoAward && title.isActive);
    autoTitles.forEach(title => {
      const hasTitle = student.personalData.titles?.some(t => t.titleId === title.id);
      if (hasTitle) return;

      // 간단한 조건 검사만 (레벨, 미션 수)
      let conditionMet = true;
      for (const condition of title.conditions) {
        if (condition.type === 'missionCount') {
          const completedMissions = student.personalData.missionHistory?.filter(m => m.isCompleted).length || 0;
          if (completedMissions < condition.target) conditionMet = false;
        } else if (condition.type === 'levelReached') {
          if (student.level < condition.target) conditionMet = false;
        }
        if (!conditionMet) break;
      }

      if (conditionMet) {
        manualAwardTitle(studentId, title.id, '자동 조건 달성');
      }
    });
  }, [students, titles, manualAwardTitle]);

  // 🎯 미션 관리 함수들 - 단순화
  const assignMission = useCallback((studentId: string, mission: Omit<Mission, "id" | "isCompleted" | "assignedDate">) => {
    setStudents(prev => {
      const studentIndex = prev.findIndex(s => s.id === studentId);
      if (studentIndex === -1) return prev;

      const newMission: Mission = {
        ...mission,
        id: `mission-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        isCompleted: false,
        assignedDate: new Date()
      };

      const updatedStudent = {
        ...prev[studentIndex],
        missions: [...prev[studentIndex].missions, newMission]
      };

      const newStudents = [...prev];
      newStudents[studentIndex] = updatedStudent;
      
      toast.success(`미션 "${newMission.title}"이 할당되었습니다.`);
      return newStudents;
    });
  }, []);

  const completeMission = useCallback((missionId: string, studentId: string, gradeLevel?: 'high' | 'medium' | 'low') => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const mission = student.missions.find(m => m.id === missionId);
    if (!mission || mission.isCompleted) return;

    const rewards = calculateMissionRewards(
      mission.type, gradeLevel,
      mission.expReward, mission.mesoReward || 0, mission.diamondReward || 0
    );

    const updatedMission = { ...mission, isCompleted: true, completedDate: new Date(), gradeLevel };
    const updatedStudent = {
      ...student,
      missions: student.missions.map(m => m.id === missionId ? updatedMission : m),
      personalData: {
        ...student.personalData,
        missionHistory: [...(student.personalData.missionHistory || []), updatedMission]
      }
    };

    awardRewards(updatedStudent, rewards, updateStudent);
    addNotification({
      type: "success", title: "미션 완료!",
      message: `"${mission.title}" 미션을 완료했습니다! 🎉`
    });

    setTimeout(() => checkAndAwardTitles(studentId), 100);
  }, [students, updateStudent, addNotification, checkAndAwardTitles]);

  const deleteMissionByTitle = useCallback((missionTitle: string) => {
    let deletedCount = 0;
    setStudents(prev => prev.map(student => ({
      ...student,
      missions: student.missions.filter(mission => {
        const shouldDelete = mission.title === missionTitle;
        if (shouldDelete) deletedCount++;
        return !shouldDelete;
      })
    })));

    if (deletedCount > 0) {
      toast.success(`"${missionTitle}" 미션이 ${deletedCount}명의 학생에게서 삭제되었습니다.`);
    }
  }, []);

  const updateMission = useCallback((missionId: string, studentId: string, updates: Partial<Mission>) => {
    setStudents(prev => prev.map(student => {
      if (student.id !== studentId) return student;
      return {
        ...student,
        missions: student.missions.map(mission => 
          mission.id === missionId ? { ...mission, ...updates } : mission
        )
      };
    }));
  }, []);

  const deleteMission = useCallback((missionId: string, studentId: string) => {
    setStudents(prev => prev.map(student => {
      if (student.id !== studentId) return student;
      return {
        ...student,
        missions: student.missions.filter(mission => mission.id !== missionId)
      };
    }));
    toast.success('미션이 삭제되었습니다.');
  }, []);

  const updateStudentMission = useCallback((studentId: string, missionId: string, updates: Partial<Mission>) => {
    updateMission(missionId, studentId, updates);
  }, [updateMission]);

  // 🎮 챌린지 관리 - 단순화
  const updateChallenge = useCallback((originalTitle: string, updatedMission: Partial<Mission>) => {
    setStudents(prev => prev.map(student => ({
      ...student,
      missions: student.missions.map(mission => 
        mission.title === originalTitle ? { ...mission, ...updatedMission } : mission
      )
    })));
  }, []);

  const deleteChallenge = useCallback((challengeTitle: string) => {
    deleteMissionByTitle(challengeTitle);
  }, [deleteMissionByTitle]);

  // 🛒 상점 관련 - 단순화
  const purchaseItem = useCallback((studentId: string, itemId: string, itemType: 'avatar' | 'coupon', price: number, currency: 'meso' | 'diamond'): boolean => {
    const student = students.find(s => s.id === studentId);
    if (!student) return false;

    const currentAmount = currency === 'meso' 
      ? (student.personalData?.wallet?.meso || student.meso || 0)
      : (student.personalData?.wallet?.diamond || student.diamond || 0);

    if (currentAmount < price) {
      toast.error('잔액이 부족합니다.');
      return false;
    }

    // 아이템 추가
    const updatedPersonalData = {
      ...student.personalData,
      ownedCharacterItems: itemType === 'avatar' 
        ? [...(student.personalData.ownedCharacterItems || []), itemId]
        : student.personalData.ownedCharacterItems,
      ownedCoupons: itemType === 'coupon'
        ? [...(student.personalData.ownedCoupons || []), itemId]
        : student.personalData.ownedCoupons,
      wallet: {
        ...student.personalData.wallet,
        [currency]: currentAmount - price
      }
    };

    updateStudentData(studentId, 'personalData', updatedPersonalData);
    toast.success('구매가 완료되었습니다!');
    return true;
  }, [students, updateStudentData]);

  // 🎉 칭찬카드 관련
  const addPraiseCardTemplate = useCallback((template: any) => {
    setPraiseCardTemplates(prev => [...prev, { ...template, id: `template-${Date.now()}` }]);
  }, []);

  const deletePraiseCardTemplate = useCallback((templateId: string) => {
    setPraiseCardTemplates(prev => prev.filter(template => template.id !== templateId));
  }, []);

  // Context 값 생성
  const contextValue: ClassContextType = {
    students, setStudents, notifications, chatMessages, currentTab, setCurrentTab,
    submissionMissionGroup, setSubmissionMissionGroup, selectedStudentForDashboard, setSelectedStudentForDashboard,
    titles, avatarShopItems, praiseCardTemplates, classInfo, error, isLoading,
    assignMission, updateMission, deleteMission, deleteMissionByTitle, completeMission, updateStudentMission,
    updateStudent, updateStudentData, removeStudent, addStudent, addStudentsBatch,
    addTitle, updateTitle, deleteTitle, checkAndAwardTitles, manualAwardTitle,
    updateChallenge, deleteChallenge, purchaseItem, addPraiseCardTemplate, deletePraiseCardTemplate,
    addNotification, updateClassInfo, clearError
  };

  return (
    <ClassContext.Provider value={contextValue}>
      {children}
    </ClassContext.Provider>
  );
}