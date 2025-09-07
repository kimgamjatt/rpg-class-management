import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { toast } from 'sonner@2.0.3';
import { DEFAULT_ITEMS } from './CharacterShopData';

// 기본 캐릭터 이미지 - 제공받은 픽셀 아트 캐릭터
import baseCharacterImageAsset from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';
const baseCharacterImage = baseCharacterImageAsset;

// 캐릭터 아이템 인터페이스 (CharacterAvatar.tsx와 동일)
export interface CharacterItem {
  id: string;
  name: string;
  type: 'hair' | 'face' | 'clothes' | 'shoes' | 'accessory' | 'pet';
  imageUrl: string;
  price: number;
  currency: 'meso' | 'diamond';
  layer: number;
  description?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

// 캐릭터 장착 정보
export interface CharacterEquipment {
  hair?: string;
  face?: string;
  clothes?: string;
  shoes?: string;
  accessory?: string;
  pet?: string;
}

export interface ChallengeGoal {
  id: string;
  title: string;
  expReward: number;
  mesoReward: number;
}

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
  goals?: ChallengeGoal[];
  currentGoalIndex?: number;
  completedGoals?: string[];
}

export interface StudentItem {
  id: string;
  name: string;
  type: "equipment" | "accessory" | "consumable" | "special";
  description: string;
  iconUrl?: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  effects?: {
    expBonus?: number;
    mesoBonus?: number;
    abilityBonus?: Partial<Student["abilities"]>;
  };
  obtainedDate: Date;
  isEquipped?: boolean;
}

export interface PraiseCard {
  id: string;
  title: string;
  description: string;
  category: "academic" | "character" | "creativity" | "cooperation" | "leadership";
  rarity: "bronze" | "silver" | "gold" | "diamond";
  iconUrl?: string;
  givenBy: string;
  givenDate: Date;
  message?: string;
}

export interface SubmissionRecord {
  id: string;
  missionId: string;
  missionTitle: string;
  submittedFiles: string[];
  submittedImages: string[];
  comment: string;
  submittedDate: Date;
  feedback?: string;
  grade?: "excellent" | "good" | "satisfactory" | "needs_improvement";
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: "mission" | "level" | "social" | "creative" | "academic";
  iconUrl?: string;
  unlockedDate: Date;
  progress: number;
  maxProgress: number;
}

export interface PersonalStats {
  totalMissionsCompleted: number;
  totalExpEarned: number;
  totalMesoEarned: number;
  totalDiamondEarned: number;
  levelUpCount: number;
  praiseCardsReceived: number;
  submissionsCount: number;
  perfectAttendanceDays: number;
  joinDate: Date;
  lastActiveDate: Date;
  favoriteSubject?: string;
  strongestAbility?: keyof Student["abilities"];
}

// 칭호 조건 타입
export interface TitleCondition {
  type: "missionCount" | "levelReached" | "specificMission" | "consecutiveDays" | "challengeComplete";
  target: number | string; // 목표값 또는 특정 미션 ID
  operator?: ">=" | "=" | ">"; // 비교 연산자
  additionalData?: any; // 추가 데이터 (미션 타입 등)
}

// 칭호 인터페이스
export interface Title {
  id: string;
  name: string;
  description: string;
  emoji: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  category: "learning" | "character" | "special"; // 카테고리 추가
  conditions: TitleCondition[];
  conditionDescription?: string; // 수동 지급용 조건 설명
  isActive: boolean;
  isAutoAward: boolean; // 자동 지급 여부
  isLimited: boolean; // 한정 칭호 여부
  limitedPeriod?: {
    startDate: Date;
    endDate: Date;
    eventName: string;
  }; // 한정 기간 정보
  createdDate: Date;
  expReward?: number;
  mesoReward?: number;
}

// 학생이 획득한 칭호
export interface StudentTitle {
  titleId: string;
  title: Title;
  earnedDate: Date;
  isEquipped: boolean; // 현재 착용 중인 칭호인지
}

