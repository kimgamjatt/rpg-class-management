import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  Eye,
  ShoppingCart,
  Crown,
  Sparkles,
  RotateCcw,
  Check,
  X
} from 'lucide-react';
import { CharacterAvatar, CharacterItem, CharacterEquipment } from './CharacterAvatar';
import { CHARACTER_ITEMS, RARITY_COLORS, RARITY_TEXT_COLORS, CURRENCY_ICONS } from './CharacterShopData';
import { useClass } from './ClassContextFixed';
import { toast } from 'sonner@2.0.3';

interface AvatarPreviewProps {
  studentId: string;
  currentEquipment: CharacterEquipment;
  ownedItems: string[];
  triggerButton?: React.ReactNode;
}

export function AvatarPreview({ 
  studentId, 
  currentEquipment, 
  ownedItems,
  triggerButton 
}: AvatarPreviewProps) {
  const { students, purchaseItem, equipCharacterItem, unequipCharacterItem, avatarShopItems } = useClass();
  const [isOpen, setIsOpen] = useState(false);
  const [previewEquipment, setPreviewEquipment] = useState<CharacterEquipment>(currentEquipment);
  const [selectedCategory, setSelectedCategory] = useState<CharacterItem['type'] | 'all'>('all');

  const student = students.find(s => s.id === studentId);
  if (!student) return null;

  // 기본 아이템과 교사가 추가한 아이템을 합치기
  const getAllAvailableItems = (): CharacterItem[] => {
    const combinedItems: CharacterItem[] = [...CHARACTER_ITEMS];
    
    // 교사가 추가한 avatarShopItems 추가 (변환 필요)
    avatarShopItems.forEach((shopItem: any) => {
      if (!combinedItems.some(item => item.id === shopItem.id)) {
        const characterItem: CharacterItem = {
          id: shopItem.id,
          name: shopItem.name,
          type: mapCategoryToType(shopItem.category),
          imageUrl: shopItem.imageUrl,
          price: shopItem.price,
          currency: 'diamond',
          layer: getLayerByType(mapCategoryToType(shopItem.category)),
          description: shopItem.description,
          rarity: 'rare'
        };
        combinedItems.push(characterItem);
      }
    });
    
    return combinedItems;
  };

  // 카테고리별 아이템 필터링
  const getFilteredItems = () => {
    let items = getAllAvailableItems();
    if (selectedCategory !== 'all') {
      items = items.filter(item => item.type === selectedCategory);
    }
    return items;
  };

  // 미리보기 장착 변경
  const handlePreviewEquip = (item: CharacterItem) => {
    const newEquipment = { ...previewEquipment };
    
    if (newEquipment[item.type] === item.id) {
      // 이미 착용된 아이템이면 해제
      delete newEquipment[item.type];
    } else {
      // 새 아이템 착용
      newEquipment[item.type] = item.id;
    }
    
    setPreviewEquipment(newEquipment);
  };

  // 실제 착용 적용
  const handleApplyChanges = () => {
    // 현재 장착과 미리보기가 다른 것만 변경
    Object.entries(previewEquipment).forEach(([type, itemId]) => {
      if (currentEquipment[type as keyof CharacterEquipment] !== itemId) {
        if (itemId && ownedItems.includes(itemId)) {
          equipCharacterItem(studentId, itemId, type);
        }
      }
    });

    // 미리보기에서 제거된 아이템 해제
    Object.entries(currentEquipment).forEach(([type, itemId]) => {
      if (!previewEquipment[type as keyof CharacterEquipment] && itemId) {
        unequipCharacterItem(studentId, type);
      }
    });

    toast.success('아바타 변경이 적용되었습니다!');
    setIsOpen(false);
  };

  // 아이템 구매
  const handlePurchase = (item: CharacterItem) => {
    const success = purchaseItem(
      studentId,
      item.id,
      'avatar',
      item.price,
      item.currency
    );

    if (success) {
      toast.success(`${item.name}을(를) 구매했습니다! 🎉`);
      // 구매 후 바로 미리보기에 적용
      handlePreviewEquip(item);
    }
  };

  // 미리보기 초기화
  const handleReset = () => {
    setPreviewEquipment(currentEquipment);
  };

  const categories = [
    { value: 'all' as const, name: '전체', icon: '🎨' },
    { value: 'hair' as const, name: '헤어', icon: '💇' },
    { value: 'face' as const, name: '얼굴', icon: '😊' },
    { value: 'clothes' as const, name: '의상', icon: '👕' },
    { value: 'shoes' as const, name: '신발', icon: '👟' },
    { value: 'accessory' as const, name: '액세서리', icon: '👑' },
    { value: 'pet' as const, name: '펫', icon: '🐱' }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerButton || (
          <Button className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            아바타 미리보기
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            {student.name}의 아바타 미리보기
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 미리보기 영역 */}
          <div className="lg:col-span-1">
            <Card className="sticky top-0">
              <CardHeader>
                <CardTitle className="text-center">미리보기</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* 현재 vs 미리보기 비교 */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">현재</p>
                    <CharacterAvatar
                      equipment={currentEquipment}
                      items={getAllAvailableItems()}
                      size="large"
                      className="mx-auto border-2 border-gray-300"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-purple-600 mb-2">미리보기</p>
                    <CharacterAvatar
                      equipment={previewEquipment}
                      items={getAllAvailableItems()}
                      size="large"
                      className="mx-auto border-2 border-purple-400 shadow-lg"
                    />
                  </div>
                </div>

                {/* 변경사항이 있는지 확인 */}
                {JSON.stringify(currentEquipment) !== JSON.stringify(previewEquipment) && (
                  <div className="space-y-2">
                    <Badge className="w-full bg-purple-100 text-purple-800 border-purple-300">
                      변경사항이 있습니다
                    </Badge>
                    <div className="flex gap-2">
                      <Button 
                        onClick={handleApplyChanges}
                        className="flex-1 bg-purple-500 hover:bg-purple-600"
                        size="sm"
                      >
                        <Check className="w-4 h-4 mr-1" />
                        적용하기
                      </Button>
                      <Button 
                        onClick={handleReset}
                        variant="outline"
                        size="sm"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* 현재 화폐 상태 */}
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">보유 화폐</p>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1">
                      🪙 {student.meso?.toLocaleString() || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      💎 {student.diamond?.toLocaleString() || 0}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 아이템 목록 */}
          <div className="lg:col-span-2 space-y-4">
            {/* 카테고리 필터 */}
            <Card>
              <CardContent className="p-4">
                <div className="flex gap-2 flex-wrap">
                  {categories.map(category => (
                    <Button
                      key={category.value}
                      variant={selectedCategory === category.value ? 'default' : 'outline'}
                      onClick={() => setSelectedCategory(category.value)}
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      <span>{category.icon}</span>
                      {category.name}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 아이템 그리드 */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {getFilteredItems().map(item => {
                const isOwned = ownedItems.includes(item.id);
                const isEquippedCurrent = currentEquipment[item.type] === item.id;
                const isEquippedPreview = previewEquipment[item.type] === item.id;
                const canAfford = item.currency === 'meso' ? 
                  (student.meso || 0) >= item.price : 
                  (student.diamond || 0) >= item.price;

                return (
                  <Card 
                    key={item.id} 
                    className={`
                      cursor-pointer transition-all border-2 hover:shadow-lg
                      ${isEquippedPreview ? 'border-purple-400 bg-purple-50' : 'border-gray-200'}
                      ${isOwned ? '' : 'opacity-75'}
                      border-gray-200
                    `}
                    onClick={() => isOwned ? handlePreviewEquip(item) : null}
                  >
                    <CardContent className="p-3 space-y-2">
                      {/* 아이템 이미지 */}
                      <div className="text-center relative">
                        {item.imageUrl && item.imageUrl.startsWith('http') ? (
                          <img 
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-16 h-16 object-cover rounded-lg mx-auto mb-2"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto text-2xl mb-2">
                            {getItemEmoji(item.type)}
                          </div>
                        )}
                        
                        {/* 상태 배지 */}
                        <div className="absolute -top-1 -right-1 flex flex-col gap-1">
                          {isEquippedCurrent && (
                            <Badge className="text-xs bg-green-100 text-green-800 border-green-300">
                              착용중
                            </Badge>
                          )}
                          {isEquippedPreview && !isEquippedCurrent && (
                            <Badge className="text-xs bg-purple-100 text-purple-800 border-purple-300">
                              미리보기
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* 아이템 정보 */}
                      <div className="text-center space-y-1">
                        <h4 className="text-sm font-semibold text-gray-900">
                          {item.name}
                        </h4>
                        <div className="flex items-center justify-center gap-1 text-sm">
                          <span>{CURRENCY_ICONS[item.currency]}</span>
                          <span>{item.price.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* 구매/착용 버튼 */}
                      {!isOwned ? (
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePurchase(item);
                          }}
                          disabled={!canAfford}
                          className={`w-full text-xs ${canAfford ? 'bg-indigo-500 hover:bg-indigo-600' : 'bg-gray-300 text-gray-600'}`}
                          size="sm"
                        >
                          <ShoppingCart className="w-3 h-3 mr-1" />
                          {!canAfford ? '잔액 부족' : '구매'}
                        </Button>
                      ) : (
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePreviewEquip(item);
                          }}
                          variant={isEquippedPreview ? "default" : "outline"}
                          className="w-full text-xs"
                          size="sm"
                        >
                          {isEquippedPreview ? (
                            <>
                              <X className="w-3 h-3 mr-1" />
                              해제
                            </>
                          ) : (
                            <>
                              <Eye className="w-3 h-3 mr-1" />
                              착용
                            </>
                          )}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// 헬퍼 함수
function getItemEmoji(type: CharacterItem['type']): string {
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

// 교사 아이템 카테고리를 CharacterItem 타입으로 매핑
function mapCategoryToType(category: string): CharacterItem['type'] {
  switch (category) {
    case 'hair': return 'hair';
    case 'face': return 'face';
    case 'clothes': return 'clothes';
    case 'shoes': return 'shoes';
    case 'accessories': return 'accessory';
    case 'pet': return 'pet';
    default: return 'accessory';
  }
}

// 타입별 레이어 설정
function getLayerByType(type: CharacterItem['type']): number {
  switch (type) {
    case 'hair': return 5;
    case 'face': return 2;
    case 'clothes': return 3;
    case 'shoes': return 1;
    case 'accessory': return 6;
    case 'pet': return 7;
    default: return 4;
  }
}