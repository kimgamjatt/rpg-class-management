import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react";
import { toast } from 'sonner@2.0.3';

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

interface AvatarContextType {
  // 아바타 상점 관리
  avatarShopItems: any[];
  addAvatarShopItem: (item: any) => void;
  updateAvatarShopItem: (itemId: string, updates: any) => void;
  removeAvatarShopItem: (itemId: string) => void;
  
  // 구매 관리
  purchaseItem: (studentId: string, itemId: string, itemType: 'avatar' | 'coupon', price: number, currency: 'meso' | 'diamond') => boolean;
  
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
  
  // 캐릭터 아이템 관리
  characterItems: CharacterItem[];
  addCharacterItem: (item: Omit<CharacterItem, "id">) => void;
  updateCharacterItem: (itemId: string, updates: Partial<CharacterItem>) => void;
  removeCharacterItem: (itemId: string) => void;
}

const AvatarContext = createContext<AvatarContextType | undefined>(undefined);

export function useAvatar() {
  const context = useContext(AvatarContext);
  if (!context) {
    throw new Error("useAvatar must be used within a AvatarProvider");
  }
  return context;
}

export function AvatarProvider({ children }: { children: ReactNode }) {
  // 상태
  const [avatarShopItems, setAvatarShopItems] = useState<any[]>([]);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [currentSeason, setCurrentSeason] = useState<Season | null>(null);
  const [characterItems, setCharacterItems] = useState<CharacterItem[]>([]);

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

  // 아바타 상점 관리 함수들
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

  // 구매 함수 (학생 Context와 연동이 필요하므로 별도로 구현 필요)
  const purchaseItem = useCallback((studentId: string, itemId: string, itemType: 'avatar' | 'coupon', price: number, currency: 'meso' | 'diamond'): boolean => {
    try {
      // 실제 구현에서는 StudentContext의 students 상태에 접근해야 함
      // 여기서는 기본적인 로직만 구현
      console.log('구매 시도:', { studentId, itemId, itemType, price, currency });
      
      // 글로벌 이벤트로 구매 요청 전송
      window.dispatchEvent(new CustomEvent('purchaseRequest', {
        detail: { studentId, itemId, itemType, price, currency }
      }));
      
      return true;
    } catch (error) {
      console.error('아이템 구매 실패:', error);
      toast.error('구매 중 오류가 발생했습니다.');
      return false;
    }
  }, []);

  // 시즌 관리 함수들
  const addSeason = useCallback((season: Omit<Season, "id" | "createdDate">) => {
    const newSeason: Season = {
      ...season,
      id: `season-${Date.now()}`,
      createdDate: new Date()
    };
    setSeasons(prev => [...prev, newSeason]);
    toast.success('새 시즌이 추가되었습니다.');
  }, []);

  const updateSeason = useCallback((seasonId: string, updates: Partial<Season>) => {
    setSeasons(prev => prev.map(season => 
      season.id === seasonId ? { ...season, ...updates } : season
    ));
    
    // 현재 시즌이 업데이트된 경우 현재 시즌도 업데이트
    if (currentSeason?.id === seasonId) {
      setCurrentSeason(prev => prev ? { ...prev, ...updates } : null);
    }
    
    toast.success('시즌이 업데이트되었습니다.');
  }, [currentSeason]);

  const activateSeason = useCallback((seasonId: string) => {
    const season = seasons.find(s => s.id === seasonId);
    if (season) {
      // 기존 활성 시즌 비활성화
      setSeasons(prev => prev.map(s => ({ ...s, isActive: s.id === seasonId })));
      setCurrentSeason({ ...season, isActive: true });
      toast.success(`${season.name} 시즌이 활성화되었습니다.`);
    }
  }, [seasons]);

  const deactivateSeason = useCallback((seasonId: string) => {
    setSeasons(prev => prev.map(season => 
      season.id === seasonId ? { ...season, isActive: false } : season
    ));
    
    if (currentSeason?.id === seasonId) {
      setCurrentSeason(null);
    }
    
    toast.success('시즌이 비활성화되었습니다.');
  }, [currentSeason]);

  const deleteSeason = useCallback((seasonId: string) => {
    setSeasons(prev => prev.filter(season => season.id !== seasonId));
    
    if (currentSeason?.id === seasonId) {
      setCurrentSeason(null);
    }
    
    toast.success('시즌이 삭제되었습니다.');
  }, [currentSeason]);

  const addItemToSeason = useCallback((seasonId: string, itemId: string) => {
    setSeasons(prev => prev.map(season => {
      if (season.id === seasonId) {
        return {
          ...season,
          itemIds: [...season.itemIds, itemId]
        };
      }
      return season;
    }));
    
    toast.success('아이템이 시즌에 추가되었습니다.');
  }, []);

  const removeItemFromSeason = useCallback((seasonId: string, itemId: string) => {
    setSeasons(prev => prev.map(season => {
      if (season.id === seasonId) {
        return {
          ...season,
          itemIds: season.itemIds.filter(id => id !== itemId)
        };
      }
      return season;
    }));
    
    toast.success('아이템이 시즌에서 제거되었습니다.');
  }, []);

  // 캐릭터 아이템 관리 함수들
  const addCharacterItem = useCallback((item: Omit<CharacterItem, "id">) => {
    const newItem: CharacterItem = {
      ...item,
      id: `char-item-${Date.now()}`
    };
    setCharacterItems(prev => [...prev, newItem]);
    toast.success('캐릭터 아이템이 추가되었습니다.');
  }, []);

  const updateCharacterItem = useCallback((itemId: string, updates: Partial<CharacterItem>) => {
    setCharacterItems(prev => prev.map(item => 
      item.id === itemId ? { ...item, ...updates } : item
    ));
    toast.success('캐릭터 아이템이 업데이트되었습니다.');
  }, []);

  const removeCharacterItem = useCallback((itemId: string) => {
    setCharacterItems(prev => prev.filter(item => item.id !== itemId));
    toast.success('캐릭터 아이템이 삭제되었습니다.');
  }, []);

  const value: AvatarContextType = {
    avatarShopItems,
    addAvatarShopItem,
    updateAvatarShopItem,
    removeAvatarShopItem,
    purchaseItem,
    seasons,
    currentSeason,
    addSeason,
    updateSeason,
    activateSeason,
    deactivateSeason,
    deleteSeason,
    addItemToSeason,
    removeItemFromSeason,
    characterItems,
    addCharacterItem,
    updateCharacterItem,
    removeCharacterItem,
  };

  return (
    <AvatarContext.Provider value={value}>
      {children}
    </AvatarContext.Provider>
  );
}