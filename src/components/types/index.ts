// 공통 타입 정의 파일

// 캐릭터 아이템 인터페이스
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
  target: number | string;
  operator?: ">=" | "=" | ">";
  additionalData?: any;
}

// 칭호 인터페이스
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

// 학생이 획득한 칭호
export interface StudentTitle {
  titleId: string;
  title: Title;
  earnedDate: Date;
  isEquipped: boolean;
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
    titles: StudentTitle[];
    equippedTitleId?: string;
    ownedCharacterItems: string[];
    characterEquipment: CharacterEquipment;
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
  discountRate: number;
  themeColor: string;
  emoji: string;
  itemIds: string[];
  createdDate: Date;
  tags: string[];
  eventInfo?: {
    eventName: string;
    specialOffer: string;
    bonusReward?: number;
  };
}