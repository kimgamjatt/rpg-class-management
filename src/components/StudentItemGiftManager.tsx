import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { 
  Gift, 
  User2, 
  Search,
  Crown,
  Shirt,
  Star,
  Heart,
  Sparkles,
  Users,
  Package,
  Check
} from 'lucide-react';
import { CharacterItem } from './CharacterAvatar';
import { CHARACTER_ITEMS } from './CharacterShopData';
import { AvatarPreview } from './AvatarPreview';
import { toast } from 'sonner@2.0.3';
import { useClass } from './ClassContext';

export function StudentItemGiftManager() {
  const { students, avatarShopItems, updateStudentData } = useClass();
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CharacterItem['type']>('all');
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [giftingItemId, setGiftingItemId] = useState<string | null>(null);

  // 모든 아이템 목록 생성 (기본 아이템 + 교사 추가 아이템)
  const getAllItems = (): CharacterItem[] => {
    const combinedItems: CharacterItem[] = [...CHARACTER_ITEMS];
    
    // 교사가 추가한 아이템들 변환 및 추가
    avatarShopItems.forEach((shopItem: any) => {
      if (!combinedItems.some(item => item.id === shopItem.id)) {
        const characterItem: CharacterItem = {
          id: shopItem.id,
          name: shopItem.name,
          type: mapCategoryToType(shopItem.category),
          imageUrl: shopItem.imageUrl,
          price: shopItem.price,
          currency: 'diamond',
          layer: getLayerByType(mapCategoryToType(shopItem.category), shopItem.category),
          description: shopItem.description,
          rarity: 'rare',
          isLimited: shopItem.isLimited || false
        };
        combinedItems.push(characterItem);
      }
    });
    
    return combinedItems;
  };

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
      case 'accessories': return 'accessory';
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
        if (category === 'head-accessory') return 12;
        if (category === 'face-accessory') return 13;
        if (category === 'hand-accessory') return 14;
        return 12;
      case 'pet': return 15;
      default: return 1;
    }
  };

  // 필터링된 아이템들
  const filteredItems = getAllItems().filter(item => {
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

  // 아이템 이모지 가져오기
  const getItemEmoji = (type: CharacterItem['type']): string => {
    switch (type) {
      case 'hair': return '💇';
      case 'face': return '😊';
      case 'clothes': return '👕';
      case 'shoes': return '👟';
      case 'accessory': return '💍';
      case 'pet': return '🐱';
      default: return '🎁';
    }
  };

  // 학생 다중 선택 토글
  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  // 모든 학생 선택/해제
  const toggleAllStudents = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(s => s.id));
    }
  };

  // 아이템 지급 확인 (간단한 즉시 지급 방식)
  const handleGiftItem = async (item: CharacterItem) => {
    if (!isMultiSelectMode && !selectedStudent) {
      toast.error('지급받을 학생을 선택해주세요!');
      return;
    }
    
    if (isMultiSelectMode && selectedStudents.length === 0) {
      toast.error('지급받을 학생들을 선택해주세요!');
      return;
    }

    // 로딩 상태 설정
    setGiftingItemId(item.id);
    
    try {
      // 바로 지급 실행
      await executeGiftItem(item);
    } finally {
      // 로딩 상태 해제
      setTimeout(() => {
        setGiftingItemId(null);
      }, 1000);
    }
  };

  // 아이템 지급 실행 (개선된 버전)
  const executeGiftItem = async (item: CharacterItem) => {
    const targetStudents = isMultiSelectMode ? selectedStudents : [selectedStudent];
    let successCount = 0;
    let alreadyOwnedCount = 0;
    const successStudentNames: string[] = [];

    console.log('🎁 아이템 지급 시작:', {
      item: item.name,
      targetStudents,
      isMultiMode: isMultiSelectMode
    });

    targetStudents.forEach(studentId => {
      const student = students.find(s => s.id === studentId);
      if (!student) {
        console.warn(`❌ 학생을 찾을 수 없음: ${studentId}`);
        return;
      }

      // 이미 보유하고 있는지 확인
      if (student.personalData.ownedCharacterItems.includes(item.id)) {
        console.log(`ℹ️ ${student.name}은 이미 ${item.name}을 보유중`);
        alreadyOwnedCount++;
        return;
      }

      try {
        // 아이템 지급 - 개선된 방식
        const updatedOwnedItems = [...student.personalData.ownedCharacterItems, item.id];
        
        // updateStudentData 함수를 사용하여 업데이트
        updateStudentData(studentId, 'personalData', {
          ...student.personalData,
          ownedCharacterItems: updatedOwnedItems
        });

        console.log(`✅ ${student.name}에게 ${item.name} 아이템 지급 완료`);
        successCount++;
        successStudentNames.push(student.name);
      } catch (error) {
        console.error(`❌ ${student.name}에게 아이템 지급 실패:`, error);
      }
    });

    // 결과 알림 - 개선된 메시지
    if (successCount > 0) {
      const displayNames = successStudentNames.slice(0, 3);
      const moreCount = successStudentNames.length - 3;
      
      toast.success(
        `🎁 ${item.name} 지급 완료!`, 
        {
          description: `${successCount}명에게 성공적으로 지급 (${displayNames.join(', ')}${moreCount > 0 ? ` 외 ${moreCount}명` : ''})`
        }
      );
    }

    if (alreadyOwnedCount > 0) {
      toast.info(`ℹ️ ${alreadyOwnedCount}명은 이미 해당 아이템을 보유중이어서 건너뛰었습니다.`);
    }

    if (successCount === 0) {
      if (alreadyOwnedCount > 0) {
        toast.warning('선택된 모든 학생이 이미 해당 아이템을 보유하고 있습니다.');
      } else {
        toast.error('아이템 지급에 실패했습니다.');
      }
    }

    // 강제로 UI 업데이트를 위한 작은 지연
    setTimeout(() => {
      console.log('🔄 지급 완료 후 UI 업데이트');
      // 페이지 전체에 이벤트 발송하여 다른 컴포넌트들도 업데이트되도록
      window.dispatchEvent(new CustomEvent('itemGiftCompleted', {
        detail: { itemId: item.id, successCount, studentIds: successStudentNames }
      }));
    }, 100);
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <Card className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Gift className="w-6 h-6" />
                아이템 지급 시스템 🎁
              </h2>
              <p className="text-emerald-100">
                학생들에게 무료로 아바타 아이템을 선물해주세요!
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">🎪</div>
              <div className="text-sm text-emerald-100">
                총 {filteredItems.length}개 아이템
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 학생 선택 및 모드 설정 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              지급 대상 선택
            </CardTitle>
            <div className="flex items-center gap-2">
              <Label htmlFor="multi-select" className="text-sm">다중 선택 모드</Label>
              <input
                id="multi-select"
                type="checkbox"
                checked={isMultiSelectMode}
                onChange={(e) => {
                  setIsMultiSelectMode(e.target.checked);
                  setSelectedStudent('');
                  setSelectedStudents([]);
                }}
                className="w-4 h-4 text-emerald-600 bg-gray-100 border-gray-300 rounded focus:ring-emerald-500"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isMultiSelectMode ? (
            // 단일 선택 모드
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">학생 선택</Label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger>
                  <SelectValue placeholder="지급받을 학생을 선택하세요" />
                </SelectTrigger>
                <SelectContent>
                  {students.map(student => (
                    <SelectItem key={student.id} value={student.id}>
                      <div className="flex items-center gap-2">
                        <span>{student.name}</span>
                        <span className="text-xs text-gray-500">
                          Lv.{student.level} | 보유 아이템: {student.personalData.ownedCharacterItems.length}개
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {/* 미리보기 */}
              {selectedStudent && (
                <div className="mt-4 bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-purple-800 mb-1">
                        {students.find(s => s.id === selectedStudent)?.name}님의 아바타
                      </h4>
                      <p className="text-sm text-purple-600">
                        현재 아바타 미리보기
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
            </div>
          ) : (
            // 다중 선택 모드
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-700">
                  학생들 선택 ({selectedStudents.length}/{students.length}명 선택됨)
                </Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleAllStudents}
                  className="text-xs"
                >
                  {selectedStudents.length === students.length ? '전체 해제' : '전체 선택'}
                </Button>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-60 overflow-y-auto p-2 border rounded-lg">
                {students.map(student => {
                  const isSelected = selectedStudents.includes(student.id);
                  return (
                    <div
                      key={student.id}
                      onClick={() => toggleStudentSelection(student.id)}
                      className={`p-2 rounded-lg border cursor-pointer transition-all ${
                        isSelected 
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-800' 
                          : 'bg-white border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                          isSelected ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'
                        }`}>
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">{student.name}</div>
                          <div className="text-xs text-gray-500">Lv.{student.level}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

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
          return (
            <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-all border-2 border-gray-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    {getTypeName(item.type)}
                  </Badge>
                  <div className="flex gap-1">
                    {(item as any).isLimited && (
                      <Badge className="text-xs bg-amber-100 text-amber-800 border-amber-300">
                        <Star className="w-3 h-3 mr-1" />
                        한정판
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
                <div className="text-center">
                  <h3 className="font-semibold text-gray-900 mb-1">{item.name}</h3>
                  {item.description && (
                    <p className="text-xs text-gray-600 mb-2">{item.description}</p>
                  )}
                  <div className="text-sm text-gray-700 mb-3">
                    원가: {item.price}{item.currency === 'meso' ? '🪙' : '💎'}
                  </div>
                </div>

                {/* 지급 버튼 */}
                <Button
                  onClick={() => handleGiftItem(item)}
                  disabled={
                    (!isMultiSelectMode && !selectedStudent) || 
                    (isMultiSelectMode && selectedStudents.length === 0) ||
                    giftingItemId === item.id
                  }
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white transition-all hover:scale-105 disabled:opacity-50"
                >
                  {giftingItemId === item.id ? (
                    <>
                      <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      지급 중...
                    </>
                  ) : (
                    <>
                      <Gift className="w-4 h-4 mr-2" />
                      {isMultiSelectMode 
                        ? `${selectedStudents.length}명에게 즉시 지급` 
                        : '즉시 지급하기'
                      }
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 즉시 지급 안내 */}
      {(selectedStudent || selectedStudents.length > 0) && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-blue-800 mb-1">
                  {isMultiSelectMode 
                    ? `${selectedStudents.length}명이 선택됨` 
                    : `${students.find(s => s.id === selectedStudent)?.name || '학생'}이 선택됨`
                  }
                </h4>
                <p className="text-sm text-blue-600">
                  아이템 카드의 "즉시 지급하기" 버튼을 클릭하면 바로 지급됩니다!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}