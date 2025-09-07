// ✅ ClassContext 완전 수정 버전 - deleteMissionByTitle 함수 context value 추가 완료
import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { toast } from 'sonner@2.0.3';
import { DEFAULT_ITEMS } from './CharacterShopData';
import { awardRewards, calculateMissionRewards, calculatePraiseCardRewards, calculateTitleRewards } from '../utils/rewardSystem';

// 기본 캐릭터 이미지 - 제공받은 픽셀 아트 캐릭터
import baseCharacterImageAsset from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';
const baseCharacterImage = baseCharacterImageAsset;

export interface Mission {
  id: string;
  title: string;
  description: string;
  type: "completion" | "graded" | "stepwise";
  expReward: number;
  mesoReward: number;
  diamondReward: number;
  deadline?: Date;
  isCompleted: boolean;
  assignedDate: Date;
  completedDate?: Date;
  isRepeatable: boolean;
  isStudentCheckable: boolean;
  completionCount?: number;
  gradeLevel?: 'high' | 'medium' | 'low';
  relatedAbilities?: {
    intelligence: number;
    diligence: number;
    creativity: number;
    character: number;
    fitness: number;
    communication: number;
  };
  gradeRewards?: {
    high: { expReward: number; mesoReward: number; diamondReward: number };
    medium: { expReward: number; mesoReward: number; diamondReward: number };
    low: { expReward: number; mesoReward: number; diamondReward: number };
  };
  goals?: any[];
  currentGoalIndex?: number;
  completedGoals?: string[];
}

// Title related types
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

export interface Student {
  id: string;
  name: string;
  number?: number;
  level: number;
  experience: number;
  experienceToNext: number;
  meso: number;
  diamond: number;
  job: string;
  avatarUrl?: string;
  missions: Mission[];
  isSelected: boolean;
  abilities: {
    intelligence: number;
    diligence: number;
    creativity: number;
    character: number;
    fitness: number;
    communication: number;
  };
  personalData: {
    inventory: any[];
    praiseCards: any[];
    submissionHistory: any[];
    achievements: any[];
    personalStats: any;
    preferences: any;
    missionHistory: Mission[];
    titles: any[];
    equippedTitleId?: string;
    ownedCharacterItems: string[];
    characterEquipment: any;
    ownedCoupons: string[];
    savedAvatars?: any[];
    characterImage?: string;
    currentAvatarId?: string;
    wallet?: {
      meso: number;
      diamond: number;
      experience: number;
    };
  };
}

// ClassInfo interface
export interface ClassInfo {
  schoolName: string;
  className: string;
  studentCount: number;
  teacher: string;
  createdAt: Date;
}

// Error interface
export interface ErrorState {
  hasError: boolean;
  type?: 'validation' | 'network' | 'general';
  message?: string;
}

interface ClassContextType {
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
  assignMission: (studentId: string, mission: Omit<Mission, "id" | "isCompleted" | "assignedDate">) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  updateStudentData: (studentId: string, dataType: string, updates: any) => void;
  // Mission management functions
  updateMission: (missionId: string, studentId: string, updates: Partial<Mission>) => void;
  deleteMission: (missionId: string, studentId: string) => void;
  deleteMissionByTitle: (missionTitle: string) => void; // 제출 미션용
  completeMission: (missionId: string, studentId: string, gradeLevel?: 'high' | 'medium' | 'low') => void;
  updateStudentMission: (studentId: string, missionId: string, updates: Partial<Mission>) => void;
  // Challenge management functions
  updateChallenge: (originalTitle: string, updatedMission: Partial<Mission>) => void;
  deleteChallenge: (challengeTitle: string) => void;
  // Title related functions
  titles: Title[];
  addTitle: (title: Omit<Title, "id" | "createdDate">) => void;
  updateTitle: (titleId: string, updates: Partial<Title>) => void;
  deleteTitle: (titleId: string) => void;
  checkAndAwardTitles: (studentId: string) => void;
  manualAwardTitle: (studentId: string, titleId: string, reason?: string) => void;
  addNotification: (notification: any) => void;
  // Student management functions
  removeStudent: (studentId: string) => void;
  addStudent: (student: Omit<Student, 'id'>) => void;
  addStudentsBatch: (students: Omit<Student, 'id'>[]) => void;
  // Shop related
  purchaseItem: (studentId: string, itemId: string, itemType: 'avatar' | 'coupon', price: number, currency: 'meso' | 'diamond') => boolean;
  avatarShopItems: any[];
  // Praise card related functions
  praiseCardTemplates: any[];
  addPraiseCardTemplate: (template: any) => void;
  deletePraiseCardTemplate: (templateId: string) => void;
  // Class info and error handling
  classInfo: ClassInfo;
  updateClassInfo: (info: Partial<ClassInfo>) => void;
  error: ErrorState;
  clearError: () => void;
  isLoading: boolean;
  // 다른 필요한 함수들...
  [key: string]: any;
}

