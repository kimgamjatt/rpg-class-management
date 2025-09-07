import { useState, useEffect } from 'react';
import { useClass } from './ClassContext';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  User,
  Settings,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { CharacterAvatar } from './CharacterAvatar';
import { CHARACTER_ITEMS } from './CharacterShopData';
import { SavedAvatarsPanel } from './SavedAvatarsPanel';

interface StudentCharacterPanelProps {
  student: any;
  onSwitchToAvatarComposer?: () => void;
}

export function StudentCharacterPanel({ student, onSwitchToAvatarComposer }: StudentCharacterPanelProps) {
  const { avatarShopItems } = useClass();
  const [forceUpdate, setForceUpdate] = useState(0);

  // 학생 데이터 변경 감지
  useEffect(() => {
    setForceUpdate(prev => prev + 1);
  }, [student?.personalData?.ownedCharacterItems]);

  // 아이템 지급 완료 이벤트 리스너
  useEffect(() => {
    const handleItemGiftCompleted = () => {
      console.log('🎁 아이템 지급 완료 이벤트 수신 - UI 강제 업데이트');
      setForceUpdate(prev => prev + 1);
    };

    window.addEventListener('itemGiftCompleted', handleItemGiftCompleted);
    return () => {
      window.removeEventListener('itemGiftCompleted', handleItemGiftCompleted);
    };
  }, []);
  
  // 학생이 소유한 캐릭터 아이템들 (구매한 아이템 ID 목록)
  const ownedItemIds = student?.personalData?.ownedCharacterItems || [];
  
  // 모든 아이템 목록 생성 (기본 아이템 + 교사 추가 아이템)
  const getAllItems = () => {
    const combinedItems: any[] = [...CHARACTER_ITEMS];
    
    // 교사가 추가한 아이템들 변환 및 추가
    avatarShopItems.forEach((shopItem: any) => {
      if (!combinedItems.some(item => item.id === shopItem.id)) {
        const characterItem = {
          id: shopItem.id,
          name: shopItem.name,
          type: mapCategoryToType(shopItem.category),
          imageUrl: shopItem.imageUrl,
          price: shopItem.price,
          currency: 'diamond',
          layer: getLayerByType(mapCategoryToType(shopItem.category), shopItem.category),
          description: shopItem.description,
          rarity: 'rare'
        };
        combinedItems.push(characterItem);
      }
    });
    
    return combinedItems;
  };

  // 카테고리 매핑 함수
  const mapCategoryToType = (category: string) => {
    switch (category) {
      case 'hair': return 'hair';
      case 'face': return 'face';
      case 'clothes': return 'clothes';
      case 'shoes': return 'shoes';
      case 'head-accessory': return 'accessory';
      case 'face-accessory': return 'accessory';
      case 'hand-accessory': return 'accessory';
      case 'accessories': return 'accessory';
      case 'pet': return 'pet';
      default: return 'hair';
    }
  };

  // 타입별 레이어 매핑
  const getLayerByType = (type: string, category?: string): number => {
    switch (type) {
      case 'hair': return 10;
      case 'face': return 5;
      case 'clothes': return 8;
      case 'shoes': return 6;
      case 'accessory': 
        if (category === 'head-accessory') return 12;
        if (category === 'face-accessory') return 13;
        if (category === 'hand-accessory') return 14;
        return 12;
      case 'pet': return 15;
      default: return 1;
    }
  };
  
  // 소유한 아이템들의 상세 정보 (모든 아이템에서 검색)
  const allItems = getAllItems();
  const ownedCharacterItems = allItems.filter(item => 
    ownedItemIds.includes(item.id)
  );

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">내 캐릭터 🎨</h2>
              <p className="text-purple-100">
                캐릭터 조합은 멋진 아바타를 만들고 저장할 수 있어요!
              </p>
            </div>
            <div className="text-center">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100 border-2 border-white shadow-lg mx-auto">
                <CharacterAvatar
                  size="large"
                  className="w-full h-full"
                  studentId={student.id}
                  studentName={student.name}
                  allowCustomization={false}
                  ownedItems={ownedItemIds}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 캐릭터 조합하기 버튼 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <ExternalLink className="w-5 h-5" />
            캐릭터 조합하기
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-6">
          <Button 
            onClick={onSwitchToAvatarComposer}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3 px-6 text-lg"
            disabled={!onSwitchToAvatarComposer}
          >
            <Sparkles className="w-5 h-5 mr-2" />
            🎨 나만의 아바타 만들기
          </Button>
        </CardContent>
      </Card>

      {/* 저장된 아바타 목록 */}
      <SavedAvatarsPanel student={student} />

      {/* 보유 아이템 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Settings className="w-5 h-5" />
            보유 중인 캐릭터 아이템 ({ownedCharacterItems.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {ownedCharacterItems.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {ownedCharacterItems.map(item => (
                <div
                  key={item.id}
                  className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-lg border border-purple-200 text-center"
                >
                  <div className="text-center mb-3">
                    {item.imageUrl && item.imageUrl.startsWith('http') ? (
                      <img 
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg mx-auto"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto text-2xl">
                        {getItemEmoji(item.type)}
                      </div>
                    )}
                  </div>
                  <div className="font-semibold text-purple-900 mb-1">
                    {item.name}
                  </div>
                  <div className="text-xs text-purple-600 mt-2">
                    {item.description}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🛍️</div>
              <p className="text-gray-500 text-lg mb-4">아직 캐릭터 아이템이 없습니다</p>
              <p className="text-sm text-gray-400">
                상점에서 캐릭터 아이템을 구매해보세요!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 아이템 획득 안내 */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Sparkles className="w-5 h-5" />
            아이템 획득 방법 💡
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">🛒 상점에서 구매</h4>
              <p className="text-sm text-blue-700">
                다이아로 다양한 캐릭터 아이템을 구매할 수 있어요
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-2">🏆 미션 보상</h4>
              <p className="text-sm text-purple-700">
                특별한 미션을 완료하면 희귀한 아이템을 받을 수 있어요
              </p>
            </div>
          </div>
        </CardContent>
      </Card>


    </div>
  );
}

// 아이템 타입별 이모지
function getItemEmoji(type: string): string {
  switch (type) {
    case 'hair': return '💇';
    case 'face': return '😊';
    case 'clothes': return '👕';
    case 'shoes': return '👟';
    case 'accessory': return '👑';
    case 'pet': return '🐱';
    default: return '✨';
  }
}

// 등급별 배지 클래스
function getRarityBadgeClass(rarity: string): string {
  switch (rarity) {
    case 'common': return 'bg-gray-100 text-gray-800 border-gray-300';
    case 'rare': return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'epic': return 'bg-purple-100 text-purple-800 border-purple-300';
    case 'legendary': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    default: return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}

// 등급 이름
function getRarityName(rarity: string): string {
  switch (rarity) {
    case 'common': return '일반';
    case 'rare': return '희귀';
    case 'epic': return '영웅';
    case 'legendary': return '전설';
    default: return '일반';
  }
}