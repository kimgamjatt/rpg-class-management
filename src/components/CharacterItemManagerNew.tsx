import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Plus,
  Search,
  Palette,
  Trash2,
  Edit,
  Sparkles,
  Crown,
  Shirt,
  User2,
  Save,
  X
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { CharacterItem } from './CharacterAvatar';
import { CHARACTER_ITEMS, RARITY_COLORS, RARITY_TEXT_COLORS } from './CharacterShopData';
import { useClass } from './ClassContextFixed';

export function CharacterItemManagerNew() {
  const { avatarShopItems, addAvatarShopItem, removeAvatarShopItem, updateAvatarShopItem } = useClass();
  const [items, setItems] = useState<CharacterItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'hair' | 'face' | 'clothes' | 'shoes' | 'accessory' | 'pet'>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // ClassContext의 avatarShopItems를 CharacterItem 형태로 변환하여 표시
  useEffect(() => {
    const convertedItems: CharacterItem[] = [];
    
    // 기본 아이템들 추가
    CHARACTER_ITEMS.forEach(item => {
      convertedItems.push(item);
    });
    
    // 교사가 추가한 avatarShopItems 변환하여 추가
    avatarShopItems.forEach((shopItem: any) => {
      if (!convertedItems.some(item => item.id === shopItem.id)) {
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
        convertedItems.push(characterItem);
      }
    });
    
    setItems(convertedItems);
  }, [avatarShopItems]);

  // 새 아이템 생성 폼 상태
  const [newItem, setNewItem] = useState({
    name: '',
    type: 'hair' as CharacterItem['type'],
    imageUrl: '',
    price: 0,
    currency: 'diamond' as 'meso' | 'diamond',
    rarity: 'common' as CharacterItem['rarity'],
    description: ''
  });

  // 새 아이템 생성 및 상점에 추가
  const createItem = () => {
    if (!newItem.name.trim()) {
      toast.error('아이템 이름을 입력해주세요');
      return;
    }

    // addAvatarShopItem으로 직접 추가
    const itemData = {
      id: `${newItem.type}_${Date.now()}`,
      name: newItem.name.trim(),
      category: newItem.type === 'accessory' ? 'accessories' : newItem.type, // 카테고리 매핑
      imageUrl: newItem.imageUrl,
      price: newItem.price,
      description: newItem.description.trim() || `멋진 ${newItem.name}`
    };

    addAvatarShopItem(itemData);
    
    // 폼 초기화
    setNewItem({
      name: '',
      type: 'hair',
      imageUrl: '',
      price: 0,
      currency: 'diamond',
      rarity: 'common',
      description: ''
    });
    setIsCreateDialogOpen(false);
  };

  // 타입별 레이어 설정
  const getLayerByType = (type: CharacterItem['type']): number => {
    const layers = {
      face: 5,
      hair: 10,
      shoes: 12,
      clothes: 15,
      accessory: 20,
      pet: 25
    };
    return layers[type] || 10;
  };

  // 아이템 삭제
  const deleteItem = (itemId: string) => {
    // 기본 아이템인지 확인 (기본 아이템은 삭제 불가)
    const isDefaultItem = CHARACTER_ITEMS.some(item => item.id === itemId);
    if (isDefaultItem) {
      toast.error('기본 아이템은 삭제할 수 없습니다.');
      return;
    }
    
    if (confirm('정말로 이 아이템을 삭제하시겠습니까?')) {
      // ClassContext의 removeAvatarShopItem 사용
      removeAvatarShopItem(itemId);
      toast.success('아이템이 삭제되었습니다.');
    }
  };

  // 아이템 편집 시작
  const startEditItem = (item: any) => {
    // 기본 아이템인지 확인 (기본 아이템은 편집 불가)
    const isDefaultItem = CHARACTER_ITEMS.some(defaultItem => defaultItem.id === item.id);
    if (isDefaultItem) {
      toast.error('기본 아이템은 편집할 수 없습니다.');
      return;
    }

    // 상점 아이템 데이터 찾기
    const shopItem = avatarShopItems.find(shopItem => shopItem.id === item.id);
    if (!shopItem) {
      toast.error('편집할 수 없는 아이템입니다.');
      return;
    }

    setEditingItem({
      id: shopItem.id,
      name: shopItem.name,
      category: shopItem.category,
      price: shopItem.price,
      imageUrl: shopItem.imageUrl,
      description: shopItem.description
    });
    setIsEditDialogOpen(true);
  };

  // 아이템 편집 저장
  const saveEditItem = () => {
    if (!editingItem.name.trim()) {
      toast.error('아이템 이름을 입력해주세요');
      return;
    }

    updateAvatarShopItem(editingItem.id, {
      name: editingItem.name.trim(),
      category: editingItem.category,
      price: editingItem.price,
      imageUrl: editingItem.imageUrl,
      description: editingItem.description.trim()
    });

    setIsEditDialogOpen(false);
    setEditingItem(null);
    toast.success('아이템이 수정되었습니다.');
  };

  // 필터링된 아이템들
  const filteredItems = items.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.type === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = [
    { id: 'all', name: '전체', icon: Palette, count: items.length },
    { id: 'hair', name: '헤어', icon: User2, count: items.filter(i => i.type === 'hair').length },
    { id: 'face', name: '얼굴', icon: User2, count: items.filter(i => i.type === 'face').length },
    { id: 'clothes', name: '의상', icon: Shirt, count: items.filter(i => i.type === 'clothes').length },
    { id: 'shoes', name: '신발', icon: User2, count: items.filter(i => i.type === 'shoes').length },
    { id: 'accessory', name: '액세서리', icon: Crown, count: items.filter(i => i.type === 'accessory').length },
    { id: 'pet', name: '펫', icon: Crown, count: items.filter(i => i.type === 'pet').length }
  ];

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <Card className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">상점 아이템 관리 🎨</h2>
              <p className="text-indigo-100">
                아바타 상점에 올릴 캐릭터 아이템을 생성하고 관리하세요
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">✨</div>
              <div className="text-sm text-indigo-100">총 {items.length}개 아이템</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 아이템 관리 */}
      <div className="w-full">
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* 사이드바 - 카테고리 */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-indigo-800">
                    <Palette className="w-5 h-5" />
                    카테고리
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {categories.map(category => {
                      const Icon = category.icon;
                      const isSelected = selectedCategory === category.id;
                      
                      return (
                        <Button
                          key={category.id}
                          variant={isSelected ? "default" : "ghost"}
                          onClick={() => setSelectedCategory(category.id as any)}
                          className={`w-full justify-between ${
                            isSelected 
                              ? 'bg-indigo-500 hover:bg-indigo-600 text-white'
                              : 'text-indigo-700 hover:bg-indigo-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" />
                            {category.name}
                          </div>
                          <Badge variant="outline" className={isSelected ? 'border-white text-white' : 'border-indigo-200 text-indigo-700'}>
                            {category.count}
                          </Badge>
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* 새 아이템 생성 버튼 */}
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600">
                    <Plus className="w-4 h-4 mr-2" />
                    새 아이템 만들기
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>새 캐릭터 아이템 만들기</DialogTitle>
                  </DialogHeader>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">아이템 이름</Label>
                        <Input
                          id="name"
                          value={newItem.name}
                          onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="예: 귀여운 모자"
                        />
                      </div>
                      <div>
                        <Label htmlFor="type">아이템 종류</Label>
                        <Select value={newItem.type} onValueChange={(value: CharacterItem['type']) => 
                          setNewItem(prev => ({ ...prev, type: value }))
                        }>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="hair">헤어</SelectItem>
                            <SelectItem value="face">얼굴</SelectItem>
                            <SelectItem value="clothes">의상</SelectItem>
                            <SelectItem value="shoes">신발</SelectItem>
                            <SelectItem value="accessory">액세서리</SelectItem>
                            <SelectItem value="pet">펫</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="description">설명</Label>
                      <Textarea
                        id="description"
                        value={newItem.description}
                        onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="아이템에 대한 설명을 입력하세요"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="price">가격</Label>
                        <Input
                          id="price"
                          type="number"
                          value={newItem.price}
                          onChange={(e) => setNewItem(prev => ({ ...prev, price: parseInt(e.target.value) || 0 }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="currency">화폐</Label>
                        <Select value={newItem.currency} onValueChange={(value: 'meso' | 'diamond') => 
                          setNewItem(prev => ({ ...prev, currency: value }))
                        }>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="diamond">💎 다이아</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-500 mt-1">
                          아이템은 다이아로만 구매 가능합니다
                        </p>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="imageUrl">🔗 이미지 URL</Label>
                      <Input
                        id="imageUrl"
                        value={newItem.imageUrl}
                        onChange={(e) => setNewItem(prev => ({ ...prev, imageUrl: e.target.value }))}
                        placeholder="https://..."
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        이미지 URL을 직접 입력해주세요 (권장사이즈: 200x200px)
                      </p>
                    </div>

                    {/* 이미지 미리보기 */}
                    {newItem.imageUrl && (
                      <div className="text-center">
                        <Label>✨ 미리보기</Label>
                        <div className="mt-2 inline-block p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                          <img 
                            src={newItem.imageUrl} 
                            alt="미리보기"
                            className="w-24 h-24 object-cover rounded-lg"
                            onError={(e) => {
                              console.log('이미지 로드 실패');
                              e.currentTarget.style.display = 'none';
                              toast.error('이미지를 불러올 수 없습니다. 다른 이미지를 선택해주세요.');
                            }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          학생들이 이 이미지로 아이템을 확인할 수 있습니다
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      취소
                    </Button>
                    <Button onClick={createItem} className="bg-green-500 hover:bg-green-600">
                      <Plus className="w-4 h-4 mr-2" />
                      아이템 생성
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* 메인 컨텐츠 */}
            <div className="lg:col-span-3 space-y-4">
              {/* 검색 및 필터 */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <Input
                        placeholder="아이템 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <Button variant="outline">
                      <Search className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* 아이템 그리드 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.map(item => (
                  <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <CardContent className="p-4">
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

                      <div className="text-center">
                        <h3 className="font-semibold text-purple-900 mb-1">{item.name}</h3>
                        <Badge className={getRarityBadgeClass(item.rarity)}>
                          {getRarityName(item.rarity)}
                        </Badge>
                      </div>

                      <div className="mt-3 text-sm text-gray-600">
                        <p className="truncate">{item.description}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span>
                            {item.currency === 'meso' ? '💰' : '💎'} {item.price}
                          </span>
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {getTypeName(item.type)}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-3">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => startEditItem(item)}
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          수정
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => deleteItem(item.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredItems.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="text-6xl mb-4">🎨</div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">아이템이 없습니다</h3>
                    <p className="text-gray-500">새로운 캐릭터 아이템을 만들어보세요!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 편집 다이얼로그 */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>아이템 편집</DialogTitle>
          </DialogHeader>

          {editingItem && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="editName">아이템 이름</Label>
                  <Input
                    id="editName"
                    value={editingItem.name}
                    onChange={(e) => setEditingItem(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="예: 귀여운 모자"
                  />
                </div>
                <div>
                  <Label htmlFor="editCategory">아이템 종류</Label>
                  <Select value={editingItem.category} onValueChange={(value) => 
                    setEditingItem(prev => ({ ...prev, category: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hair">헤어</SelectItem>
                      <SelectItem value="face">얼굴</SelectItem>
                      <SelectItem value="clothes">의상</SelectItem>
                      <SelectItem value="shoes">신발</SelectItem>
                      <SelectItem value="accessories">액세서리</SelectItem>
                      <SelectItem value="pet">펫</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="editDescription">설명</Label>
                <Textarea
                  id="editDescription"
                  value={editingItem.description}
                  onChange={(e) => setEditingItem(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="아이템에 대한 설명을 입력하세요"
                />
              </div>

              <div>
                <Label htmlFor="editPrice">가격</Label>
                <Input
                  id="editPrice"
                  type="number"
                  value={editingItem.price}
                  onChange={(e) => setEditingItem(prev => ({ ...prev, price: parseInt(e.target.value) || 0 }))}
                />
              </div>

              <div>
                <Label htmlFor="editImageUrl">🔗 이미지 URL</Label>
                <Input
                  id="editImageUrl"
                  value={editingItem.imageUrl}
                  onChange={(e) => setEditingItem(prev => ({ ...prev, imageUrl: e.target.value }))}
                  placeholder="https://..."
                />
                <p className="text-sm text-gray-500 mt-1">
                  이미지 URL을 직접 입력해주세요 (권장사이즈: 200x200px)
                </p>
              </div>

              {/* 이미지 미리보기 */}
              {editingItem.imageUrl && (
                <div className="text-center">
                  <Label>✨ 미리보기</Label>
                  <div className="mt-2 inline-block p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                    <img 
                      src={editingItem.imageUrl} 
                      alt="미리보기"
                      className="w-24 h-24 object-cover rounded-lg"
                      onError={(e) => {
                        console.log('이미지 로드 실패');
                        e.currentTarget.style.display = 'none';
                        toast.error('이미지를 불러올 수 없습니다. 다른 이미지를 선택해주세요.');
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    학생들이 이 이미지로 아이템을 확인할 수 있습니다
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              <X className="w-4 h-4 mr-2" />
              취소
            </Button>
            <Button onClick={saveEditItem} className="bg-blue-500 hover:bg-blue-600">
              <Save className="w-4 h-4 mr-2" />
              저장
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// 헬퍼 함수들
function getItemEmoji(type: CharacterItem['type'] | string): string {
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

function getRarityName(rarity: string): string {
  switch (rarity) {
    case 'common': return '일반';
    case 'rare': return '희귀';
    case 'epic': return '영웅';
    case 'legendary': return '전설';
    default: return '일반';
  }
}

function getTypeName(type: string): string {
  switch (type) {
    case 'hair': return '헤어';
    case 'face': return '얼굴';
    case 'clothes': return '의상';
    case 'shoes': return '신발';
    case 'accessory': return '액세서리';
    case 'pet': return '펫';
    default: return '기타';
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