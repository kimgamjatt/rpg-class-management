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
  // 🚀 개시용 - 깨끗한 상태로 시작
  const createDefaultStudents = (): Student[] => [];

  // 상태 변수들 - 🚀 개시용 빈 배열로 시작
  const [students, setStudents] = useState<Student[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [currentTab, setCurrentTab] = useState<string>("students");
  const [submissionMissionGroup, setSubmissionMissionGroup] = useState<any>(null);
  const [selectedStudentForDashboard, setSelectedStudentForDashboard] = useState<string | null>(null);
  const [titles, setTitles] = useState<Title[]>([]);
  const [avatarShopItems, setAvatarShopItems] = useState<any[]>([]);
  const [praiseCardTemplates, setPraiseCardTemplates] = useState<any[]>([]);
  
  // Class info state - 🚀 개시용 초기 설정
  const [classInfo, setClassInfo] = useState<ClassInfo>({
    schoolName: "학교명을 입력하세요",
    className: "학급명을 입력하세요",
    studentCount: 0,
    teacher: "선생님 성함을 입력하세요",
    createdAt: new Date()
  });
  
  // Error state
  const [error, setError] = useState<ErrorState>({
    hasError: false
  });
  
  // Loading state
  const [isLoading, setIsLoading] = useState(false);

  // Auto backup function
  const createAutoBackup = useCallback(() => {
    try {
      const backupData = {
        students,
        titles,
        avatarShopItems,
        praiseCardTemplates,
        classInfo,
        timestamp: new Date().toISOString()
      };
      const backupKey = `rpg_class_backup_${Date.now()}`;
      localStorage.setItem(backupKey, JSON.stringify(backupData));
      console.log('🔒 자동 백업 생성됨:', backupKey);
    } catch (error) {
      console.warn('자동 백업 생성 실패:', error);
    }
  }, [students, titles, avatarShopItems, praiseCardTemplates, classInfo]);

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

  // 학생 데이터 로딩 및 저장
  useEffect(() => {
    console.log('🔄 ClassProvider 초기화 시작');
    
    const savedStudentsData = localStorage.getItem('studentsData');
    
    if (savedStudentsData) {
      try {
        const parsedStudents = JSON.parse(savedStudentsData);
        console.log('📚 기존 학생 데이터 로드됨:', parsedStudents.length, '명');
        setStudents(parsedStudents);
        
        setTimeout(() => {
          console.log('📊 기존 학생 데이터 로딩 완료 이벤트 발송');
          window.dispatchEvent(new CustomEvent('studentsDataLoaded', { 
            detail: { studentCount: parsedStudents.length } 
          }));
        }, 100);
      } catch (error) {
        console.error('❌ 기존 학생 데이터 파싱 오류:', error);
        // 🚀 개시용 - 빈 배열로 시작 (테스트 데이터 없음)
        const emptyStudents: Student[] = [];
        setStudents(emptyStudents);
        localStorage.setItem('studentsData', JSON.stringify(emptyStudents));
        
        setTimeout(() => {
          console.log('📊 깨끗한 상태로 시작 - 학생 데이터 없음');
          window.dispatchEvent(new CustomEvent('studentsDataLoaded', { 
            detail: { studentCount: 0 } 
          }));
        }, 100);
      }
    } else {
      console.log('🆕 깨끗한 상태로 새 시작 - 학생 데이터 없음');
      const emptyStudents: Student[] = [];
      setStudents(emptyStudents);
      localStorage.setItem('studentsData', JSON.stringify(emptyStudents));
      
      setTimeout(() => {
        console.log('📊 깨끗한 상태 데이터 로딩 완료 이벤트 발송');
        window.dispatchEvent(new CustomEvent('studentsDataLoaded', { 
          detail: { studentCount: 0 } 
        }));
      }, 100);
    }
  }, []);

  // 학생 데이터 변경 시 로컬 스토리지에 자동 저장 + 다중 저장소 백업
  useEffect(() => {
    console.log('💾 학생 데이터 로컬 스토리지 저장:', students.length, '명');
    const studentsDataString = JSON.stringify(students);
    
    // 기본 저장소에 저장
    localStorage.setItem('studentsData', studentsDataString);
    
    // 다중 저장소 백업 (세션 저장소에도 백업)
    try {
      sessionStorage.setItem('studentsData_backup', studentsDataString);
    } catch (error) {
      console.warn('세션 저장소 백업 실패:', error);
    }
    
    // IndexedDB에도 백업 (비동기)
    try {
      if ('indexedDB' in window) {
        const dbRequest = indexedDB.open('RPGClassDB', 1);
        dbRequest.onsuccess = () => {
          const db = dbRequest.result;
          if (db.objectStoreNames.contains('classData')) {
            const transaction = db.transaction(['classData'], 'readwrite');
            const store = transaction.objectStore('classData');
            store.put({
              id: 'studentsData',
              data: students,
              timestamp: new Date(),
              version: '1.0'
            });
          }
        };
      }
    } catch (error) {
      console.warn('IndexedDB 백업 실패:', error);
    }
    
    // 자동 백업 생성 (1시간마다)
    const lastAutoBackup = localStorage.getItem('lastAutoBackupTime');
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;
    
    if (!lastAutoBackup || now - parseInt(lastAutoBackup) > oneHour) {
      createAutoBackup();
      localStorage.setItem('lastAutoBackupTime', now.toString());
    }
  }, [students, createAutoBackup]);

  // titles를 localStorage에서 불러오기
  useEffect(() => {
    const savedTitles = localStorage.getItem('classTitles');
    if (savedTitles) {
      try {
        const parsedTitles = JSON.parse(savedTitles);
        console.log('🏆 기존 칭호 데이터 로드됨:', parsedTitles.length, '개');
        setTitles(parsedTitles);
      } catch (error) {
        console.error('Failed to parse saved titles:', error);
      }
    }
  }, []);

  // titles가 변경될 때마다 localStorage에 저장
  useEffect(() => {
    console.log('💾 칭호 데이터 저장:', titles.length, '개');
    localStorage.setItem('classTitles', JSON.stringify(titles));
  }, [titles]);

  // avatarShopItems를 localStorage에서 불러오기
  useEffect(() => {
    const savedShopItems = localStorage.getItem('avatarShopItems');
    if (savedShopItems) {
      try {
        const parsedItems = JSON.parse(savedShopItems);
        setAvatarShopItems(parsedItems);
      } catch (error) {
        console.error('Failed to parse saved shop items:', error);
      }
    }
  }, []);

  // avatarShopItems가 변경될 때마다 localStorage에 저장
  useEffect(() => {
    if (avatarShopItems.length > 0) {
      localStorage.setItem('avatarShopItems', JSON.stringify(avatarShopItems));
    }
  }, [avatarShopItems]);

  // praiseCardTemplates를 localStorage에서 불러오기
  useEffect(() => {
    const savedPraiseCards = localStorage.getItem('praiseCardTemplates');
    if (savedPraiseCards) {
      try {
        const parsedPraiseCards = JSON.parse(savedPraiseCards);
        console.log('💖 기존 칭찬카드 템플릿 로드됨:', parsedPraiseCards.length, '개');
        setPraiseCardTemplates(parsedPraiseCards);
      } catch (error) {
        console.error('Failed to parse saved praise card templates:', error);
      }
    }
  }, []);

  // praiseCardTemplates가 변경될 때마다 localStorage에 저장
  useEffect(() => {
    if (praiseCardTemplates.length > 0) {
      localStorage.setItem('praiseCardTemplates', JSON.stringify(praiseCardTemplates));
    } else {
      // 배열이 비어있어도 빈 배열로 저장 (삭제 반영)
      localStorage.setItem('praiseCardTemplates', JSON.stringify([]));
    }
  }, [praiseCardTemplates]);

  // classInfo를 localStorage에서 불러오기
  useEffect(() => {
    const savedClassInfo = localStorage.getItem('classInfo');
    if (savedClassInfo) {
      try {
        const parsedClassInfo = JSON.parse(savedClassInfo);
        console.log('🏫 기존 학급 정보 로드됨:', parsedClassInfo);
        setClassInfo({
          ...parsedClassInfo,
          createdAt: new Date(parsedClassInfo.createdAt) // Date 객체로 변환
        });
      } catch (error) {
        console.error('Failed to parse saved class info:', error);
      }
    }
  }, []);

  // classInfo가 변경될 때마다 localStorage에 저장
  useEffect(() => {
    console.log('💾 학급 정보 저장:', classInfo);
    localStorage.setItem('classInfo', JSON.stringify(classInfo));
  }, [classInfo]);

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

  // 🎯 학생 미션 업데이트 함수 (새로 추가)
  const updateStudentMission = useCallback((studentId: string, missionId: string, updates: Partial<Mission>) => {
    console.log('🔄 updateStudentMission 시작:', { studentId, missionId, updates });
    
    setStudents(prevStudents => {
      const studentIndex = prevStudents.findIndex(s => s.id === studentId);
      if (studentIndex === -1) {
        console.error('학생을 찾을 수 없습니다:', studentId);
        return prevStudents;
      }

      const student = prevStudents[studentIndex];
      const missionIndex = student.missions.findIndex(m => m.id === missionId);
      
      if (missionIndex === -1) {
        console.error('미션을 찾을 수 없습니다:', missionId);
        return prevStudents;
      }

      const updatedMissions = [...student.missions];
      updatedMissions[missionIndex] = {
        ...updatedMissions[missionIndex],
        ...updates
      };

      const updatedStudent = {
        ...student,
        missions: updatedMissions
      };

      const newStudents = [...prevStudents];
      newStudents[studentIndex] = updatedStudent;
      
      console.log('✅ 학생 미션 업데이트 완료');
      return newStudents;
    });
  }, []);

  // 🎯 미션 업데이트 함수
  const updateMission = useCallback((missionId: string, studentId: string, updates: Partial<Mission>) => {
    updateStudentMission(studentId, missionId, updates);
  }, [updateStudentMission]);

  // 🗑️ 미션 삭제 함수
  const deleteMission = useCallback((missionId: string, studentId: string) => {
    console.log('🗑️ deleteMission 시작:', { missionId, studentId });
    
    setStudents(prevStudents => {
      const studentIndex = prevStudents.findIndex(s => s.id === studentId);
      if (studentIndex === -1) {
        console.error('학생을 찾을 수 없습니다:', studentId);
        return prevStudents;
      }

      const student = prevStudents[studentIndex];
      const updatedMissions = student.missions.filter(m => m.id !== missionId);

      const updatedStudent = {
        ...student,
        missions: updatedMissions
      };

      const newStudents = [...prevStudents];
      newStudents[studentIndex] = updatedStudent;
      
      console.log('✅ 미션 삭제 완료');
      toast.success('미션이 삭제되었습니다.');
      return newStudents;
    });
  }, []);

  // 🗑️ 제목으로 미션 삭제 함수 (제출 미션용)
  const deleteMissionByTitle = useCallback((missionTitle: string) => {
    console.log('🗑️ deleteMissionByTitle 시작:', missionTitle);
    
    setStudents(prevStudents => {
      return prevStudents.map(student => ({
        ...student,
        missions: student.missions.filter(m => m.title !== missionTitle)
      }));
    });
    
    console.log('✅ 제목별 미션 삭제 완료');
    toast.success(`"${missionTitle}" 미션이 모든 학생에게서 삭제되었습니다.`);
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

  // 🎯 미션 완료 처리 (새로운 보상 시스템 통합)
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

  // 🏆 칭호 자동 조건 검사 및 지급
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

  // 칭찬카드 템플릿 추가 함수
  const addPraiseCardTemplate = useCallback((template: any) => {
    try {
      const newTemplate = {
        ...template,
        id: `praise-template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      };
      
      setPraiseCardTemplates(prev => [...prev, newTemplate]);
      console.log('💖 칭찬카드 템플릿 추가됨:', newTemplate.title);
      toast.success(`칭찬카드 템플릿 "${newTemplate.title}"이 추가되었습니다.`);
    } catch (error) {
      console.error('칭찬카드 템플릿 추가 실패:', error);
      toast.error('칭찬카드 템플릿 추가 중 오류가 발생했습니다.');
    }
  }, []);

  // 칭찬카드 템플릿 삭제 함수 - 강화된 버전
  const deletePraiseCardTemplate = useCallback((templateId: string) => {
    try {
      console.log('💖 칭찬카드 템플릿 삭제 시작:', templateId);
      
      setPraiseCardTemplates(prev => {
        const beforeLength = prev.length;
        const filtered = prev.filter(template => template.id !== templateId);
        const afterLength = filtered.length;
        
        console.log('💖 칭찬카드 템플릿 삭제 완료:', {
          templateId,
          삭제전: beforeLength,
          삭제후: afterLength,
          삭제됨: beforeLength - afterLength > 0
        });
        
        // 즉시 localStorage 업데이트
        localStorage.setItem('praiseCardTemplates', JSON.stringify(filtered));
        console.log('💖 localStorage 즉시 업데이트됨');
        
        return filtered;
      });
      
      toast.success('칭찬카드 템플릿이 삭제되었습니다.');
    } catch (error) {
      console.error('칭찬카드 템플릿 삭제 실패:', error);
      toast.error('칭찬카드 템플릿 삭제 중 오류가 발생했습니다.');
    }
  }, []);

  const purchaseItem = useCallback((studentId: string, itemId: string, itemType: 'avatar' | 'coupon', price: number, currency: 'meso' | 'diamond'): boolean => {
    try {
      let purchaseSuccess = false;
      
      setStudents(prevStudents => {
        const studentIndex = prevStudents.findIndex(s => s.id === studentId);
        if (studentIndex === -1) {
          toast.error('학생을 찾을 수 없습니다.');
          return prevStudents;
        }

        const student = prevStudents[studentIndex];

        // 이미 보유하고 있는지 확인
        if (student.personalData.ownedCharacterItems.includes(itemId)) {
          toast.error('이미 보유하고 있는 아이템입니다.');
          return prevStudents;
        }

        // 구매 가능한지 확인
        const currentMeso = student.personalData?.wallet?.meso || student.meso || 0;
        const currentDiamond = student.personalData?.wallet?.diamond || student.diamond || 0;
        const canAfford = currency === 'meso' ? currentMeso >= price : currentDiamond >= price;
        
        if (!canAfford) {
          toast.error(`${currency === 'meso' ? '메소' : '다이아'}가 부족합니다.`);
          return prevStudents;
        }

        // 구매 처리
        const updatedWallet = {
          ...student.personalData.wallet,
          meso: currency === 'meso' ? currentMeso - price : currentMeso,
          diamond: currency === 'diamond' ? currentDiamond - price : currentDiamond
        };
        
        const updatedStudent = {
          ...student,
          meso: updatedWallet.meso,
          diamond: updatedWallet.diamond,
          personalData: {
            ...student.personalData,
            wallet: updatedWallet,
            ownedCharacterItems: [...student.personalData.ownedCharacterItems, itemId]
          }
        };

        const newStudents = [...prevStudents];
        newStudents[studentIndex] = updatedStudent;
        
        purchaseSuccess = true;
        toast.success('아이템을 구매했습니다!');
        return newStudents;
      });
      
      return purchaseSuccess;
    } catch (error) {
      console.error('아이템 구매 실패:', error);
      toast.error('아이템 구매 중 오류가 발생했습니다.');
      return false;
    }
  }, []);

  const contextValue: ClassContextType = {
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
    assignMission,
    updateStudent,
    updateStudentData,
    updateMission,
    deleteMission,
    deleteMissionByTitle,
    completeMission,
    updateStudentMission,
    titles,
    addTitle,
    updateTitle,
    deleteTitle,
    checkAndAwardTitles,
    manualAwardTitle,
    addNotification,
    removeStudent,
    addStudent,
    addStudentsBatch,
    purchaseItem,
    avatarShopItems,
    praiseCardTemplates,
    addPraiseCardTemplate,
    deletePraiseCardTemplate,
    classInfo,
    updateClassInfo,
    error,
    clearError,
    isLoading
  };

  return (
    <ClassContext.Provider value={contextValue}>
      {children}
    </ClassContext.Provider>
  );
}