import { useState, useEffect } from 'react';
import { useClass } from './ClassContext';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { 
  ShoppingCart,
  Star,
  Coins,
  Gift,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  Package,
  Settings,
  AlertTriangle,
  Archive,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface CouponItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'food' | 'activity' | 'privilege' | 'supply';
  icon: string;
  available: boolean;
  stock: number;
  maxStock: number;
  isActive: boolean;
  created: string;
  lastUpdated: string;
}

export function ClassCouponShop() {
  const { addNotification } = useClass();
  
  // 초기 쿠폰 데이터
  const initialCoupons: CouponItem[] = [
    {
      id: 'coupon_01',
      name: '급식 우선권',
      description: '급식을 먼저 받을 수 있는 특권',
      price: 50,
      category: 'privilege',
      icon: '🍽️',
      available: true,
      stock: 10,
      maxStock: 15,
      isActive: true,
      created: '2024-01-15',
      lastUpdated: '2024-01-15'
    },
    {
      id: 'coupon_02', 
      name: '간식 쿠폰',
      description: '맛있는 간식을 받을 수 있는 쿠폰',
      price: 30,
      category: 'food',
      icon: '🍪',
      available: true,
      stock: 20,
      maxStock: 25,
      isActive: true,
      created: '2024-01-15',
      lastUpdated: '2024-01-15'
    },
    {
      id: 'coupon_03',
      name: '숙제 1일 면제권',
      description: '하루 동안 숙제를 안 해도 되는 특권',
      price: 100,
      category: 'privilege',
      icon: '📝',
      available: true,
      stock: 5,
      maxStock: 10,
      isActive: true,
      created: '2024-01-15',
      lastUpdated: '2024-01-15'
    },
    {
      id: 'coupon_04',
      name: '자리 선택권',
      description: '일주일간 원하는 자리에 앉을 수 있는 권리',
      price: 80,
      category: 'privilege',
      icon: '🪑',
      available: true,
      stock: 8,
      maxStock: 12,
      isActive: true,
      created: '2024-01-15',
      lastUpdated: '2024-01-15'
    },
    {
      id: 'coupon_05',
      name: '체험활동 참가권',
      description: '특별한 체험활동에 참가할 수 있는 기회',
      price: 150,
      category: 'activity',
      icon: '🎨',
      available: true,
      stock: 15,
      maxStock: 20,
      isActive: true,
      created: '2024-01-15',
      lastUpdated: '2024-01-15'
    },
    {
      id: 'coupon_06',
      name: '문구용품 세트',
      description: '예쁜 문구용품을 받을 수 있는 쿠폰',
      price: 70,
      category: 'supply',
      icon: '✏️',
      available: true,
      stock: 12,
      maxStock: 18,
      isActive: true,
      created: '2024-01-15',
      lastUpdated: '2024-01-15'
    }
  ];

  const [coupons, setCoupons] = useState<CouponItem[]>(() => {
    // 로컬 스토리지에서 쿠폰 데이터 불러오기
    const savedCoupons = localStorage.getItem('classCoupons');
    if (savedCoupons) {
      try {
        return JSON.parse(savedCoupons);
      } catch (error) {
        console.error('쿠폰 데이터 파싱 오류:', error);
        return initialCoupons;
      }
    }
    return initialCoupons;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CouponItem['category']>('all');
  const [showManagementMode, setShowManagementMode] = useState(false);
  
  // 쿠폰 추가/편집 다이얼로그 상태
  const [showCouponDialog, setShowCouponDialog] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<CouponItem | null>(null);
  const [couponForm, setCouponForm] = useState({
    name: '',
    description: '',
    price: 50,
    category: 'privilege' as CouponItem['category'],
    icon: '🎁',
    stock: 10,
    maxStock: 15,
    isActive: true
  });

  // 재고 관리 다이얼로그 상태
  const [showStockDialog, setShowStockDialog] = useState(false);
  const [stockManagingCoupon, setStockManagingCoupon] = useState<CouponItem | null>(null);
  const [stockForm, setStockForm] = useState({
    currentStock: 0,
    maxStock: 0,
    addStock: 0
  });

  // 쿠폰 데이터 변경 시 로컬 스토리지에 저장
  useEffect(() => {
    localStorage.setItem('classCoupons', JSON.stringify(coupons));
    console.log('💾 쿠폰 데이터 저장됨:', coupons.length, '개');
  }, [coupons]);

  // 필터링된 쿠폰
  const filteredCoupons = coupons.filter(coupon => {
    const matchesSearch = coupon.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         coupon.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || coupon.category === selectedCategory;
    
    if (showManagementMode) {
      return matchesSearch && matchesCategory; // 관리 모드에서는 모든 쿠폰 표시
    } else {
      return matchesSearch && matchesCategory && coupon.available && coupon.isActive; // 구매 모드에서는 활성화된 쿠폰만
    }
  });

  // 카테고리별 이름
  const getCategoryName = (category: string) => {
    switch (category) {
      case 'food': return '음식';
      case 'activity': return '활동';
      case 'privilege': return '특권';
      case 'supply': return '용품';
      default: return '전체';
    }
  };

  // 카테고리별 색상
  const getCategoryColor = (category: CouponItem['category']) => {
    switch (category) {
      case 'food': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'activity': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'privilege': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'supply': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  // 쿠폰 폼 리셋
  const resetCouponForm = () => {
    setCouponForm({
      name: '',
      description: '',
      price: 50,
      category: 'privilege',
      icon: '🎁',
      stock: 10,
      maxStock: 15,
      isActive: true
    });
    setEditingCoupon(null);
  };

  // 새 쿠폰 추가
  const handleAddCoupon = () => {
    if (!couponForm.name.trim() || !couponForm.description.trim()) {
      toast.error('쿠폰 이름과 설명을 입력해주세요!');
      addNotification({
        type: "error",
        title: "입력 오류",
        message: "쿠폰 이름과 설명을 입력해주세요."
      });
      return;
    }

    const newCoupon: CouponItem = {
      id: `coupon_${Date.now()}`,
      name: couponForm.name,
      description: couponForm.description,
      price: couponForm.price,
      category: couponForm.category,
      icon: couponForm.icon,
      available: true,
      stock: couponForm.stock,
      maxStock: couponForm.maxStock,
      isActive: couponForm.isActive,
      created: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    setCoupons(prev => {
      const updated = [...prev, newCoupon];
      console.log('🎫 새 쿠폰 추가됨:', newCoupon.name, '총 쿠폰 개수:', updated.length);
      return updated;
    });
    
    setShowCouponDialog(false);
    resetCouponForm();
    toast.success('새 쿠폰이 추가되었습니다! 🎉');
    addNotification({
      type: "success",
      title: "쿠폰 추가 완료",
      message: `"${newCoupon.name}" 쿠폰이 성공적으로 추가되었습니다!`
    });
  };

  // 쿠폰 수정
  const handleEditCoupon = () => {
    if (!editingCoupon || !couponForm.name.trim() || !couponForm.description.trim()) {
      toast.error('쿠폰 이름과 설명을 입력해주세요!');
      return;
    }

    setCoupons(prev => prev.map(coupon => 
      coupon.id === editingCoupon.id 
        ? {
            ...coupon,
            name: couponForm.name,
            description: couponForm.description,
            price: couponForm.price,
            category: couponForm.category,
            icon: couponForm.icon,
            maxStock: couponForm.maxStock,
            isActive: couponForm.isActive,
            lastUpdated: new Date().toISOString().split('T')[0]
          }
        : coupon
    ));

    setShowCouponDialog(false);
    resetCouponForm();
    toast.success('쿠폰이 수정되었습니다! ✨');
  };

  // 쿠폰 삭제
  const handleDeleteCoupon = (couponId: string) => {
    const coupon = coupons.find(c => c.id === couponId);
    if (!coupon) return;

    if (!confirm(`"${coupon.name}" 쿠폰을 삭제하시겠습니까?`)) {
      return;
    }

    setCoupons(prev => prev.filter(c => c.id !== couponId));
    toast.success('쿠폰이 삭제되었습니다.');
  };

  // 쿠폰 활성/비활성 토글
  const toggleCouponActive = (couponId: string) => {
    setCoupons(prev => prev.map(coupon => 
      coupon.id === couponId 
        ? { ...coupon, isActive: !coupon.isActive, lastUpdated: new Date().toISOString().split('T')[0] }
        : coupon
    ));
    
    const coupon = coupons.find(c => c.id === couponId);
    toast.success(`"${coupon?.name}" 쿠폰이 ${coupon?.isActive ? '비활성화' : '활성화'}되었습니다.`);
  };

  // 쿠폰 편집 시작
  const startEditCoupon = (coupon: CouponItem) => {
    setEditingCoupon(coupon);
    setCouponForm({
      name: coupon.name,
      description: coupon.description,
      price: coupon.price,
      category: coupon.category,
      icon: coupon.icon,
      stock: coupon.stock,
      maxStock: coupon.maxStock,
      isActive: coupon.isActive
    });
    setShowCouponDialog(true);
  };

  // 재고 관리 시작
  const startStockManagement = (coupon: CouponItem) => {
    setStockManagingCoupon(coupon);
    setStockForm({
      currentStock: coupon.stock,
      maxStock: coupon.maxStock,
      addStock: 0
    });
    setShowStockDialog(true);
  };

  // 재고 업데이트
  const handleUpdateStock = () => {
    if (!stockManagingCoupon) return;

    const newStock = stockForm.currentStock + stockForm.addStock;
    if (newStock < 0) {
      toast.error('재고는 0개 미만이 될 수 없습니다.');
      return;
    }

    setCoupons(prev => prev.map(coupon => 
      coupon.id === stockManagingCoupon.id 
        ? {
            ...coupon,
            stock: newStock,
            maxStock: stockForm.maxStock,
            lastUpdated: new Date().toISOString().split('T')[0]
          }
        : coupon
    ));

    setShowStockDialog(false);
    setStockManagingCoupon(null);
    toast.success('재고가 업데이트되었습니다! 📦');
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <Card className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <ShoppingCart className="w-6 h-6" />
                학급 쿠폰 상점 🏪
              </h2>
              <p className="text-amber-100">
                {showManagementMode ? '쿠폰을 관리하고 재고를 조절하세요!' : '메소를 사용해서 특별한 쿠폰과 권리를 구매해보세요!'}
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">🎫</div>
              <div className="text-sm text-amber-100">
                총 {coupons.length}개 상품
                {showManagementMode && (
                  <div className="text-xs mt-1">
                    활성: {coupons.filter(c => c.isActive).length}개 | 
                    비활성: {coupons.filter(c => !c.isActive).length}개
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 관리 모드 토글 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-amber-600" />
              <div>
                <label className="font-medium text-amber-800">교사 관리 모드</label>
                <p className="text-sm text-gray-600">쿠폰 추가, 수정, 삭제 및 재고 관리</p>
              </div>
            </div>
            <Switch
              checked={showManagementMode}
              onCheckedChange={setShowManagementMode}
            />
          </div>
        </CardContent>
      </Card>

      {/* 관리 모드 툴바 */}
      {showManagementMode && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex gap-2 flex-wrap">
              <Dialog open={showCouponDialog} onOpenChange={(open) => {
                setShowCouponDialog(open);
                if (!open) resetCouponForm();
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-amber-500 hover:bg-amber-600 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    새 쿠폰 추가
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {editingCoupon ? '쿠폰 편집' : '새 쿠폰 추가'}
                    </DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    <div>
                      <Label>쿠폰 이름</Label>
                      <Input
                        value={couponForm.name}
                        onChange={(e) => setCouponForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="예: 특별 간식 쿠폰"
                      />
                    </div>
                    
                    <div>
                      <Label>설명</Label>
                      <Textarea
                        value={couponForm.description}
                        onChange={(e) => setCouponForm(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="쿠폰에 대한 자세한 설명을 입력하세요..."
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>가격 (메소)</Label>
                        <Input
                          type="number"
                          value={couponForm.price}
                          onChange={(e) => setCouponForm(prev => ({ ...prev, price: parseInt(e.target.value) || 0 }))}
                          min="0"
                        />
                      </div>
                      <div>
                        <Label>아이콘</Label>
                        <Input
                          value={couponForm.icon}
                          onChange={(e) => setCouponForm(prev => ({ ...prev, icon: e.target.value }))}
                          placeholder="🎁"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label>카테고리</Label>
                      <Select 
                        value={couponForm.category} 
                        onValueChange={(value: CouponItem['category']) => setCouponForm(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="food">🍪 음식</SelectItem>
                          <SelectItem value="activity">🎨 활동</SelectItem>
                          <SelectItem value="privilege">👑 특권</SelectItem>
                          <SelectItem value="supply">✏️ 용품</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>초기 재고</Label>
                        <Input
                          type="number"
                          value={couponForm.stock}
                          onChange={(e) => setCouponForm(prev => ({ ...prev, stock: parseInt(e.target.value) || 0 }))}
                          min="0"
                        />
                      </div>
                      <div>
                        <Label>최대 재고</Label>
                        <Input
                          type="number"
                          value={couponForm.maxStock}
                          onChange={(e) => setCouponForm(prev => ({ ...prev, maxStock: parseInt(e.target.value) || 0 }))}
                          min="0"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="active"
                        checked={couponForm.isActive}
                        onCheckedChange={(checked) => setCouponForm(prev => ({ ...prev, isActive: checked }))}
                      />
                      <Label htmlFor="active">쿠폰 활성화</Label>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button onClick={editingCoupon ? handleEditCoupon : handleAddCoupon} className="flex-1">
                        {editingCoupon ? '수정하기' : '추가하기'}
                      </Button>
                      <Button variant="outline" onClick={() => setShowCouponDialog(false)}>
                        취소
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button variant="outline" onClick={() => toast.info('편집하려는 쿠폰을 선택하세요')}>
                <Edit className="w-4 h-4 mr-2" />
                쿠폰 편집 모드
              </Button>
              
              <Button variant="outline" onClick={() => toast.info('재고를 관리하려는 쿠폰을 선택하세요')}>
                <Package className="w-4 h-4 mr-2" />
                재고 관리 모드
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 검색 및 필터 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="쿠폰 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('all')}
                size="sm"
              >
                전체
              </Button>
              <Button
                variant={selectedCategory === 'food' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('food')}
                size="sm"
              >
                🍪 음식
              </Button>
              <Button
                variant={selectedCategory === 'activity' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('activity')}
                size="sm"
              >
                🎨 활동
              </Button>
              <Button
                variant={selectedCategory === 'privilege' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('privilege')}
                size="sm"
              >
                👑 특권
              </Button>
              <Button
                variant={selectedCategory === 'supply' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('supply')}
                size="sm"
              >
                ✏️ 용품
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 쿠폰 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCoupons.map(coupon => (
          <Card key={coupon.id} className={`overflow-hidden hover:shadow-lg transition-shadow ${!coupon.isActive ? 'opacity-60' : ''}`}>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="text-4xl">{coupon.icon}</div>
                <div className="flex gap-1">
                  <Badge className={getCategoryColor(coupon.category)}>
                    {getCategoryName(coupon.category)}
                  </Badge>
                  {!coupon.isActive && (
                    <Badge variant="outline" className="text-gray-500">
                      비활성
                    </Badge>
                  )}
                  {coupon.stock === 0 && (
                    <Badge variant="destructive">
                      품절
                    </Badge>
                  )}
                  {coupon.stock <= 3 && coupon.stock > 0 && (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      부족
                    </Badge>
                  )}
                </div>
              </div>
              
              {/* 관리 모드에서만 표시되는 관리 버튼들 */}
              {showManagementMode && (
                <div className="flex gap-1 mt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => startEditCoupon(coupon)}
                    className="flex-1 text-xs"
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    편집
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => startStockManagement(coupon)}
                    className="text-xs"
                  >
                    <Package className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleCouponActive(coupon.id)}
                    className="text-xs"
                  >
                    {coupon.isActive ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteCoupon(coupon.id)}
                    className="text-xs"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-lg text-amber-900">{coupon.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{coupon.description}</p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Coins className="w-4 h-4 text-amber-600" />
                    <span className="font-semibold text-amber-800">{coupon.price} 메소</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    재고: {coupon.stock}/{coupon.maxStock}개
                  </div>
                </div>

                {showManagementMode && (
                  <div className="text-xs text-gray-500 space-y-1">
                    <div>생성일: {coupon.created}</div>
                    <div>수정일: {coupon.lastUpdated}</div>
                  </div>
                )}

                {!showManagementMode && (
                  <Button 
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white"
                    disabled={coupon.stock === 0 || !coupon.isActive}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {!coupon.isActive ? '판매중지' : coupon.stock === 0 ? '품절' : '구매하기'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCoupons.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-6xl mb-4">🏪</div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              {showManagementMode ? '관리할 쿠폰이 없습니다' : '검색 결과가 없습니다'}
            </h3>
            <p className="text-gray-500">
              {showManagementMode ? '새 쿠폰을 추가해보세요!' : '다른 검색어나 카테고리를 선택해보세요!'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* 재고 관리 다이얼로그 */}
      <Dialog open={showStockDialog} onOpenChange={(open) => {
        setShowStockDialog(open);
        if (!open) setStockManagingCoupon(null);
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              재고 관리 - {stockManagingCoupon?.name}
            </DialogTitle>
          </DialogHeader>
          
          {stockManagingCoupon && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-center mb-3">
                  <div className="text-3xl">{stockManagingCoupon.icon}</div>
                  <h3 className="font-medium">{stockManagingCoupon.name}</h3>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">현재 재고:</span>
                    <div className="font-semibold text-amber-800">{stockForm.currentStock}개</div>
                  </div>
                  <div>
                    <span className="text-gray-600">최대 재고:</span>
                    <div className="font-semibold text-blue-800">{stockForm.maxStock}개</div>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>재고 조정</Label>
                  <Input
                    type="number"
                    value={stockForm.addStock}
                    onChange={(e) => setStockForm(prev => ({ ...prev, addStock: parseInt(e.target.value) || 0 }))}
                    placeholder="±0"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    양수: 재고 추가, 음수: 재고 차감
                  </p>
                </div>
                <div>
                  <Label>최대 재고 변경</Label>
                  <Input
                    type="number"
                    value={stockForm.maxStock}
                    onChange={(e) => setStockForm(prev => ({ ...prev, maxStock: parseInt(e.target.value) || 0 }))}
                    min="0"
                  />
                </div>
              </div>
              
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="text-sm">
                  <span className="text-gray-600">변경 후 재고:</span>
                  <span className="ml-2 font-semibold text-blue-800">
                    {stockForm.currentStock + stockForm.addStock}개
                  </span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={handleUpdateStock} className="flex-1">
                  재고 업데이트
                </Button>
                <Button variant="outline" onClick={() => setShowStockDialog(false)}>
                  취소
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}