const ClassContext = createContext<ClassContextType | undefined>(undefined);

export function useClass() {
  const context = useContext(ClassContext);
  if (!context) {
    console.error("❌ useClass hook called outside of ClassProvider");
    console.error("Stack trace:", new Error().stack);
    throw new Error("useClass must be used within a ClassProvider");
  }
  return context;
}

export function ClassProvider({ children }: { children: ReactNode }) {
  // 🔒 강력한 데이터 지속성 시스템
  const STORAGE_KEYS = {
    STUDENTS: 'studentsData',
    CLASS_INFO: 'classInfo', 
    TITLES: 'titlesData',
    NOTIFICATIONS: 'notificationsData',
    AVATAR_SHOP: 'avatarShopItems',
    PRAISE_TEMPLATES: 'praiseCardTemplates',
    CHAT_MESSAGES: 'chatMessages',
    CURRENT_TAB: 'currentTab',
    SUBMISSION_GROUP: 'submissionMissionGroup',
    SELECTED_DASHBOARD: 'selectedStudentForDashboard'
  };

  // 🔧 안전한 로컬스토리지 로딩 함수
  const loadFromStorage = useCallback(<T extends any>(key: string, defaultValue: T, parser?: (data: any) => T): T => {
    try {
      const stored = localStorage.getItem(key);
      if (stored === null) {
        console.log(`📥 ${key}: 저장된 데이터 없음, 기본값 사용`);
        return defaultValue;
      }
      
      const parsed = JSON.parse(stored);
      const result = parser ? parser(parsed) : parsed;
      
      console.log(`📥 ${key} 성공적으로 로드됨:`, Array.isArray(result) ? `${result.length}개 항목` : typeof result);
      return result;
    } catch (error) {
      console.error(`❌ ${key} 로딩 실패:`, error);
      return defaultValue;
    }
  }, []);

  // 🔧 안전한 로컬스토리지 저장 함수
  const saveToStorage = useCallback((key: string, data: any): void => {
    try {
      // Date 객체를 문자열로 변환하는 안전한 JSON 직렬화
      const serializedData = JSON.stringify(data, (key, value) => {
        if (value instanceof Date) {
          return value.toISOString();
        }
        return value;
      });
      
      localStorage.setItem(key, serializedData);
      console.log(`💾 ${key} 성공적으로 저장됨:`, Array.isArray(data) ? `${data.length}개 항목` : typeof data);
    } catch (error) {
      console.error(`❌ ${key} 저장 실패:`, error);
      
      // 저장 공간 부족 시 오래된 백업 정리
      if (error.name === 'QuotaExceededError') {
        console.warn('📦 저장 공간 부족, 오래된 백업 정리 중...');
        try {
          // 오래된 백업들 삭제
          Object.keys(localStorage).forEach(storageKey => {
            if (storageKey.startsWith('rpg_class_backup_') || storageKey.startsWith('autobackup_')) {
              const timestamp = parseInt(storageKey.split('_').pop() || '0');
              const dayAgo = Date.now() - (24 * 60 * 60 * 1000); // 24시간 전
              if (timestamp < dayAgo) {
                localStorage.removeItem(storageKey);
                console.log(`🗑️ 오래된 백업 삭제: ${storageKey}`);
              }
            }
          });
          
          // 다시 저장 시도
          localStorage.setItem(key, serializedData);
          console.log(`💾 ${key} 재시도 성공`);
        } catch (retryError) {
          console.error(`❌ ${key} 재시도 실패:`, retryError);
        }
      }
    }
  }, []);

  // 🎯 Date 파싱 헬퍼
  const parseDate = (dateStr: string | Date): Date => {
    if (dateStr instanceof Date) return dateStr;
    return new Date(dateStr);
  };

  // 📊 데이터 파서들
  const parseStudents = useCallback((data: any[]): Student[] => {
    if (!Array.isArray(data)) return [];
    return data.map(student => ({
      ...student,
      missions: (student.missions || []).map((mission: any) => ({
        ...mission,
        assignedDate: parseDate(mission.assignedDate),
        completedDate: mission.completedDate ? parseDate(mission.completedDate) : undefined,
        deadline: mission.deadline ? parseDate(mission.deadline) : undefined
      }))
    }));
  }, []);

  const parseClassInfo = useCallback((data: any): ClassInfo => {
    if (!data) return {
      schoolName: "학교명을 입력하세요",
      className: "학급명을 입력하세요", 
      studentCount: 0,
      teacher: "선생님 성함을 입력하세요",
      createdAt: new Date()
    };
    return {
      ...data,
      createdAt: parseDate(data.createdAt)
    };
  }, []);

  const parseTitles = useCallback((data: any[]): Title[] => {
    if (!Array.isArray(data)) return [];
    return data.map(title => ({
      ...title,
      createdDate: parseDate(title.createdDate),
      limitedPeriod: title.limitedPeriod ? {
        ...title.limitedPeriod,
        startDate: parseDate(title.limitedPeriod.startDate),
        endDate: parseDate(title.limitedPeriod.endDate)
      } : undefined
    }));
  }, []);

  // 🚀 상태 변수들 - 강화된 초기값 로딩
  const [students, setStudents] = useState<Student[]>(() => 
    loadFromStorage(STORAGE_KEYS.STUDENTS, [], parseStudents)
  );
  const [notifications, setNotifications] = useState<any[]>(() => 
    loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, [])
  );
  const [chatMessages, setChatMessages] = useState<any[]>(() => 
    loadFromStorage(STORAGE_KEYS.CHAT_MESSAGES, [])
  );
  const [currentTab, setCurrentTab] = useState<string>(() => 
    loadFromStorage(STORAGE_KEYS.CURRENT_TAB, "students")
  );
  const [submissionMissionGroup, setSubmissionMissionGroup] = useState<any>(() => 
    loadFromStorage(STORAGE_KEYS.SUBMISSION_GROUP, null)
  );
  const [selectedStudentForDashboard, setSelectedStudentForDashboard] = useState<string | null>(() => 
    loadFromStorage(STORAGE_KEYS.SELECTED_DASHBOARD, null)
  );
  const [titles, setTitles] = useState<Title[]>(() => 
    loadFromStorage(STORAGE_KEYS.TITLES, [], parseTitles)
  );
  const [avatarShopItems, setAvatarShopItems] = useState<any[]>(() => 
    loadFromStorage(STORAGE_KEYS.AVATAR_SHOP, [])
  );
  const [praiseCardTemplates, setPraiseCardTemplates] = useState<any[]>(() => 
    loadFromStorage(STORAGE_KEYS.PRAISE_TEMPLATES, [])
  );
  
  // Class info state - 강화된 초기값 로딩
  const [classInfo, setClassInfo] = useState<ClassInfo>(() => 
    loadFromStorage(STORAGE_KEYS.CLASS_INFO, {
      schoolName: "학교명을 입력하세요",
      className: "학급명을 입력하세요",
      studentCount: 0,
      teacher: "선생님 성함을 입력하세요",
      createdAt: new Date()
    }, parseClassInfo)
  );
  
  // Error state
  const [error, setError] = useState<ErrorState>({
    hasError: false
  });
  
  // Loading state
  const [isLoading, setIsLoading] = useState(false);

  // 🔄 실시간 자동 저장 시스템
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.STUDENTS, students);
    
    // 학생 데이터가 로드되었음을 알리는 이벤트 발생 (학생 자동 로그인용)
    if (students.length > 0) {
      const event = new CustomEvent('studentsDataLoaded');
      window.dispatchEvent(event);
    }
  }, [students, saveToStorage]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CLASS_INFO, classInfo);
  }, [classInfo, saveToStorage]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TITLES, titles);
  }, [titles, saveToStorage]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }, [notifications, saveToStorage]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.AVATAR_SHOP, avatarShopItems);
  }, [avatarShopItems, saveToStorage]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PRAISE_TEMPLATES, praiseCardTemplates);
  }, [praiseCardTemplates, saveToStorage]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, chatMessages);
  }, [chatMessages, saveToStorage]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CURRENT_TAB, currentTab);
  }, [currentTab, saveToStorage]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SUBMISSION_GROUP, submissionMissionGroup);
  }, [submissionMissionGroup, saveToStorage]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SELECTED_DASHBOARD, selectedStudentForDashboard);
  }, [selectedStudentForDashboard, saveToStorage]);

  // Auto backup function - 강화된 백업 시스템
  const createAutoBackup = useCallback(() => {
    try {
      const backupData = {
        students,
        titles,
        avatarShopItems,
        praiseCardTemplates,
        classInfo,
        notifications,
        chatMessages,
        timestamp: new Date().toISOString(),
        version: '2.0' // 백업 버전 추가
      };
      
      // 메인 백업
      const backupKey = `rpg_class_backup_${Date.now()}`;
      saveToStorage(backupKey, backupData);
      
      // 최신 백업도 별도 저장 (빠른 복구용)
      saveToStorage('rpg_class_latest_backup', backupData);
      
      console.log('🔒 강화된 자동 백업 생성됨:', backupKey);
      
      // 오래된 백업 정리 (최근 5개만 유지)
      const allBackupKeys = Object.keys(localStorage)
        .filter(key => key.startsWith('rpg_class_backup_'))
        .sort()
        .reverse();
      
      if (allBackupKeys.length > 5) {
        allBackupKeys.slice(5).forEach(oldKey => {
          localStorage.removeItem(oldKey);
          console.log('🗑️ 오래된 백업 정리:', oldKey);
        });
      }
      
    } catch (error) {
      console.warn('자동 백업 생성 실패:', error);
    }
  }, [students, titles, avatarShopItems, praiseCardTemplates, classInfo, notifications, chatMessages, saveToStorage]);

  // 📅 정기 백업 (5분마다)
  useEffect(() => {
    const backupInterval = setInterval(() => {
      if (students.length > 0) { // 데이터가 있을 때만 백업
        createAutoBackup();
      }
    }, 5 * 60 * 1000); // 5분

    return () => clearInterval(backupInterval);
  }, [createAutoBackup, students.length]);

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

  // 알림 추가 함수
  const addNotification = useCallback((notification: any) => {
    const newNotification = {
      ...notification,
      id: `notification-${Date.now()}`,
      timestamp: new Date(),
      isRead: false
    };
    setNotifications(prev => [...prev, newNotification]);
  }, []);

  const updateStudent = useCallback((id: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, ...updates } : student
    ));
  }, []);

  const updateStudentData = useCallback((studentId: string, dataType: string, updates: any) => {
    try {
      setStudents(prevStudents => {
        const studentIndex = prevStudents.findIndex(s => s.id === studentId);
        if (studentIndex === -1) {
          console.error('학생을 찾을 수 없습니다:', studentId);
          return prevStudents;
        }

        const student = prevStudents[studentIndex];
        let updatedStudent;

        if (dataType === 'personalData') {
          updatedStudent = {
            ...student,
            personalData: {
              ...student.personalData,
              ...updates
            }
          };
        } else {
          updatedStudent = {
            ...student,
            [dataType]: updates
          };
        }

        const newStudents = [...prevStudents];
        newStudents[studentIndex] = updatedStudent;
        
        return newStudents;
      });
    } catch (error) {
      console.error('학생 데이터 업데이트 실패:', error);
    }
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

  // Title management functions - 먼저 정의 (checkAndAwardTitles가 다른 함수들보다 먼저 정의되어야 함)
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

  // 🏆 칭호 수동 지급 함수 - checkAndAwardTitles보다 먼저 정의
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

  // 🏆 칭호 자동 조건 검사 및 지급 - 이제 manualAwardTitle이 정의된 후에 정의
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

  // 🎯 미션 완료 처리 (이제 checkAndAwardTitles가 정의된 후에 정의)
  const completeMission = useCallback((missionId: string, studentId: string, gradeLevel?: 'high' | 'medium' | 'low') => {
    console.log('🎯 completeMission 시작:', { missionId, studentId, gradeLevel });
    
    const student = students.find(s => s.id === studentId);
    if (!student) {
      console.error('학생을 찾을 수 없습니다:', studentId);
      return;
    }

    const mission = student.missions.find(m => m.id === missionId);
    if (!mission) {
      console.error('미션을 찾을 수 없습니다:', missionId);
      return;
    }

    if (mission.isCompleted) {
      console.log('이미 완료된 미션입니다:', missionId);
      return;
    }

    // 보상 계산
    const rewards = calculateMissionRewards(
      mission.type,
      gradeLevel,
      mission.expReward,
      mission.mesoReward || 0,
      mission.diamondReward || 0
    );

    // 미션 완료 상태 업데이트
    const updatedMission = {
      ...mission,
      isCompleted: true,
      completedDate: new Date(),
      gradeLevel: gradeLevel
    };

    // 미션 히스토리에 추가
    const updatedMissionHistory = [...(student.personalData.missionHistory || []), updatedMission];

    const updatedStudent = {
      ...student,
      missions: student.missions.map(m => 
        m.id === missionId ? updatedMission : m
      ),
      personalData: {
        ...student.personalData,
        missionHistory: updatedMissionHistory
      }
    };

    // 보상 지급 (자동 레벨업 포함)
    awardRewards(updatedStudent, rewards, updateStudent);

    // 완료 알림
    addNotification({
      type: "success",
      title: "미션 완료!",
      message: `${student.name}님이 "${mission.title}" 미션을 완료했습니다! 🎉 (+${rewards.expReward} EXP, +${rewards.mesoReward} 메소)`
    });

    // 자동 칭호 검사
    setTimeout(() => {
      checkAndAwardTitles(studentId);
    }, 100);

    console.log('🎯 completeMission 완료');
  }, [students, updateStudent, addNotification, checkAndAwardTitles]);

  // 미션 할당 함수 - 핵심 기능
  const assignMission = useCallback((studentId: string, mission: Omit<Mission, "id" | "isCompleted" | "assignedDate">) => {
    console.log('🎯 assignMission 함수 실행 시작:', {
      studentId,
      missionTitle: mission.title,
      missionType: mission.type
    });

    try {
      setStudents(prevStudents => {
        const studentIndex = prevStudents.findIndex(s => s.id === studentId);
        if (studentIndex === -1) {
          console.error('❌ 학생을 찾을 수 없습니다:', studentId);
          toast.error('학생을 찾을 수 없습니다.');
          return prevStudents;
        }

        const student = prevStudents[studentIndex];
        
        // 새 미션 생성
        const newMission: Mission = {
          ...mission,
          id: `mission-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          isCompleted: false,
          assignedDate: new Date(),
          completionCount: mission.isRepeatable ? 0 : undefined
        };

        console.log('🆕 새 미션 생성됨:', {
          missionId: newMission.id,
          title: newMission.title,
          studentName: student.name,
          isCompleted: newMission.isCompleted,
          assignedDate: newMission.assignedDate
        });

        // 학생의 미션 배열에 추가
        const updatedStudent = {
          ...student,
          missions: [...student.missions, newMission]
        };

        const newStudents = [...prevStudents];
        newStudents[studentIndex] = updatedStudent;

        console.log('✅ 학생 미션 업데이트 완료:', {
          studentName: student.name,
          totalMissions: updatedStudent.missions.length,
          newMissionTitle: newMission.title
        });

        // 성공 메시지 표시
        toast.success(`${student.name}에게 미션 "${newMission.title}"이 할당되었습니다.`);

        return newStudents;
      });
    } catch (error) {
      console.error('❌ 미션 할당 중 오류 발생:', error);
      toast.error('미션 할당 중 오류가 발생했습니다.');
    }
  }, []);

  // 🗑️ 제목으로 미션 삭제 함수 (학습 미션 삭제용) - ✅ 핵심 수정 사항
  const deleteMissionByTitle = useCallback((missionTitle: string) => {
    console.log('🗑️ deleteMissionByTitle 시작:', missionTitle);
    
    let deletedCount = 0;
    
    setStudents(prevStudents => {
      return prevStudents.map(student => {
        const filteredMissions = student.missions.filter(mission => {
          const shouldDelete = mission.title === missionTitle;
          if (shouldDelete) {
            deletedCount++;
          }
          return !shouldDelete;
        });
        
        return {
          ...student,
          missions: filteredMissions
        };
      });
    });

    if (deletedCount > 0) {
      toast.success(`"${missionTitle}" 미션 ${deletedCount}개가 삭제되었습니다.`);
      console.log(`✅ deleteMissionByTitle 완료: ${deletedCount}개 삭제됨`);
    } else {
      toast.info(`"${missionTitle}" 미션을 찾을 수 없습니다.`);
      console.log(`ℹ️ deleteMissionByTitle: 삭제할 미션 없음`);
    }
  }, []);

  // 🗑️ 개별 미션 삭제 함수
  const deleteMission = useCallback((missionId: string, studentId: string) => {
    console.log('🗑️ deleteMission 시작:', { missionId, studentId });
    
    setStudents(prevStudents => {
      return prevStudents.map(student => {
        if (student.id !== studentId) return student;
        
        const filteredMissions = student.missions.filter(mission => mission.id !== missionId);
        
        return {
          ...student,
          missions: filteredMissions
        };
      });
    });

    toast.success('미션이 삭제되었습니다.');
    console.log('✅ deleteMission 완료');
  }, []);

  // 🔄 미션 업데이트 함수
  const updateMission = useCallback((missionId: string, studentId: string, updates: Partial<Mission>) => {
    console.log('🔄 updateMission 시작:', { missionId, studentId, updates });
    
    setStudents(prevStudents => {
      return prevStudents.map(student => {
        if (student.id !== studentId) return student;
        
        const updatedMissions = student.missions.map(mission => 
          mission.id === missionId ? { ...mission, ...updates } : mission
        );
        
        return {
          ...student,
          missions: updatedMissions
        };
      });
    });

    console.log('✅ updateMission 완료');
  }, []);

  // 🔄 학생별 미션 업데이트 함수
  const updateStudentMission = useCallback((studentId: string, missionId: string, updates: Partial<Mission>) => {
    console.log('🔄 updateStudentMission 시작:', { studentId, missionId, updates });
    
    setStudents(prevStudents => {
      return prevStudents.map(student => {
        if (student.id !== studentId) return student;
        
        const updatedMissions = student.missions.map(mission => 
          mission.id === missionId ? { ...mission, ...updates } : mission
        );
        
        return {
          ...student,
          missions: updatedMissions
        };
      });
    });

    console.log('✅ updateStudentMission 완료');
  }, []);

  // 🔄 챌린지 업데이트 함수
  const updateChallenge = useCallback((originalTitle: string, updatedMission: Partial<Mission>) => {
    console.log('🔄 updateChallenge 시작:', { originalTitle, updatedMission });
    
    setStudents(prevStudents => {
      return prevStudents.map(student => {
        const updatedMissions = student.missions.map(mission => 
          mission.title === originalTitle ? { ...mission, ...updatedMission } : mission
        );
        
        return {
          ...student,
          missions: updatedMissions
        };
      });
    });

    toast.success('챌린지가 업데이트되었습니다.');
    console.log('✅ updateChallenge 완료');
  }, []);

  // 🗑️ 챌린지 삭제 함수
  const deleteChallenge = useCallback((challengeTitle: string) => {
    console.log('🗑️ deleteChallenge 시작:', challengeTitle);
    
    let deletedCount = 0;
    
    setStudents(prevStudents => {
      return prevStudents.map(student => {
        const filteredMissions = student.missions.filter(mission => {
          const shouldDelete = mission.title === challengeTitle;
          if (shouldDelete) {
            deletedCount++;
          }
          return !shouldDelete;
        });
        
        return {
          ...student,
          missions: filteredMissions
        };
      });
    });

    if (deletedCount > 0) {
      toast.success(`"${challengeTitle}" 챌린지 ${deletedCount}개가 삭제되었습니다.`);
      console.log(`✅ deleteChallenge 완료: ${deletedCount}개 삭제됨`);
    } else {
      toast.info(`"${challengeTitle}" 챌린지를 찾을 수 없습니다.`);
      console.log(`ℹ️ deleteChallenge: 삭제할 챌린지 없음`);
    }
  }, []);

  // 🛒 상점 기능
  const purchaseItem = useCallback((studentId: string, itemId: string, itemType: 'avatar' | 'coupon', price: number, currency: 'meso' | 'diamond'): boolean => {
    console.log('🛒 purchaseItem 시작:', { studentId, itemId, itemType, price, currency });
    
    const student = students.find(s => s.id === studentId);
    if (!student) {
      toast.error('학생을 찾을 수 없습니다.');
      return false;
    }

    // 잔액 확인
    const currentBalance = currency === 'meso' ? student.meso : student.diamond;
    if (currentBalance < price) {
      toast.error(`${currency === 'meso' ? '메소' : '다이아'}가 부족합니다.`);
      return false;
    }

    // 이미 소유한 아이템인지 확인
    if (itemType === 'avatar' && student.personalData.ownedCharacterItems?.includes(itemId)) {
      toast.error('이미 소유한 아이템입니다.');
      return false;
    }

    if (itemType === 'coupon' && student.personalData.ownedCoupons?.includes(itemId)) {
      toast.error('이미 소유한 쿠폰입니다.');
      return false;
    }

    // 구매 처리
    const updatedStudent = {
      ...student,
      [currency]: currentBalance - price,
      personalData: {
        ...student.personalData,
        ...(itemType === 'avatar' ? {
          ownedCharacterItems: [...(student.personalData.ownedCharacterItems || []), itemId]
        } : {
          ownedCoupons: [...(student.personalData.ownedCoupons || []), itemId]
        })
      }
    };

    updateStudent(studentId, updatedStudent);
    
    toast.success(`${itemType === 'avatar' ? '아바타 아이템' : '쿠폰'}을 구매했습니다!`);
    console.log('✅ purchaseItem 완료');
    return true;
  }, [students, updateStudent]);

  // 🎨 칭찬 카드 템플릿 관리
  const addPraiseCardTemplate = useCallback((template: any) => {
    const newTemplate = {
      ...template,
      id: `template-${Date.now()}`,
      createdDate: new Date()
    };
    setPraiseCardTemplates(prev => [...prev, newTemplate]);
    toast.success('칭찬 카드 템플릿이 추가되었습니다.');
  }, []);

  const deletePraiseCardTemplate = useCallback((templateId: string) => {
    setPraiseCardTemplates(prev => prev.filter(template => template.id !== templateId));
    toast.success('칭찬 카드 템플릿이 삭제되었습니다.');
  }, []);

  // ✅ Context Value 반환 - deleteMissionByTitle 함수 포함
  const contextValue: ClassContextType = {
    // 상태 데이터
    students,
    setStudents,
    notifications,
    chatMessages,
    currentTab,
    setCurrentTab,
    submissionMissionGroup,
    setSubmissionMissionGroup,
    selectedStudentForDashboard,
    setSelectedStudentForDashboard,
    titles,
    avatarShopItems,
    praiseCardTemplates,
    classInfo,
    error,
    isLoading,

    // 학생 관리 함수들
    addStudent,
    addStudentsBatch,
    removeStudent,
    updateStudent,
    updateStudentData,

    // 미션 관리 함수들 - ✅ deleteMissionByTitle 포함
    assignMission,
    completeMission,
    updateMission,
    deleteMission,
    deleteMissionByTitle, // ✅ 핵심 수정 사항: context value에 추가
    updateStudentMission,

    // 챌린지 관리 함수들
    updateChallenge,
    deleteChallenge,

    // 칭호 관리 함수들
    addTitle,
    updateTitle,
    deleteTitle,
    checkAndAwardTitles,
    manualAwardTitle,

    // 알림 관리
    addNotification,

    // 상점 기능
    purchaseItem,

    // 칭찬 카드 템플릿 관리
    addPraiseCardTemplate,
    deletePraiseCardTemplate,

    // 기타 관리 함수들
    updateClassInfo,
    clearError
  };

  return (
    <ClassContext.Provider value={contextValue}>
      {children}
    </ClassContext.Provider>
  );
}