// 칭찬카드 템플릿 인터페이스
export interface PraiseCardTemplate {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: "academic" | "character" | "creativity" | "cooperation" | "leadership";
  rarity: "bronze" | "silver" | "gold" | "diamond";
  expReward: number;
  mesoReward: number;
  relatedAbilities: {
    intelligence: number;
    diligence: number;
    creativity: number;
    character: number;
    fitness: number;
    communication: number;
  };
  createdDate: Date;
  isActive: boolean;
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
    inventory: StudentItem[];
    praiseCards: PraiseCard[];
    submissionHistory: SubmissionRecord[];
    achievements: Achievement[];
    personalStats: PersonalStats;
    preferences: {
      favoriteColor?: string;
      motto?: string;
      goals?: string[];
      customAvatar?: string;
    };
    missionHistory: Mission[];
    titles: StudentTitle[]; // 획득한 칭호들
    equippedTitleId?: string; // 현재 착용 중인 칭호 ID
    // 캐릭터 관련 추가
    ownedCharacterItems: string[]; // 소유한 캐릭터 아이템 ID 목록
    characterEquipment: CharacterEquipment; // 현재 착용 중인 캐릭터 아이템
    ownedCoupons: string[]; // 소유한 쿠폰 ID 목록
    savedAvatars?: any[]; // 저장된 아바타 조합들
    characterImage?: string; // 현재 캐릭터 이미지
    currentAvatarId?: string; // 현재 아바타 ID
  };
}

export interface Notification {
  id: string;
  type: "info" | "success" | "warning" | "error";
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
}

export interface ChatMessage {
  id: string;
  sender: string;
  message: string;
  timestamp: Date;
  isTeacher: boolean;
}

export interface StudentInput {
  number: number;
  name: string;
}

// 학급 정보 인터페이스
export interface ClassInfo {
  schoolName: string;
  className: string;
  studentCount: number;
}

// 에러 상태 인터페이스
export interface ErrorState {
  hasError: boolean;
  message: string;
  type: "validation" | "storage" | "system" | "network";
}

// 시즌 인터페이스
export interface Season {
  id: string;
  name: string;
  description: string;
  type: "spring" | "summer" | "autumn" | "winter" | "special";
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  isDefault: boolean;
  discountRate: number; // 할인율 (0-100)
  themeColor: string;
  emoji: string;
  itemIds: string[]; // 이 시즌에 속한 아이템 ID들
  createdDate: Date;
  tags: string[]; // 검색용 태그
  eventInfo?: {
    eventName: string;
    specialOffer: string;
    bonusReward?: number;
  };
}

interface ClassContextType {
  students: Student[];
  setStudents: (students: Student[]) => void;
  notifications: Notification[];
  chatMessages: ChatMessage[];
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  submissionMissionGroup: any;
  setSubmissionMissionGroup: (missionGroup: any) => void;
  selectedStudentForDashboard: string | null;
  setSelectedStudentForDashboard: (studentId: string | null) => void;
  // 학급 정보 관련
  classInfo: ClassInfo;
  updateClassInfo: (info: Partial<ClassInfo>) => Promise<boolean>;
  // 에러 처리
  error: ErrorState;
  clearError: () => void;
  isLoading: boolean;
  // 데이터 관리
  saveToStorage: () => Promise<boolean>;
  loadFromStorage: () => Promise<boolean>;
  exportData: () => string;
  importData: (data: string) => Promise<boolean>;
  // 칭호 관련
  titles: Title[];
  addTitle: (title: Omit<Title, "id" | "createdDate">) => void;
  grantTitleToStudent: (studentId: string, titleId: string) => void;
  updateTitle: (titleId: string, updates: Partial<Title>) => void;
  deleteTitle: (titleId: string) => void;
  checkAndAwardTitles: (studentId: string) => void;
  equipTitle: (studentId: string, titleId: string) => void;
  unequipTitle: (studentId: string) => void;
  manualAwardTitle: (studentId: string, titleId: string, reason?: string) => void;
  addStudent: (name: string, number?: number) => void;
  addStudentsBatch: (studentInputs: StudentInput[]) => void;
  removeStudent: (id: string) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  assignMission: (studentId: string, mission: Omit<Mission, "id" | "isCompleted" | "assignedDate">) => void;
  updateMission: (missionTitle: string, updates: Partial<Mission>) => void;
  deleteMission: (missionTitle: string) => void;
  completeMission: (studentId: string, missionId: string, grade?: 'high' | 'medium' | 'low') => void;
  completeRepeatableMission: (studentId: string, missionId: string) => void;
  addNotification: (notification: Omit<Notification, "id" | "timestamp" | "isRead">) => void;
  markNotificationRead: (id: string) => void;
  sendChatMessage: (message: string, isTeacher: boolean, sender: string) => void;
  addExperience: (studentId: string, exp: number) => void;
  addMeso: (studentId: string, meso: number) => void;
  addDiamond: (studentId: string, diamond: number) => void;
  addAbilities: (studentId: string, abilities: Partial<Student["abilities"]>) => void;
  addItemToStudent: (studentId: string, item: Omit<StudentItem, "id" | "obtainedDate">) => void;
  addPraiseCardToStudent: (studentId: string, praiseCard: Omit<PraiseCard, "id" | "givenDate">) => void;
  addSubmissionRecord: (studentId: string, submission: Omit<SubmissionRecord, "id" | "submittedDate">) => void;
  addAchievement: (studentId: string, achievement: Omit<Achievement, "id" | "unlockedDate">) => void;
  updatePersonalStats: (studentId: string, updates: Partial<PersonalStats>) => void;
  updateStudentMission: (studentId: string, missionId: string, updates: Partial<Mission>) => void;
  updateStudentData: (studentId: string, dataType: string, updates: any) => void;
  // 상점 관련
  purchaseItem: (studentId: string, itemId: string, itemType: 'avatar' | 'coupon', price: number, currency: 'meso' | 'diamond') => boolean;
  // 아바타 상점 관리
  avatarShopItems: any[];
  addAvatarShopItem: (item: any) => void;
  updateAvatarShopItem: (itemId: string, updates: any) => void;
  removeAvatarShopItem: (itemId: string) => void;
  
