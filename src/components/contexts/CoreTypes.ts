// 🎯 핵심 타입 정의 - 모든 Context에서 공유되는 타입들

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
    selectedTitles?: string[]; // 학생이 선택한 칭호 ID 목록 (최대 2개)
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