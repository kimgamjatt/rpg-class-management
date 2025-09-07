import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { 
  Store,
  Star,
  Coins,
  Diamond,
  ShoppingCart,
  Search,
  Filter,
  Sparkles,
  Crown,
  Shirt,
  User2,
  Package,
  CheckCircle,
  PartyPopper,
  Wallet
} from 'lucide-react';
import { CharacterItem, CharacterAvatar } from './CharacterAvatar';
import { CHARACTER_ITEMS, RARITY_COLORS, RARITY_TEXT_COLORS, CURRENCY_ICONS } from './CharacterShopData';
// import { AvatarPreview } from './AvatarPreview'; // 아바타 조합 기능 제거
import { toast } from 'sonner@2.0.3';
import { useClass } from './ClassContext';

interface StudentShopPanelProps {
  student: any;
}

export function StudentShopPanel({ student }: StudentShopPanelProps) {
  const { purchaseItem, avatarShopItems } = useClass();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CharacterItem['type']>('all');
  const [availableItems, setAvailableItems] = useState<CharacterItem[]>([]);
  const [isPurchaseDialogOpen, setIsPurchaseDialogOpen] = useState(false);
  const [purchasedItem, setPurchasedItem] = useState<CharacterItem | null>(null);

  // ClassContext의 avatarShopItems와 기본 아이템들을 합쳐서 사용
  useEffect(() => {
    // 기본 아이템들과 교사가 추가한 아이템들을 합치기
    const combinedItems: CharacterItem[] = [];
    
    // 기본 CHARACTER_ITEMS 추가
    CHARACTER_ITEMS.forEach(item => {
      combinedItems.push(item);
    });
    
    // 교사가 추가한 avatarShopItems 추가 (변환 필요)
    avatarShopItems.forEach((shopItem: any) => {
      // 이미 존재하지 않는 경우에만 추가
      if (!combinedItems.some(item => item.id === shopItem.id)) {
        // shopItem을 CharacterItem 형태로 변환
        const characterItem: CharacterItem = {
          id: shopItem.id,
          name: shopItem.name,
          type: mapCategoryToType(shopItem.category),
          imageUrl: shopItem.imageUrl,
          price: shopItem.price,
          currency: 'diamond', // 기본값으로 다이아몬드 사용
          layer: getLayerByType(mapCategoryToType(shopItem.category)),
          description: shopItem.description,
          rarity: 'rare' // 교사가 추가한 아이템은 기본적으로 희귀 등급
        };
        combinedItems.push(characterItem);
      }
    });
    
    setAvailableItems(combinedItems);
  }, [avatarShopItems]);

  // 필터링된 아이템들
  const filteredItems = availableItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // 타입별 이름
  const getTypeName = (type: CharacterItem['type']) => {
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
  const getRarityName = (rarity: CharacterItem['rarity']) => {
    switch (rarity) {
      case 'common': return '일반';
      case 'rare': return '희귀';
      case 'epic': return '영웅';
      case 'legendary': return '전설';
      default: return '일반';
    }
  };

  // 아이템 구매 처리
  const handlePurchase = (item: CharacterItem) => {
    console.log(`🛒 구매 시도:`, {
      itemId: item.id,
      itemName: item.name,
      price: item.price,
      currency: item.currency,
      studentId: student.id,
      currentMeso: student.personalData?.wallet?.meso || student.meso || 0,
      currentDiamond: student.personalData?.wallet?.diamond || student.diamond || 0
    });

    const success = purchaseItem(
      student.id,
      item.id,
      'avatar',
      item.price,
      item.currency
    );

    if (success) {
      console.log(`✅ 구매 성공: ${item.name}`);
      
      // 구매 완료 다이얼로그 표시
      setPurchasedItem(item);
      setIsPurchaseDialogOpen(true);
      
      // 추가 토스트 알림
      toast.success(`🎉 구매 완료!`, {
        description: `\"${item.name}\"을(를) 성공적으로 구매했습니다!`,
        duration: 3000,
      });
    } else {
      console.log(`❌ 구매 실패: ${item.name}`);
    }
  };

  // 학생이 소유한 아이템들
  const ownedItems = availableItems.filter(item => 
    student.personalData.ownedCharacterItems.includes(item.id)
  );

  // 화폐 아이콘 렌더링 함수
  const renderCurrencyIcon = (currency: string) => {
    if (currency === 'meso') {
      return <span className="text-lg">💰</span>;
    }
    return <span className="text-lg">{CURRENCY_ICONS[currency]}</span>;
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <Card className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Store className="w-6 h-6" />
                {student.name}의 상점 ✨
              </h2>
              <p className="text-indigo-100">
                아바타 아이템을 구매하고 캐릭터를 꾸며보세요!
              </p>
            </div>
            <div className="text-right">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/20 p-3 rounded-lg text-center">
                  <div className="text-2xl mb-1">💰</div>
                  <div className="text-2xl font-bold">{student.personalData?.wallet?.meso || student.meso || 0}</div>
                  <div className="text-indigo-100 text-sm">메소</div>
                </div>
                <div className="bg-white/20 p-3 rounded-lg text-center">
                  <div className="text-2xl mb-1">💎</div>
                  <div className="text-2xl font-bold">{student.personalData?.wallet?.diamond || student.diamond || 0}</div>
                  <div className="text-purple-100 text-sm">다이아</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 캐릭터 미리보기 */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">나의 캐릭터</p>
                <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100 border-2 border-purple-200 shadow-lg">
                  <CharacterAvatar
                    size="large"
                    className="w-full h-full"
                    studentId={student.id}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-purple-800">아바타 상점</h3>
                <p className="text-sm text-gray-600">
                  {ownedItems.length}개의 아이템을 보유하고 있습니다
                </p>
                <p className="text-xs text-gray-500">
                  💡 아이템 조합은 별도 사이트에서 가능합니다
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
          {/* 검색 및 필터 */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-4">
                {/* 검색바 */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="아이템 검색..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* 카테고리 필터 */}
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant={selectedCategory === 'all' ? "default" : "outline"}
                    onClick={() => setSelectedCategory('all')}
                    size="sm"
                  >
                    전체
                  </Button>
                  <Button
                    variant={selectedCategory === 'hair' ? "default" : "outline"}
                    onClick={() => setSelectedCategory('hair')}
                    size="sm"
                  >
                    💇 헤어
                  </Button>
                  <Button
                    variant={selectedCategory === 'face' ? "default" : "outline"}
                    onClick={() => setSelectedCategory('face')}
                    size="sm"
                  >
                    😊 얼굴
                  </Button>
                  <Button
                    variant={selectedCategory === 'clothes' ? "default" : "outline"}
                    onClick={() => setSelectedCategory('clothes')}
                    size="sm"
                  >
                    👕 의상
                  </Button>
                  <Button
                    variant={selectedCategory === 'shoes' ? "default" : "outline"}
                    onClick={() => setSelectedCategory('shoes')}
                    size="sm"
                  >
                    👟 신발
                  </Button>
                  <Button
                    variant={selectedCategory === 'accessory' ? "default" : "outline"}
                    onClick={() => setSelectedCategory('accessory')}
                    size="sm"
                  >
                    👑 액세서리
                  </Button>
                  <Button
                    variant={selectedCategory === 'pet' ? "default" : "outline"}
                    onClick={() => setSelectedCategory('pet')}
                    size="sm"
                  >
                    🐱 펫
                  </Button>
                </div>

              </div>
            </CardContent>
          </Card>

          {/* 아이템 그리드 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map(item => {
              const isOwned = student.personalData.ownedCharacterItems.includes(item.id);
              // 화폐별 구매 가능 여부 확인
              const currentMeso = student.personalData?.wallet?.meso || student.meso || 0;
              const currentDiamond = student.personalData?.wallet?.diamond || student.diamond || 0;
              const canAfford = item.currency === 'meso' ? currentMeso >= item.price : currentDiamond >= item.price;
              
              return (
                <Card key={item.id} className={`overflow-hidden hover:shadow-lg transition-all border-2 border-gray-200 ${isOwned ? 'opacity-60' : ''}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        {getTypeName(item.type)}
                      </Badge>
                      <div className="flex gap-1">
                        {isOwned && (
                          <Badge className="text-xs bg-green-100 text-green-800 border-green-300">
                            보유중
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* 아이템 이미지/아이콘 */}
                    <div className="text-center">
                      {item.imageUrl && item.imageUrl.startsWith('http') ? (
                        <img 
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded-lg mx-auto"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center mx-auto text-3xl">
                          {getItemEmoji(item.type)}
                        </div>
                      )}
                    </div>

                    {/* 아이템 정보 */}
                    <div className="text-center space-y-2">
                      <h3 className="font-semibold text-gray-900">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-gray-600 line-clamp-2">{item.description}</p>
                      )}
                    </div>

                    {/* 가격 및 구매 버튼 */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-1">
                        {renderCurrencyIcon(item.currency)}
                        <span className="font-semibold text-lg">{item.price.toLocaleString()}</span>
                      </div>
                      
                      {isOwned ? (
                        <Button 
                          disabled
                          className="w-full bg-gray-300 text-gray-600"
                          size="sm"
                        >
                          <Crown className="w-4 h-4 mr-2" />
                          보유중
                        </Button>
                      ) : (
                        <Button 
                          onClick={() => handlePurchase(item)}
                          disabled={!canAfford}
                          className={`w-full ${canAfford ? 'bg-indigo-500 hover:bg-indigo-600 text-white' : 'bg-gray-300 text-gray-600'}`}
                          size="sm"
                        >
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          {!canAfford ? '잔액 부족' : '구매하기'}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredItems.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="text-6xl mb-4">🛍️</div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">검색 결과가 없습니다</h3>
                <p className="text-gray-500">다른 검색어나 필터를 선택해보세요!</p>
              </CardContent>
            </Card>
          )}
        </div>

      {/* 구매 완료 다이얼로그 */}
      <Dialog open={isPurchaseDialogOpen} onOpenChange={setIsPurchaseDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">
              🎉 구매 완료! 🎉
            </DialogTitle>
          </DialogHeader>
          
          {purchasedItem && (
            <div className="text-center space-y-4 py-4">
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-900">
                  "{purchasedItem.name}"
                </h3>
                <p className="text-gray-600">아이템을 성공적으로 구매했습니다!</p>
                
                <div className="flex items-center justify-center gap-2 text-lg">
                  <span>💰</span>
                  <span className="font-semibold">
                    {purchasedItem.currency === 'meso' ? '메소' : '다이아'} {purchasedItem.price.toLocaleString()} 소비
                  </span>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <Wallet className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold text-blue-800">남은 잔액</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-xl">💰</div>
                    <div className="font-bold">{student.personalData?.wallet?.meso || 0}</div>
                    <div className="text-gray-600">메소</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl">💎</div>
                    <div className="font-bold">{student.personalData?.wallet?.diamond || 0}</div>
                    <div className="text-gray-600">다이아</div>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                <p className="text-sm text-yellow-800 text-center">
                  💡 내 캐릭터 메뉴에서 새 아이템을 확인하고 아바타를 꾸며보세요!
                </p>
              </div>

              <Button 
                onClick={() => setIsPurchaseDialogOpen(false)}
                className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
              >
                확인
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 상점 안내 */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Sparkles className="w-5 h-5" />
            상점 이용 안내 💡
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <span className="text-lg">💰</span>
                메소 획득법
              </h4>
              <p className="text-sm text-blue-700">
                미션을 완료하면 메소를 얻을 수 있어요!
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-2">💎 다이아 획득법</h4>
              <p className="text-sm text-purple-700">
                특별한 업적이나 이벤트로 다이아를 얻을 수 있어요!
              </p>
            </div>
          </div>
          <div className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <p className="text-center text-yellow-800 text-sm">
              🎨 아바타 아이템을 구매한 후, 별도의 캐릭터 조합 사이트에서 나만의 캐릭터를 꾸며보세요!
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// 헬퍼 함수들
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

function getRarityBadgeClass(rarity: string): string {
  switch (rarity) {
    case 'common': return 'bg-gray-100 text-gray-800 border-gray-300';
    case 'rare': return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'epic': return 'bg-purple-100 text-purple-800 border-purple-300';
    case 'legendary': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    default: return 'bg-gray-100 text-gray-800 border-gray-300';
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