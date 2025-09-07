// ✨ 새로운 모듈화된 ClassContext - 2024년 12월 최적화 버전
import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { toast } from 'sonner@2.0.3';
import type { Student, Title, ClassInfo, ErrorState, Mission } from './contexts/CoreTypes';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from './contexts/StorageHelpers';
import { parseStudents, parseClassInfo, parseTitles } from './contexts/DataParsers';
import { calculateMissionRewards, calculateTitleRewards } from '../utils/rewardSystem';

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
  updateSelectedTitles: (studentId: string, selectedTitleIds: string[]) => void;
  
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
  console.log('🏗️ ClassProvider 초기화 시작 - 칭호 기능 포함');
  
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
  
  // 🛡️ 칭호 기능 안정성 체크
  useEffect(() => {
    console.log('🛡️ 칭호 기능 안정성 체크:', {
      titles상태: Array.isArray(titles),
      titles길이: titles.length,
      저장키: STORAGE_KEYS.TITLES
    });
  }, [titles]);

  // 초기 데이터 로딩 - 칭호 디버깅 강화
  useEffect(() => {
    const loadInitialData = () => {
      try {
        console.log('📂 ClassContext 초기 데이터 로딩 시작');
        
        setStudents(loadFromStorage(STORAGE_KEYS.STUDENTS, [], parseStudents));
        setNotifications(loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, []));
        setChatMessages(loadFromStorage(STORAGE_KEYS.CHAT_MESSAGES, []));
        setCurrentTab(loadFromStorage(STORAGE_KEYS.CURRENT_TAB, "students"));
        setSubmissionMissionGroup(loadFromStorage(STORAGE_KEYS.SUBMISSION_GROUP, null));
        setSelectedStudentForDashboard(loadFromStorage(STORAGE_KEYS.SELECTED_DASHBOARD, null));
        
        // 칭호 로딩 특별 처리
        console.log('🏆 칭호 데이터 로딩 시작:', STORAGE_KEYS.TITLES);
        const loadedTitles = loadFromStorage(STORAGE_KEYS.TITLES, [], parseTitles);
        console.log('🏆 로딩된 칭호:', loadedTitles);
        setTitles(loadedTitles);
        
        setAvatarShopItems(loadFromStorage(STORAGE_KEYS.AVATAR_SHOP, []));
        setPraiseCardTemplates(loadFromStorage(STORAGE_KEYS.PRAISE_TEMPLATES, []));
        setClassInfo(loadFromStorage(STORAGE_KEYS.CLASS_INFO, {
          schoolName: "학교명을 입력하세요",
          className: "학급명을 입력하세요",
          studentCount: 0,
          teacher: "선생님 성함을 입력하세요",
          createdAt: new Date()
        }, parseClassInfo));
        
        console.log('✅ ClassContext 초기 데이터 로딩 완료');
      } catch (error) {
        console.error('❌ 초기 데이터 로딩 실패:', error);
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
  useEffect(() => { 
    console.log('💾 칭호 저장 시도:', {
      저장키: STORAGE_KEYS.TITLES,
      칭호수: titles.length,
      칭호목록: titles.map(t => ({ id: t.id, name: t.name }))
    });
    saveToStorage(STORAGE_KEYS.TITLES, titles); 
  }, [titles]);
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
    console.log('🔥🔥🔥 updateStudent 함수 호출됨!', { id, updates });
    
    setStudents(prev => prev.map(student => {
      if (student.id !== id) return student;
      
      const updatedStudent = { ...student, ...updates };
      
      console.log('🔍 updateStudent 처리 중:', {
        학생이름: student.name,
        업데이트내용: updates,
        경험치업데이트: updates.experience !== undefined,
        레벨업데이트: updates.level !== undefined
      });
      
      // 🎯 레벨업 다이아 자동 지급 시스템 - 확실한 버전
      if (updates.experience !== undefined || updates.level !== undefined) {
        console.log('💎 레벨업 체크 시작!');
        const oldLevel = student.level || 1;
        const newExperience = updates.experience !== undefined ? updates.experience : student.experience || 0;
        const newLevel = updates.level !== undefined ? updates.level : Math.floor(newExperience / 100) + 1;
        
        // 레벨업이 발생했는지 체크
        if (newLevel > oldLevel) {
          const levelsGained = newLevel - oldLevel;
          const diamondBonus = levelsGained * 100;
          
          console.log('🎉💎 레벨업 다이아 자동 지급!', {
            학생이름: student.name,
            이전레벨: oldLevel,
            새레벨: newLevel,
            레벨상승: levelsGained,
            지급다이아: diamondBonus,
            이전다이아: student.diamond || 0,
            새다이아: (student.diamond || 0) + diamondBonus
          });
          
          // 다이아 즉시 지급
          const currentDiamond = updatedStudent.personalData?.wallet?.diamond || updatedStudent.diamond || 0;
          const newDiamondAmount = currentDiamond + diamondBonus;
          
          updatedStudent.diamond = newDiamondAmount;
          updatedStudent.level = newLevel;
          updatedStudent.experience = newExperience;
          updatedStudent.experienceToNext = 100 - (newExperience % 100);
          
          // personalData 동기화
          updatedStudent.personalData = {
            ...updatedStudent.personalData,
            wallet: {
              ...updatedStudent.personalData?.wallet,
              diamond: newDiamondAmount,
              experience: newExperience
            },
            level: newLevel,
            experience: newExperience,
            experienceToNext: 100 - (newExperience % 100)
          };
          
          // 레벨업 알림
          setTimeout(() => {
            toast.success(`🎉 ${student.name} 레벨업!`, {
              description: `레벨 ${oldLevel} → ${newLevel}! 다이아 ${diamondBonus}개 획득!`,
              duration: 5000
            });
          }, 100);
          
          // 추가 알림
          setTimeout(() => {
            toast.success(`💎 레벨업 다이아 지급 완료!`, {
              description: `${student.name}님이 다이아 ${diamondBonus}개를 받았습니다! (총 ${newDiamondAmount}개)`,
              duration: 4000
            });
          }, 1000);
        }
      }
      
      return updatedStudent;
    }));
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

  // 🏆 칭호 관리 함수들 - 더욱 강화된 안정성 버전
  const addTitle = useCallback((title: Omit<Title, "id" | "createdDate">) => {
    console.log('🏆 addTitle 함수 호출됨:', JSON.stringify(title, null, 2));
    console.log('🏆 현재 titles 상태:', titles?.length || 0, '개');
    
    // 입력 검증
    if (!title || typeof title !== 'object') {
      console.error('❌ 잘못된 칭호 데이터:', title);
      throw new Error('유효하지 않은 칭호 데이터입니다');
    }
    
    if (!title.name || typeof title.name !== 'string' || title.name.trim() === '') {
      console.error('❌ 칭호 이름이 없거나 유효하지 않음:', title.name);
      throw new Error('칭호 이름은 필수입니다');
    }
    
    // 중복 칭호명 검사
    const isDuplicateName = titles.some(existingTitle => 
      existingTitle.name.trim().toLowerCase() === title.name.trim().toLowerCase()
    );
    
    if (isDuplicateName) {
      console.error('❌ 중복된 칭호 이름:', title.name);
      throw new Error(`"${title.name}" 칭호가 이미 존재합니다.`);
    }
    
    try {
      const newTitle: Title = {
        ...title,
        id: `title-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdDate: new Date()
      };
      
      console.log('🏆 새 ��호 생성됨:', JSON.stringify(newTitle, null, 2));
      
      setTitles(prev => {
        const currentTitles = Array.isArray(prev) ? prev : [];
        const updatedTitles = [...currentTitles, newTitle];
        
        console.log('🏆 칭호 목록 업데이트:', {
          이전: currentTitles.length,
          새로운: updatedTitles.length,
          추가된칭호: newTitle.name,
          추가된ID: newTitle.id,
          전체목록: updatedTitles.map(t => ({ id: t.id, name: t.name }))
        });
        
        // 즉시 localStorage에 저장 (동기식으로 강제 실행)
        try {
          const dataToSave = JSON.stringify(updatedTitles);
          localStorage.setItem(STORAGE_KEYS.TITLES, dataToSave);
          console.log('💾 칭호 즉시 저장 완료, 저장된 데이터 크기:', dataToSave.length);
          
          // 저장 확인
          const savedData = localStorage.getItem(STORAGE_KEYS.TITLES);
          const parsedSaved = JSON.parse(savedData || '[]');
          console.log('✅ 저장 확인:', {
            저장된개수: parsedSaved.length,
            새칭호포함: parsedSaved.some((t: any) => t.id === newTitle.id)
          });
        } catch (saveError) {
          console.error('❌ 칭호 즉시 저장 실패:', saveError);
          throw new Error('칭호 저장 중 오류가 발생했습니다.');
        }
        
        return updatedTitles;
      });
      
      // 생성 후 추가 디버깅
      setTimeout(() => {
        const currentTitles = JSON.parse(localStorage.getItem(STORAGE_KEYS.TITLES) || '[]');
        console.log('🏆 생성 후 localStorage 확인:', {
          저장키: STORAGE_KEYS.TITLES,
          로컬스토리지칭호수: currentTitles.length,
          새로생성된칭호포함여부: currentTitles.some((t: any) => t.id === newTitle.id),
          전체칭호목록: currentTitles.map((t: any) => ({ id: t.id, name: t.name }))
        });
      }, 200);
      
      // 성공 반환
      return newTitle;
      
    } catch (error) {
      console.error('❌ 칭호 생성 중 오류:', error);
      // toast 대신 throw로 에러를 상위에서 처리하도록 변경
      throw error;
    }
  }, [titles]); // titles 의존성 추가

  const updateTitle = useCallback((titleId: string, updates: Partial<Title>) => {
    console.log('📝 칭호 수정 시작:', { titleId, updates });
    
    setTitles(prev => {
      const updatedTitles = prev.map(title => 
        title.id === titleId ? { ...title, ...updates } : title
      );
      
      // localStorage에 즉시 저장
      try {
        const dataToSave = JSON.stringify(updatedTitles);
        localStorage.setItem(STORAGE_KEYS.TITLES, dataToSave);
        console.log('💾 칭호 수정 후 저장 완료');
      } catch (saveError) {
        console.error('❌ 칭호 수정 후 저장 실패:', saveError);
      }
      
      return updatedTitles;
    });
    
    toast.success('칭호가 업데이트되었습니다.');
  }, []);

  const deleteTitle = useCallback((titleId: string) => {
    console.log('🗑️ 칭호 삭제 시작:', titleId);
    
    setTitles(prev => {
      const updatedTitles = prev.filter(title => title.id !== titleId);
      
      // localStorage에 즉시 저장
      try {
        const dataToSave = JSON.stringify(updatedTitles);
        localStorage.setItem(STORAGE_KEYS.TITLES, dataToSave);
        console.log('💾 칭호 삭제 후 저장 완료');
      } catch (saveError) {
        console.error('❌ 칭호 삭제 후 저장 실패:', saveError);
      }
      
      return updatedTitles;
    });
    
    toast.success('칭호가 삭제되었습니다.');
  }, []);

  const manualAwardTitle = useCallback((studentId: string, titleId: string, reason?: string) => {
    const student = students.find(s => s.id === studentId);
    const title = titles.find(t => t.id === titleId);
    if (!student || !title) return;

    const hasTitle = student.personalData.titles?.some(t => t.titleId === titleId);
    if (hasTitle) return;

    console.log('🏆 칭호 지급 시작:', {
      학생: student.name,
      칭호: title.name,
      칭호경험치보상: title.expReward,
      칭호메소보상: title.mesoReward,
      희귀도: title.rarity
    });

    // 칭호 고유 보상과 희귀도 기본 보상을 합산
    const rareRewards = calculateTitleRewards(title.rarity);
    const finalRewards = {
      ...rareRewards,
      expReward: rareRewards.expReward + (title.expReward || 0),
      mesoReward: rareRewards.mesoReward + (title.mesoReward || 0),
      diamondReward: rareRewards.diamondReward + (title.diamondReward || 0)
    };

    console.log('🎁 최종 칭호 보상:', finalRewards);

    // 먼저 칭호 정보를 학생에게 추가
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

    // 칭호 보상 즉시 지급
    awardRewards(updatedStudent, finalRewards, updateStudent);
    
    addNotification({
      type: "success", title: "칭호 획득!",
      message: `${student.name}님이 "${title.name}" 칭호를 획득했습니다! 🏆 (EXP: +${finalRewards.expReward}, 메소: +${finalRewards.mesoReward})`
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
        console.log('🎯 자동 칭호 지급:', { 학생ID: studentId, 칭호: title.name });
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

    console.log('🎯 미션 완료 시작:', {
      학생: student.name,
      미션: mission.title,
      미션설정경험치: mission.expReward,
      미션설정메소: mission.mesoReward,
      미션설정다이아: mission.diamondReward,
      등급: gradeLevel,
      미션타입: mission.type
    });

    // 🔥 중요: 미션에서 설정한 보상을 그대로 사용 (multiplier 없이)
    let finalExpReward = mission.expReward || 0;
    let finalMesoReward = mission.mesoReward || 0;
    let finalDiamondReward = mission.diamondReward || 0;

    // 등급별 보너스만 적용 (기본 보상은 그대로 유지)
    if (mission.type === 'graded' && gradeLevel) {
      let bonusMultiplier = 0;
      switch (gradeLevel) {
        case 'high':
          bonusMultiplier = 0.5; // 50% 보너스
          break;
        case 'medium':
          bonusMultiplier = 0.2; // 20% 보너스
          break;
        case 'low':
          bonusMultiplier = 0; // 보너스 없음
          break;
      }
      
      const bonusExp = Math.round(finalExpReward * bonusMultiplier);
      const bonusMeso = Math.round(finalMesoReward * bonusMultiplier);
      
      finalExpReward += bonusExp;
      finalMesoReward += bonusMeso;
      
      console.log('📈 등급 보너스 적용:', {
        등급: gradeLevel,
        보너스배수: bonusMultiplier,
        보너스경험치: bonusExp,
        보너스메소: bonusMeso
      });
    }

    const rewards = {
      expReward: finalExpReward,
      mesoReward: finalMesoReward,
      diamondReward: finalDiamondReward,
      message: `미션 완료! ${gradeLevel ? `(${gradeLevel} 등급)` : ''}`,
      type: 'mission' as const
    };

    console.log('🎁 최종 미션 보상:', rewards);

    const updatedMission = { ...mission, isCompleted: true, completedDate: new Date(), gradeLevel };
    const updatedStudent = {
      ...student,
      missions: student.missions.map(m => m.id === missionId ? updatedMission : m),
      personalData: {
        ...student.personalData,
        missionHistory: [...(student.personalData.missionHistory || []), updatedMission]
      }
    };

    // 🎁 미션 보상 직접 적용 (updateStudent 호출로 레벨업 다이아 자동 지급)
    const finalUpdatedStudent = {
      ...updatedStudent,
      experience: (updatedStudent.experience || 0) + rewards.expReward,
      meso: (updatedStudent.personalData?.wallet?.meso || updatedStudent.meso || 0) + rewards.mesoReward,
      diamond: (updatedStudent.personalData?.wallet?.diamond || updatedStudent.diamond || 0) + rewards.diamondReward,
      personalData: {
        ...updatedStudent.personalData,
        wallet: {
          ...updatedStudent.personalData?.wallet,
          meso: (updatedStudent.personalData?.wallet?.meso || updatedStudent.meso || 0) + rewards.mesoReward,
          diamond: (updatedStudent.personalData?.wallet?.diamond || updatedStudent.diamond || 0) + rewards.diamondReward,
          experience: (updatedStudent.experience || 0) + rewards.expReward
        }
      }
    };
    
    // updateStudent 호출 (여기서 레벨업 다이아 자동 지급됨)
    updateStudent(studentId, finalUpdatedStudent);
    
    addNotification({
      type: "success", title: "미션 완료!",
      message: `"${mission.title}" 미션을 완료했습니다! 🎉 (EXP: +${rewards.expReward}, 메소: +${rewards.mesoReward})`
    });

    // 칭호 조건 체크는 약간의 딜레이 후 실행
    setTimeout(() => checkAndAwardTitles(studentId), 200);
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

  // 📅 칭호 선택 관리
  const updateSelectedTitles = useCallback((studentId: string, selectedTitleIds: string[]) => {
    // 최대 2개까지만 선택 가능
    const limitedSelectedTitles = selectedTitleIds.slice(0, 2);
    
    setStudents(prev => prev.map(student => {
      if (student.id === studentId) {
        return {
          ...student,
          personalData: {
            ...student.personalData,
            selectedTitles: limitedSelectedTitles
          }
        };
      }
      return student;
    }));
    
    toast.success(`선택된 칭호가 업데이트되었습니다! (${limitedSelectedTitles.length}/2)`);
  }, []);

  // Context 값 생성
  const contextValue: ClassContextType = {
    students, setStudents, notifications, chatMessages, currentTab, setCurrentTab,
    submissionMissionGroup, setSubmissionMissionGroup, selectedStudentForDashboard, setSelectedStudentForDashboard,
    titles, avatarShopItems, praiseCardTemplates, classInfo, error, isLoading,
    assignMission, updateMission, deleteMission, deleteMissionByTitle, completeMission, updateStudentMission,
    updateStudent, updateStudentData, removeStudent, addStudent, addStudentsBatch,
    addTitle, updateTitle, deleteTitle, checkAndAwardTitles, manualAwardTitle, updateSelectedTitles,
    updateChallenge, deleteChallenge, purchaseItem, addPraiseCardTemplate, deletePraiseCardTemplate,
    addNotification, updateClassInfo, clearError
  };

  return (
    <ClassContext.Provider value={contextValue}>
      {children}
    </ClassContext.Provider>
  );
}