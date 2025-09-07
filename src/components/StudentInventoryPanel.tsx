import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Package,
  Shirt,
  Crown,
  User2,
  Sparkles,
  CheckCircle
} from 'lucide-react';
import { useClass } from './ClassContextFixed';
import { CharacterAvatar, CharacterCustomizer } from './CharacterAvatar';
import { CHARACTER_ITEMS, RARITY_COLORS, RARITY_TEXT_COLORS } from './CharacterShopData';
import { AvatarPreview } from './AvatarPreview';
import { toast } from 'sonner@2.0.3';

export function StudentInventoryPanel() {
  const { students, updateStudentData, avatarShopItems } = useClass();
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [forceUpdate, setForceUpdate] = useState(0);

  // 아이템 지급 완료 이벤트 리스너
  useEffect(() => {
    const handleItemGiftCompleted = () => {
      console.log('🎁 인벤토리 패널 - 아이템 지급 완료 이벤트 수신');
      setForceUpdate(prev => prev + 1);
    };

    window.addEventListener('itemGiftCompleted', handleItemGiftCompleted);
    return () => {
      window.removeEventListener('itemGiftCompleted', handleItemGiftCompleted);
    };
  }, []);

  const selectedStudentData = selectedStudent ? students.find(s => s.id === selectedStudent) : null;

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

  // 타입별 이름
  const getTypeName = (type: string) => {
    switch (type) {
      case 'hair': return '헤어';
      case 'face': return '얼굴';
      case 'clothes': return '의상';
      case 'shoes': return '신발';
      case 'accessory': return '액세서리';
      case 'pet': return '펫';
      default: return '기타';
    }
  };

  // 등급별 이름
  const getRarityName = (rarity: string) => {
    switch (rarity) {
      case 'common': return '일반';
      case 'rare': return '희귀';
      case 'epic': return '영웅';
      case 'legendary': return '전설';
      default: return '일반';
    }
  };

  // 아이템 이모지
  const getItemEmoji = (type: string): string => {
    switch (type) {
      case 'hair': return '💇';
      case 'face': return '😊';
      case 'clothes': return '👕';
      case 'shoes': return '👟';
      case 'accessory': return '👑';
      case 'pet': return '🐱';
      default: return '✨';
    }
  };

  // 등급별 배지 클래스
  const getRarityBadgeClass = (rarity: string): string => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'rare': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'epic': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'legendary': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  // 아이템 착용/해제 토글
  const handleItemToggle = (itemId: string, itemType: string) => {
    if (!selectedStudent || !selectedStudentData) return;

    const currentEquipment = selectedStudentData.personalData.characterEquipment || {};
    const currentEquippedItem = currentEquipment[itemType as keyof typeof currentEquipment];
    
    let newEquipment;
    if (currentEquippedItem === itemId) {
      // 이미 착용된 아이템이면 해제
      newEquipment = { ...currentEquipment, [itemType]: undefined };
      toast.success('아이템을 해제했습니다.');
    } else {
      // 새 아이템 착용
      newEquipment = { ...currentEquipment, [itemType]: itemId };
      toast.success('아이템을 착용했습니다.');
    }

    // 학생 데이터 업데이트
    updateStudentData(selectedStudent, 'personalData', {
      ...selectedStudentData.personalData,
      characterEquipment: newEquipment
    });
  };

  // 캐릭터 장착 정보 변경 핸들러
  const handleEquipmentChange = (equipment: any) => {
    if (!selectedStudent || !selectedStudentData) return;
    
    updateStudentData(selectedStudent, 'personalData', {
      ...selectedStudentData.personalData,
      characterEquipment: equipment
    });
  };

  if (!selectedStudentData) {
    return (
      <div className="space-y-6">
        {/* 헤더 */}
        <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                  <Package className="w-6 h-6" />
                  학생 인벤토리 💼
                </h2>
                <p className="text-purple-100">
                  학생의 아이템을 관리하고 캐릭터를 꾸며보세요!
                </p>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-2">👗</div>
                <div className="text-sm text-purple-100">캐릭터 커스터마이징</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 학생 선택 */}
        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <Package className="w-16 h-16 text-gray-400 mx-auto" />
              <h3 className="text-lg font-semibold text-gray-700">학생을 선택해주세요</h3>
              <div className="max-w-md mx-auto">
                <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                  <SelectTrigger>
                    <SelectValue placeholder="학생 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map(student => (
                      <SelectItem key={student.id} value={student.id}>
                        <div className="flex items-center gap-2">
                          <span>{student.name}</span>
                          <span className="text-xs text-gray-500">
                            아이템 {student.personalData.ownedCharacterItems.length}개
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 학생이 소유한 아이템들 (모든 아이템에서 검색)
  const allItems = getAllItems();
  const ownedItems = allItems.filter(item => 
    selectedStudentData.personalData.ownedCharacterItems.includes(item.id)
  );

  // 타입별로 아이템 분류
  const itemsByType = {
    hair: ownedItems.filter(item => item.type === 'hair'),
    face: ownedItems.filter(item => item.type === 'face'),
    clothes: ownedItems.filter(item => item.type === 'clothes'),
    shoes: ownedItems.filter(item => item.type === 'shoes'),
    accessory: ownedItems.filter(item => item.type === 'accessory'),
    pet: ownedItems.filter(item => item.type === 'pet')
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Package className="w-6 h-6" />
                {selectedStudentData.name}의 인벤토리 💼
              </h2>
              <p className="text-purple-100">
                총 {ownedItems.length}개의 아이템을 보유하고 있습니다!
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">👗</div>
              <div className="text-sm text-purple-100">캐릭터 커스터마이징</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 학생 선택 */}
      <Card>
        <CardContent className="p-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">학생 선택</label>
            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger>
                <SelectValue placeholder="학생 선택" />
              </SelectTrigger>
              <SelectContent>
                {students.map(student => (
                  <SelectItem key={student.id} value={student.id}>
                    <div className="flex items-center gap-2">
                      <span>{student.name}</span>
                      <span className="text-xs text-gray-500">
                        아이템 {student.personalData.ownedCharacterItems.length}개
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="inventory" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="inventory" className="flex items-center gap-2">
            <Package className="w-4 h-4" />
            인벤토리
          </TabsTrigger>
          <TabsTrigger value="customizer" className="flex items-center gap-2">
            <User2 className="w-4 h-4" />
            캐릭터 꾸미기
          </TabsTrigger>
          <TabsTrigger value="preview" className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            미리보기
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-6">
          {ownedItems.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="text-6xl mb-4">📦</div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">아이템이 없습니다</h3>
                <p className="text-gray-500">상점에서 아이템을 구매해보세요!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {Object.entries(itemsByType).map(([type, items]) => {
                if (items.length === 0) return null;
                
                return (
                  <Card key={type}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <span className="text-xl">{getItemEmoji(type)}</span>
                        {getTypeName(type)}
                        <Badge variant="outline">{items.length}개</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {items.map(item => {
                          const isEquipped = selectedStudentData.personalData.characterEquipment[type as keyof typeof selectedStudentData.personalData.characterEquipment] === item.id;
                          
                          return (
                            <Card key={item.id} className={`cursor-pointer transition-all border-2 ${isEquipped ? 'border-purple-400 bg-purple-50' : 'border-gray-200 hover:border-purple-200'} ${RARITY_COLORS[item.rarity]}`} onClick={() => handleItemToggle(item.id, item.type)}>
                              <CardContent className="p-3 space-y-2">
                                {/* 아이템 이미지/이모지 */}
                                <div className="text-center relative">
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
                                  {isEquipped && (
                                    <div className="absolute -top-1 -right-1">
                                      <CheckCircle className="w-5 h-5 text-green-500 bg-white rounded-full" />
                                    </div>
                                  )}
                                </div>

                                {/* 아이템 정보 */}
                                <div className="text-center space-y-1">
                                  <h4 className={`text-sm font-semibold ${RARITY_TEXT_COLORS[item.rarity]}`}>
                                    {item.name}
                                  </h4>
                                  <Badge className={`text-xs ${getRarityBadgeClass(item.rarity)}`}>
                                    {getRarityName(item.rarity)}
                                  </Badge>
                                  {isEquipped && (
                                    <div className="text-xs text-green-600 font-medium">착용중</div>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="customizer">
          <Card>
            <CardContent className="p-6">
              <CharacterCustomizer
                studentId={selectedStudent}
                currentEquipment={selectedStudentData.personalData.characterEquipment}
                ownedItems={selectedStudentData.personalData.ownedCharacterItems}
                availableItems={allItems}
                onEquipmentChange={handleEquipmentChange}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview">
          <Card>
            <CardContent className="p-6">
              <div className="text-center space-y-4">
                <h3 className="text-lg font-semibold text-purple-800">아바타 미리보기 & 스타일링</h3>
                <p className="text-gray-600">
                  다양한 조합을 시도하고 마음에 드는 스타일을 찾아보세요!
                </p>
                <AvatarPreview
                  studentId={selectedStudent}
                  currentEquipment={selectedStudentData.personalData.characterEquipment}
                  ownedItems={selectedStudentData.personalData.ownedCharacterItems}
                  triggerButton={
                    <Button className="bg-purple-500 hover:bg-purple-600 text-white px-8 py-3">
                      <Sparkles className="w-5 h-5 mr-2" />
                      스타일링 시작하기
                    </Button>
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}