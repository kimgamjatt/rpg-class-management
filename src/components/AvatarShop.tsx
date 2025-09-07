import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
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
  Calendar,
  Plus,
  Edit,
  Trash2,
  Upload,
  Settings,
  Gift
} from 'lucide-react';
import { CharacterItem } from './CharacterAvatar';
import { CHARACTER_ITEMS, RARITY_COLORS, RARITY_TEXT_COLORS, CURRENCY_ICONS } from './CharacterShopData';
import { AvatarPreview } from './AvatarPreview';
import { SpecialEventItemManager } from './SpecialEventItemManager';
import { StudentItemGiftManager } from './StudentItemGiftManager';
import { toast } from 'sonner@2.0.3';
import { useClass } from './ClassContext';

export function AvatarShop() {
  const { students, purchaseItem, avatarShopItems, currentSeason, addAvatarShopItem, updateAvatarShopItem, removeAvatarShopItem } = useClass();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CharacterItem['type']>('all');

  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [availableItems, setAvailableItems] = useState<CharacterItem[]>([]);
  
  // 아이템 업로드/편집 상태
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [uploadForm, setUploadForm] = useState({
    name: '',
    category: 'hair' as 'hair' | 'face' | 'clothes' | 'shoes' | 'head-accessory' | 'face-accessory' | 'hand-accessory' | 'pet',
    price: 100,
    imageUrl: '',
    description: '',
    fixedX: 0,
    fixedY: 0,
    fixedScale: 1.0,
    isLimited: false
  });

  // 카테고리 매핑 함수
  const mapCategoryToType = (category: string): CharacterItem['type'] => {
    switch (category) {
      case 'hair': return 'hair';
      case 'face': return 'face';
      case 'clothes': return 'clothes';
      case 'shoes': return 'shoes';
      case 'head-accessory': return 'accessory';
      case 'face-accessory': return 'accessory';
      case 'hand-accessory': return 'accessory';
      case 'accessories': return 'accessory'; // 이전 버전 호환성
      case 'pet': return 'pet';
      default: return 'hair';
    }
  };

  // 타입별 레이어 매핑
  const getLayerByType = (type: CharacterItem['type'], category?: string): number => {
    switch (type) {
      case 'hair': return 10;
      case 'face': return 5;
      case 'clothes': return 8;
      case 'shoes': return 6;
      case 'accessory': 
        // 세부 카테고리에 따라 다른 레이어 적용
        if (category === 'head-accessory') return 12;
        if (category === 'face-accessory') return 13;
        if (category === 'hand-accessory') return 14;
        return 12;
      case 'pet': return 15;
      default: return 1;
    }
  };

  // 아이템 이모지 가져오기 (세분화된 카테고리별)
  const getItemEmoji = (type: CharacterItem['type'], category?: string): string => {
    switch (type) {
      case 'hair': return '💇';
      case 'face': return '😊';
      case 'clothes': return '👕';
      case 'shoes': return '👟';
      case 'accessory': 
        if (category === 'head-accessory') return '👑';
        if (category === 'face-accessory') return '🥽';
        if (category === 'hand-accessory') return '🧤';
        return '💍';
      case 'pet': return '🐱';
      default: return '🎁';
    }
  };

  // ClassContext의 avatarShopItems와 기본 아이템들을 합쳐서 사용
  useEffect(() => {
    // 기본 아이템들과 교사가 추가한 아이템들을 합치기
    const combinedItems: CharacterItem[] = [];
    
    // 기본 CHARACTER_ITEMS 추가 (빈 배열이므로 이제 추가되지 않음)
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
          layer: getLayerByType(mapCategoryToType(shopItem.category), shopItem.category),
          description: shopItem.description,
          rarity: 'rare', // 교사가 추가한 아이템은 기본적으로 희귀 등급
          isLimited: shopItem.isLimited || false // 한정판 여부 추가
        };
        combinedItems.push(characterItem);
      }
    });
    
    setAvailableItems(combinedItems);
  }, [avatarShopItems]); // avatarShopItems가 변경될 때마다 업데이트

  // 필터링된 아이템들
  const filteredItems = availableItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // 타입별 이름 (세분화된 카테고리별)
  const getTypeName = (type: CharacterItem['type'], category?: string) => {
    switch (type) {
      case 'hair': return '헤어';
      case 'face': return '얼굴';
      case 'clothes': return '의상';
      case 'shoes': return '신발';
      case 'accessory': 
        if (category === 'head-accessory') return '머리장식';
        if (category === 'face-accessory') return '얼굴장식';
        if (category === 'hand-accessory') return '손장식';
        return '액세서리';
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
    if (!selectedStudent) {
      toast.error('구매할 학생을 선택해주세요!');
      return;
    }

    const success = purchaseItem(
      selectedStudent,
      item.id,
      'avatar',
      item.price,
      item.currency
    );

    if (success) {
      toast.success(`${item.name}을(를) 구매했습니다! 🎉`);
    }
  };

  // 아이템 업로드/편집 폼 리셋
  const resetUploadForm = () => {
    setUploadForm({
      name: '',
      category: 'hair',
      price: 100,
      imageUrl: '',
      description: '',
      fixedX: 0,
      fixedY: 0,
      fixedScale: 1.0,
      isLimited: false
    });
    setEditingItem(null);
  };

  // 아이템 업로드 처리
  const handleUploadItem = () => {
    if (!uploadForm.name.trim() || !uploadForm.imageUrl.trim()) {
      toast.error('아이템 이름과 이미지 URL을 입력해주세요!');
      return;
    }

    const itemData = {
      id: editingItem ? editingItem.id : `teacher_${Date.now()}`,
      name: uploadForm.name,
      category: uploadForm.category,
      price: uploadForm.price,
      imageUrl: uploadForm.imageUrl,
      description: uploadForm.description,
      teacherScale: uploadForm.fixedScale,
      fixedPosition: {
        x: uploadForm.fixedX,
        y: uploadForm.fixedY
      },
      isLimited: uploadForm.isLimited
    };

    if (editingItem) {
      updateAvatarShopItem(editingItem.id, itemData);
      toast.success('아이템이 수정되었습니다! ✨');
    } else {
      addAvatarShopItem(itemData);
      toast.success('새 아이템이 추가되었습니다! 🎉');
    }

    setShowUploadDialog(false);
    resetUploadForm();
  };

  // 아이템 편집 시작
  const handleEditItem = (item: any) => {
    setUploadForm({
      name: item.name,
      category: item.category || (item.type === 'accessory' ? 'head-accessory' : item.type),
      price: item.price,
      imageUrl: item.imageUrl,
      description: item.description || '',
      fixedX: item.fixedPosition?.x || 0,
      fixedY: item.fixedPosition?.y || 0,
      fixedScale: item.teacherScale || 1.0,
      isLimited: item.isLimited || false
    });
    setEditingItem(item);
    setShowUploadDialog(true);
  };

  // 아이템 삭제 처리
  const handleDeleteItem = (item: any) => {
    if (!confirm(`"${item.name}" 아이템을 삭제하시겠습니까?`)) {
      return;
    }

    removeAvatarShopItem(item.id);
    toast.success('아이템이 삭제되었습니다.');
  };

  // 교사가 업로드한 아이템인지 확인
  const isTeacherItem = (itemId: string) => {
    return itemId.startsWith('teacher_') || avatarShopItems.some(item => item.id === itemId);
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
                아바타 상점 ✨
              </h2>
              <p className="text-indigo-100">
                다양한 아바타 아이템으로 나만의 캐릭터를 꾸며보세요!
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">👗</div>
              <div className="text-sm text-indigo-100">
                총 {availableItems.length}개 아이템
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="shop" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="shop" className="flex items-center gap-2">
            <Store className="w-4 h-4" />
            상점
          </TabsTrigger>
          <TabsTrigger value="gift" className="flex items-center gap-2">
            <Gift className="w-4 h-4" />
            아이템 지급
          </TabsTrigger>
          <TabsTrigger value="events" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            특별 이벤트
          </TabsTrigger>
        </TabsList>

        <TabsContent value="shop" className="space-y-6">
          {/* 아이템 업로드 버튼 */}
          <Card>
            <CardContent className="p-4">
              <Dialog open={showUploadDialog} onOpenChange={(open) => {
                setShowUploadDialog(open);
                if (!open) resetUploadForm();
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    새 아이템 추가
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? '아이템 편집' : '새 아이템 추가'}
                    </DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    <div>
                      <Label>아이템 이름</Label>
                      <Input
                        value={uploadForm.name}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="예: 멋진 모자"
                      />
                    </div>
                    
                    <div>
                      <Label>카테고리</Label>
                      <Select 
                        value={uploadForm.category} 
                        onValueChange={(value: any) => setUploadForm(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hair">💇 헤어</SelectItem>
                          <SelectItem value="face">😊 얼굴</SelectItem>
                          <SelectItem value="clothes">👕 의상</SelectItem>
                          <SelectItem value="shoes">👟 신발</SelectItem>
                          <SelectItem value="head-accessory">👑 머리장식</SelectItem>
                          <SelectItem value="face-accessory">🥽 얼굴장식</SelectItem>
                          <SelectItem value="hand-accessory">🧤 손장식</SelectItem>
                          <SelectItem value="pet">🐱 펫</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>가격 (다이아)</Label>
                      <Input
                        type="number"
                        value={uploadForm.price}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, price: parseInt(e.target.value) || 0 }))}
                        min="0"
                      />
                    </div>
                    
                    <div>
                      <Label>이미지 URL</Label>
                      <Input
                        value={uploadForm.imageUrl}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                        placeholder="https://example.com/image.png"
                      />
                    </div>
                    
                    <div>
                      <Label>설명</Label>
                      <Textarea
                        value={uploadForm.description}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="아이템 설명을 입력하세요..."
                      />
                    </div>
                    
                    {/* 위치 고정 설정 */}
                    <div className="space-y-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-medium text-blue-800">위치 고정 설정</h4>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-sm">X 위치</Label>
                          <Input
                            type="number"
                            value={uploadForm.fixedX}
                            onChange={(e) => setUploadForm(prev => ({ ...prev, fixedX: parseInt(e.target.value) || 0 }))}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label className="text-sm">Y 위치</Label>
                          <Input
                            type="number"
                            value={uploadForm.fixedY}
                            onChange={(e) => setUploadForm(prev => ({ ...prev, fixedY: parseInt(e.target.value) || 0 }))}
                            placeholder="0"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label className="text-sm">크기 (배율)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="3.0"
                          value={uploadForm.fixedScale}
                          onChange={(e) => setUploadForm(prev => ({ ...prev, fixedScale: parseFloat(e.target.value) || 1.0 }))}
                          placeholder="1.0"
                        />
                      </div>
                      
                      <p className="text-xs text-blue-600">
                        💡 위치와 크기를 고정하면 학생들이 조절할 수 없습니다.
                      </p>
                    </div>
                    
                    {/* 한정판 설정 */}
                    <div className="flex items-center space-x-2 p-3 bg-amber-50 rounded-lg border border-amber-200">
                      <input
                        type="checkbox"
                        id="isLimited"
                        checked={uploadForm.isLimited}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, isLimited: e.target.checked }))}
                        className="w-4 h-4 text-amber-600 bg-gray-100 border-gray-300 rounded focus:ring-amber-500"
                      />
                      <Label htmlFor="isLimited" className="text-amber-800">
                        ⭐ 한정판 아이템으로 설정
                      </Label>
                    </div>
                    {uploadForm.isLimited && (
                      <div className="text-xs text-amber-600 px-3">
                        💫 한정판 아이템은 특별한 배지가 표시됩니다!
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button onClick={handleUploadItem} className="flex-1">
                        {editingItem ? '수정하기' : '추가하기'}
                      </Button>
                      <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
                        취소
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          {/* 검색 및 필터 */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-4">
                {/* 학생 선택 */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">구매할 학생 선택</label>
                  <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                    <SelectTrigger>
                      <SelectValue placeholder="학생을 선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map(student => (
                        <SelectItem key={student.id} value={student.id}>
                          <div className="flex items-center gap-2">
                            <span>{student.name}</span>
                            <span className="text-xs text-gray-500">
                              🪙 {student.meso.toLocaleString()} | 💎 {student.diamond.toLocaleString()}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* 미리보기 기능 */}
                {selectedStudent && (
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-purple-800 mb-1">아바타 미리보기</h4>
                        <p className="text-sm text-purple-600">
                          구매 전에 아이템을 미리 착용해볼 수 있습니다!
                        </p>
                      </div>
                      <AvatarPreview
                        studentId={selectedStudent}
                        currentEquipment={students.find(s => s.id === selectedStudent)?.personalData.characterEquipment || {}}
                        ownedItems={students.find(s => s.id === selectedStudent)?.personalData.ownedCharacterItems || []}
                        triggerButton={
                          <Button className="bg-purple-500 hover:bg-purple-600 text-white">
                            <User2 className="w-4 h-4 mr-2" />
                            미리보기
                          </Button>
                        }
                      />
                    </div>
                  </div>
                )}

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
                    variant={selectedCategory === 'all' ? 'default' : 'outline'}
                    onClick={() => setSelectedCategory('all')}
                    size="sm"
                  >
                    전체
                  </Button>
                  <Button
                    variant={selectedCategory === 'hair' ? 'default' : 'outline'}
                    onClick={() => setSelectedCategory('hair')}
                    size="sm"
                  >
                    💇 헤어
                  </Button>
                  <Button
                    variant={selectedCategory === 'face' ? 'default' : 'outline'}
                    onClick={() => setSelectedCategory('face')}
                    size="sm"
                  >
                    😊 얼굴
                  </Button>
                  <Button
                    variant={selectedCategory === 'clothes' ? 'default' : 'outline'}
                    onClick={() => setSelectedCategory('clothes')}
                    size="sm"
                  >
                    👕 의상
                  </Button>
                  <Button
                    variant={selectedCategory === 'shoes' ? 'default' : 'outline'}
                    onClick={() => setSelectedCategory('shoes')}
                    size="sm"
                  >
                    👟 신발
                  </Button>
                  <Button
                    variant={selectedCategory === 'accessory' ? 'default' : 'outline'}
                    onClick={() => setSelectedCategory('accessory')}
                    size="sm"
                  >
                    💍 장식품
                  </Button>
                  <Button
                    variant={selectedCategory === 'pet' ? 'default' : 'outline'}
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
              const selectedStudentData = selectedStudent ? students.find(s => s.id === selectedStudent) : null;
              const isOwned = selectedStudentData ? selectedStudentData.personalData.ownedCharacterItems.includes(item.id) : false;
              const canAfford = selectedStudentData ? (item.currency === 'meso' ? selectedStudentData.meso >= item.price : selectedStudentData.diamond >= item.price) : false;
              
              return (
                <Card key={item.id} className={`overflow-hidden hover:shadow-lg transition-all border-2 border-gray-200 ${isOwned ? 'opacity-60' : ''}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        {/* 세분화된 카테고리별 타입명 표시 */}
                        {avatarShopItems.find(shopItem => shopItem.id === item.id)?.category ? 
                          getTypeName(item.type, avatarShopItems.find(shopItem => shopItem.id === item.id)?.category) :
                          getTypeName(item.type)
                        }
                      </Badge>
                      <div className="flex gap-1">
                        {isOwned && (
                          <Badge className="text-xs bg-green-100 text-green-800 border-green-300">
                            보유중
                          </Badge>
                        )}
                        {/* 한정판 배지 */}
                        {(item as any).isLimited && (
                          <Badge className="text-xs bg-amber-100 text-amber-800 border-amber-300">
                            <Star className="w-3 h-3 mr-1" />
                            한정판
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    {/* 교사가 추가한 아이템만 관리 버튼 표시 */}
                    {isTeacherItem(item.id) && (
                      <div className="flex gap-1 mt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            const teacherItem = avatarShopItems.find(shopItem => shopItem.id === item.id);
                            if (teacherItem) handleEditItem(teacherItem);
                          }}
                          className="flex-1 text-xs"
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          편집
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            const teacherItem = avatarShopItems.find(shopItem => shopItem.id === item.id);
                            if (teacherItem) handleDeleteItem(teacherItem);
                          }}
                          className="text-xs"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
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
                          {getItemEmoji(item.type, avatarShopItems.find(shopItem => shopItem.id === item.id)?.category)}
                        </div>
                      )}
                    </div>

                    {/* 아이템 정보 */}
                    <div className="text-center">
                      <h3 className="font-semibold text-gray-900 mb-1">{item.name}</h3>
                      {item.description && (
                        <p className="text-xs text-gray-600 mb-2">{item.description}</p>
                      )}
                      <div className="text-sm text-gray-700 mb-3">
                        {item.price}{item.currency === 'meso' ? '🪙' : '💎'}
                      </div>
                    </div>

                    {/* 구매 버튼 */}
                    <Button
                      onClick={() => handlePurchase(item)}
                      disabled={!selectedStudent || isOwned}
                      className={`w-full transition-all ${
                        isOwned 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : canAfford 
                            ? 'bg-indigo-500 hover:bg-indigo-600' 
                            : 'bg-red-400 hover:bg-red-500'
                      }`}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      {isOwned ? '보유중' : (canAfford || !selectedStudent) ? '구매하기' : '잔액 부족'}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* 빈 상태 메시지 */}
          {filteredItems.length === 0 && (
            <Card className="bg-white shadow-sm">
              <CardContent className="p-8 text-center">
                <div className="text-6xl mb-4">🛍️</div>
                <p className="text-gray-600 mb-2">표시할 아이템이 없어요</p>
                <p className="text-sm text-gray-500">새로운 아이템을 추가하거나 검색 조건을 변경해보세요!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="gift" className="space-y-6">
          <StudentItemGiftManager />
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <SpecialEventItemManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}