  // 시즌 관리
  seasons: Season[];
  currentSeason: Season | null;
  addSeason: (season: Omit<Season, "id" | "createdDate">) => void;
  updateSeason: (seasonId: string, updates: Partial<Season>) => void;
  activateSeason: (seasonId: string) => void;
  deactivateSeason: (seasonId: string) => void;
  deleteSeason: (seasonId: string) => void;
  addItemToSeason: (seasonId: string, itemId: string) => void;
  removeItemFromSeason: (seasonId: string, itemId: string) => void;
  
  // 칭찬카드 템플릿 관리
  praiseCardTemplates: PraiseCardTemplate[];
  addPraiseCardTemplate: (template: Omit<PraiseCardTemplate, "id" | "createdDate">) => void;
  updatePraiseCardTemplate: (templateId: string, updates: Partial<PraiseCardTemplate>) => void;
  deletePraiseCardTemplate: (templateId: string) => void;
}

const ClassContext = createContext<ClassContextType | undefined>(undefined);

export function useClass() {
  const context = useContext(ClassContext);
  if (!context) {
    throw new Error("useClass must be used within a ClassProvider");
  }
  return context;
}

export function ClassProvider({ children }: { children: ReactNode }) {
  // 기본 학생 데이터 생성
  const createPersonalData = (studentName: string) => {
    const isKimMinsu = studentName === "김민수";
    
    return {
      inventory: [] as StudentItem[],
      praiseCards: [] as PraiseCard[],
      submissionHistory: [] as SubmissionRecord[],
      achievements: [] as Achievement[],
      personalStats: {
        totalMissionsCompleted: isKimMinsu ? 5 : 0,
        totalExpEarned: isKimMinsu ? 320 : 0,
        totalMesoEarned: isKimMinsu ? 620 : 0,
        totalDiamondEarned: isKimMinsu ? 32 : 0,
        levelUpCount: isKimMinsu ? 1 : 0,
        praiseCardsReceived: isKimMinsu ? 4 : 0,
        submissionsCount: isKimMinsu ? 2 : 0,
        perfectAttendanceDays: isKimMinsu ? 25 : 0,
        joinDate: isKimMinsu ? new Date('2024-01-01') : new Date(),
        lastActiveDate: new Date(),
      } as PersonalStats,
      preferences: {
        favoriteColor: "#e8b4cb",
        motto: "열심히 하자!",
        goals: ["레벨업하기", "친구들과 잘지내기"],
      },
      missionHistory: [] as Mission[],
      titles: [] as StudentTitle[],
      equippedTitleId: undefined,
      ownedCharacterItems: isKimMinsu ? ['item-hair-1', 'item-face-1', 'item-clothes-1', ...DEFAULT_ITEMS] : [...DEFAULT_ITEMS] as string[],
      characterEquipment: {} as CharacterEquipment,
      ownedCoupons: [] as string[],
      savedAvatars: isKimMinsu ? [
        {
          id: 'test-avatar-1',
          name: '테스트 아바타',
          timestamp: Date.now(),
          layers: [],
          preview: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2Y3ZGZmZiIvPjx0ZXh0IHg9IjEwMCIgeT0iMTAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkb21pbmFudC1iYXNlbGluZT0iY2VudHJhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk4NDBmZiI+VGVzdCBBdmF0YXI8L3RleHQ+PC9zdmc+'
        }
      ] : [] as any[],
      wallet: {
        meso: isKimMinsu ? 1500 : 0,
        diamond: isKimMinsu ? 1000 : 0,
        experience: isKimMinsu ? 25 : 0
      },
    };
  };

  // 모든 학생에게 동일한 기본 캐릭터 적용
  const getDefaultAvatarImage = (): string => {
    console.log('🎨 기본 아바타 이미지 반환:', {
      type: typeof baseCharacterImage,
      value: baseCharacterImage.toString().substring(0, 100) + '...',
      isString: typeof baseCharacterImage === 'string',
      isValid: !!baseCharacterImage
    });
    return baseCharacterImage;
  };

  // 기본 학생들 생성
  const createDefaultStudents = (): Student[] => [
    {
      id: "student-1",
      name: "김민수",
      number: 1,
      level: 2,
      experience: 25,
      experienceToNext: 100,
      meso: 1500,
      diamond: 1000,
      job: "초보자",
      avatarUrl: getDefaultAvatarImage(),
      missions: [],
      isSelected: false,
      abilities: {
        intelligence: 3,
        diligence: 5,
        creativity: 2,
        character: 4,
        fitness: 1,
        communication: 3
      },
      personalData: {
        ...createPersonalData("김민수"),
        characterImage: getDefaultAvatarImage(), // 기본 캐릭터 이미지 명시적 설정
      }
    },
    {
      id: "student-2", 
      name: "이서연",
      number: 2,
      level: 1,
      experience: 75,
      experienceToNext: 100,
      meso: 800,
      diamond: 800,
      job: "초보자",
      avatarUrl: getDefaultAvatarImage(),
      missions: [],
      isSelected: false,
      abilities: {
        intelligence: 4,
        diligence: 3,
        creativity: 5,
        character: 4,
        fitness: 2,
        communication: 4
      },
      personalData: {
        ...createPersonalData("이서연"),
        characterImage: getDefaultAvatarImage(), // 기본 캐릭터 이미지 명시적 설정
      }
    },
    {
      id: "student-3",
      name: "박준호", 
      number: 3,
      level: 3,
      experience: 50,
      experienceToNext: 100,
      meso: 1200,
      diamond: 600,
      job: "초보자",
      avatarUrl: getDefaultAvatarImage(),
      missions: [],
      isSelected: false,
      abilities: {
        intelligence: 2,
        diligence: 4,
        creativity: 1,
        character: 5,
        fitness: 4,
        communication: 2
      },
      personalData: {
        ...createPersonalData("박준호"),
        characterImage: getDefaultAvatarImage(), // 기본 캐릭터 이미지 명시적 설정
      }
    },
    {
      id: "student-4",
      name: "최유진",
      number: 4,
      level: 2,
      experience: 20,
      experienceToNext: 100,
      meso: 600,
      diamond: 500,
      job: "초보자",
      avatarUrl: getDefaultAvatarImage(),
      missions: [],
      isSelected: false,
      abilities: {
        intelligence: 5,
        diligence: 3,
        creativity: 4,
        character: 3,
        fitness: 2,
        communication: 5
      },
      personalData: {
        ...createPersonalData("최유진"),
        characterImage: getDefaultAvatarImage(), // 기본 캐릭터 이미지 명시적 설정
      }
    }
  ];

  // 상태 변수들
  const [students, setStudents] = useState<Student[]>(createDefaultStudents());
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [currentTab, setCurrentTab] = useState<string>("students");
  const [submissionMissionGroup, setSubmissionMissionGroup] = useState<any>(null);
  const [selectedStudentForDashboard, setSelectedStudentForDashboard] = useState<string | null>(null);
  const [titles, setTitles] = useState<Title[]>([]);
  const [classInfo, setClassInfo] = useState<ClassInfo>({
    schoolName: "즐거운 초등학교",
    className: "3학년 1반",
    studentCount: 8
  });
  const [error, setError] = useState<ErrorState>({
    hasError: false,
    message: "",
    type: "validation"
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [avatarShopItems, setAvatarShopItems] = useState<any[]>([]);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [currentSeason, setCurrentSeason] = useState<Season | null>(null);
  const [praiseCardTemplates, setPraiseCardTemplates] = useState<PraiseCardTemplate[]>([]);

  // 학생 데이터 로딩 및 저장 - 컴포넌트 마운트 시 실행
  useEffect(() => {
    console.log('🔄 ClassProvider 초기화 시작');
    
    // 1. 로컬 스토리지에서 기존 데이터 확인
    const savedStudentsData = localStorage.getItem('studentsData');
    
    if (savedStudentsData) {
      try {
        const parsedStudents = JSON.parse(savedStudentsData);
        console.log('📚 기존 학생 데이터 로드됨:', parsedStudents.length, '명');
        setStudents(parsedStudents);
        
        // 기존 데이터가 있으면 바로 신호 발송
        setTimeout(() => {
          console.log('📊 기존 학생 데이터 로딩 완료 이벤트 발송');
          window.dispatchEvent(new CustomEvent('studentsDataLoaded', { 
            detail: { studentCount: parsedStudents.length } 
          }));
        }, 100);
      } catch (error) {
        console.error('❌ 기존 학생 데이터 파싱 오류:', error);
        // 파싱 오류 시 기본 데이터 사용하고 저장
        const defaultStudents = createDefaultStudents();
        setStudents(defaultStudents);
        localStorage.setItem('studentsData', JSON.stringify(defaultStudents));
        
        setTimeout(() => {
          console.log('📊 기본 학생 데이터 로딩 완료 이벤트 발송');
          window.dispatchEvent(new CustomEvent('studentsDataLoaded', { 
            detail: { studentCount: defaultStudents.length } 
          }));
        }, 100);
      }
    } else {
      // 2. 기존 데이터가 없으면 기본 데이터 생성하고 저장
      console.log('🆕 새로운 학생 데이터 생성 및 저장');
      const defaultStudents = createDefaultStudents();
      setStudents(defaultStudents);
      localStorage.setItem('studentsData', JSON.stringify(defaultStudents));
      
      setTimeout(() => {
        console.log('📊 새 학생 데이터 로딩 완료 이벤트 발송');
        window.dispatchEvent(new CustomEvent('studentsDataLoaded', { 
          detail: { studentCount: defaultStudents.length } 
        }));
      }, 100);
    }
  }, []); // 빈 의존성 배열로 한 번만 실행

  // 학생 데이터 변경 시 로컬 스토리지에 자동 저장
  useEffect(() => {
    if (students.length > 0) {
      console.log('💾 학생 데이터 로컬 스토리지 저장:', students.length, '명');
      localStorage.setItem('studentsData', JSON.stringify(students));
    }
  }, [students]);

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

  // praiseCardTemplates를 localStorage에서 불러오기
  useEffect(() => {
    const savedTemplates = localStorage.getItem('praiseCardTemplates');
    if (savedTemplates) {
      try {
        const parsedTemplates = JSON.parse(savedTemplates);
        console.log('💖 기존 칭찬카드 템플릿 데이터 로드됨:', parsedTemplates.length, '개');
        setPraiseCardTemplates(parsedTemplates);
      } catch (error) {
        console.error('Failed to parse saved praise card templates:', error);
      }
    }
  }, []);

  // praiseCardTemplates가 변경될 때마다 localStorage에 저장
  useEffect(() => {
    console.log('💾 칭찬카드 템플릿 데이터 저장:', praiseCardTemplates.length, '개');
    localStorage.setItem('praiseCardTemplates', JSON.stringify(praiseCardTemplates));
  }, [praiseCardTemplates]);

  // 핵심 함수들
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

  const updateStudent = useCallback((id: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, ...updates } : student
    ));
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
        
        return newStudents;
      });
      
      return purchaseSuccess;
    } catch (error) {
      console.error('아이템 구매 실패:', error);
      toast.error('구매 중 오류가 발생했습니다.');
      return false;
    }
  }, []);

  // 칭호 관리 함수들
  const addTitle = useCallback((title: Omit<Title, "id" | "createdDate">) => {
    const newTitle: Title = {
      ...title,
      id: `title-${Date.now()}`,
      createdDate: new Date()
    };
    
    console.log('🏆 새 칭호 추가 시도:', newTitle);
    
    setTitles(prev => {
      const updated = [...prev, newTitle];
      console.log('🏆 칭호 상태 업데이트:', updated.length, '개');
      return updated;
    });
    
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

  // 칭찬카드 템플릿 관리 함수들
  const addPraiseCardTemplate = useCallback((template: Omit<PraiseCardTemplate, "id" | "createdDate">) => {
    const newTemplate: PraiseCardTemplate = {
      ...template,
      id: `praise-template-${Date.now()}`,
      createdDate: new Date()
    };
    setPraiseCardTemplates(prev => [...prev, newTemplate]);
    console.log('💖 새 칭찬카드 템플릿 추가됨:', newTemplate.title);
    toast.success(`칭찬카드 템플릿 "${newTemplate.title}"이 생성되었습니다.`);
  }, []);

  const updatePraiseCardTemplate = useCallback((templateId: string, updates: Partial<PraiseCardTemplate>) => {
    setPraiseCardTemplates(prev => prev.map(template => 
      template.id === templateId ? { ...template, ...updates } : template
    ));
    console.log('💖 칭찬카드 템플릿 업데이트됨:', templateId);
    toast.success('칭찬카드 템플릿이 업데이트되었습니다.');
  }, []);

  const deletePraiseCardTemplate = useCallback((templateId: string) => {
    setPraiseCardTemplates(prev => prev.filter(template => template.id !== templateId));
    console.log('💖 칭찬카드 템플릿 삭제됨:', templateId);
    toast.success('칭찬카드 템플릿이 삭제되었습니다.');
  }, []);

  // 나머지 기본 함수들은 간단하게 구현
  const addStudent = useCallback((name: string, number?: number) => {
    const studentId = `student-${Date.now()}`;
    const newStudent: Student = {
      id: studentId,
      name,
      number,
      level: 1,
      experience: 0,
      experienceToNext: 100,
      meso: 0,
      diamond: 0,
      job: "초보자",
      avatarUrl: getDefaultAvatarImage(),
      missions: [],
      isSelected: false,
      abilities: {
        intelligence: 1,
        diligence: 1,
        creativity: 1,
        character: 1,
        fitness: 1,
        communication: 1
      },
      personalData: {
        ...createPersonalData(name),
        characterImage: getDefaultAvatarImage(),
      }
    };
    setStudents(prev => [...prev, newStudent]);
  }, []);

  const addStudentsBatch = useCallback((studentInputs: StudentInput[]) => {
    const newStudents = studentInputs.map(input => {
      const studentId = `student-${Date.now()}-${input.number}`;
      return {
        id: studentId,
        name: input.name,
        number: input.number,
        level: 1,
        experience: 0,
        experienceToNext: 100,
        meso: 0,
        diamond: 0,
        job: "초보자",
        avatarUrl: getDefaultAvatarImage(),
        missions: [],
        isSelected: false,
        abilities: {
          intelligence: 1,
          diligence: 1,
          creativity: 1,
          character: 1,
          fitness: 1,
          communication: 1
        },
        personalData: {
          ...createPersonalData(input.name),
          characterImage: getDefaultAvatarImage(),
        }
      };
    });
    setStudents(prev => [...prev, ...newStudents]);
  }, []);

  const removeStudent = useCallback((id: string) => {
    setStudents(prev => prev.filter(student => student.id !== id));
  }, []);

  const addAvatarShopItem = useCallback((item: any) => {
    const newItem = {
      ...item,
      id: item.id || Date.now().toString(),
      createdDate: new Date(),
      seasonId: currentSeason?.id || null
    };
    setAvatarShopItems(prev => [...prev, newItem]);
    toast.success('아이템이 상점에 추가되었습니다.');
  }, [currentSeason]);

  const updateAvatarShopItem = useCallback((itemId: string, updates: any) => {
    setAvatarShopItems(prev => prev.map(item => 
      item.id === itemId ? { ...item, ...updates } : item
    ));
    toast.success('아이템이 업데이트되었습니다.');
  }, []);

  const removeAvatarShopItem = useCallback((itemId: string) => {
    setAvatarShopItems(prev => prev.filter(item => item.id !== itemId));
    toast.success('아이템이 상점에서 제거되었습니다.');
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, "id" | "timestamp" | "isRead">) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      isRead: false
    };
    setNotifications(prev => [...prev, newNotification]);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(notif => 
      notif.id === id ? { ...notif, isRead: true } : notif
    ));
  }, []);

  // 간단한 더미 함수들
  const assignMission = useCallback(() => {}, []);
  const updateMission = useCallback(() => {}, []);
  const deleteMission = useCallback(() => {}, []);
  const completeMission = useCallback(() => {}, []);
  const completeRepeatableMission = useCallback(() => {}, []);
  const sendChatMessage = useCallback(() => {}, []);
  const addExperience = useCallback(() => {}, []);
  const addMeso = useCallback(() => {}, []);
  const addDiamond = useCallback(() => {}, []);
  const addAbilities = useCallback(() => {}, []);
  const addItemToStudent = useCallback(() => {}, []);
  const addPraiseCardToStudent = useCallback(() => {}, []);
  const addSubmissionRecord = useCallback(() => {}, []);
  const addAchievement = useCallback(() => {}, []);
  const updatePersonalStats = useCallback(() => {}, []);
  const updateStudentMission = useCallback(() => {}, []);
  const grantTitleToStudent = useCallback(() => {}, []);
  const checkAndAwardTitles = useCallback(() => {}, []);
  const equipTitle = useCallback(() => {}, []);
  const unequipTitle = useCallback(() => {}, []);
  const manualAwardTitle = useCallback(() => {}, []);
  const updateClassInfo = useCallback(async () => true, []);
  const clearError = useCallback(() => {}, []);
  const saveToStorage = useCallback(async () => true, []);
  const loadFromStorage = useCallback(async () => true, []);
  const exportData = useCallback(() => "", []);
  const importData = useCallback(async () => true, []);
  const addSeason = useCallback(() => {}, []);
  const updateSeason = useCallback(() => {}, []);
  const activateSeason = useCallback(() => {}, []);
  const deactivateSeason = useCallback(() => {}, []);
  const deleteSeason = useCallback(() => {}, []);
  const addItemToSeason = useCallback(() => {}, []);
  const removeItemFromSeason = useCallback(() => {}, []);

  return (
    <ClassContext.Provider value={{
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
      classInfo,
      updateClassInfo,
      error,
      clearError,
      isLoading,
      saveToStorage,
      loadFromStorage,
      exportData,
      importData,
      titles,
      addTitle,
      grantTitleToStudent,
      updateTitle,
      deleteTitle,
      checkAndAwardTitles,
      equipTitle,
      unequipTitle,
      manualAwardTitle,
      addStudent,
      addStudentsBatch,
      removeStudent,
      updateStudent,
      assignMission,
      updateMission,
      deleteMission,
      completeMission,
      completeRepeatableMission,
      addNotification,
      markNotificationRead,
      sendChatMessage,
      addExperience,
      addMeso,
      addDiamond,
      addAbilities,
      addItemToStudent,
      addPraiseCardToStudent,
      addSubmissionRecord,
      addAchievement,
      updatePersonalStats,
      updateStudentMission,
      updateStudentData,
      purchaseItem,
      avatarShopItems,
      addAvatarShopItem,
      updateAvatarShopItem,
      removeAvatarShopItem,
      seasons,
      currentSeason,
      addSeason,
      updateSeason,
      activateSeason,
      deactivateSeason,
      deleteSeason,
      addItemToSeason,
      removeItemFromSeason,
      praiseCardTemplates,
      addPraiseCardTemplate,
      updatePraiseCardTemplate,
      deletePraiseCardTemplate
    }}>
      {children}
    </ClassContext.Provider>
  );
}