import { useState, useEffect, useRef } from 'react';
import baseCharacterImage from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';
import { useResponsiveCanvas } from './avatarComposer/useResponsiveCanvas';
import { exportSettings } from './avatarComposer/constants';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Switch } from './ui/switch';
import { Slider } from './ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner@2.0.3';
import { 
  Upload, 
  Download, 
  Palette, 
  Store,
  Image as ImageIcon, 
  Trash2, 
  Eye,
  EyeOff,
  Save,
  User,
  Crown,
  Shirt,
  Settings,
  Camera,
  Home,
  Plus,
  Edit,
  Package,
  ShoppingCart,
  Sparkles,
  Heart,
  Calendar,
  Leaf,
  Sun,
  Snowflake,
  Star,
  Filter,
  Tag,
  TrendingUp,
  Gift,
  Zap,
  Percent
} from 'lucide-react';
import { useClass, Season } from './ClassContext';
import { TeacherPreviewLayersPanel } from './avatarComposer/TeacherPreviewLayersPanel';

interface ShopItem {
  id: string;
  name: string;
  category: 'hair' | 'face' | 'clothes' | 'shoes' | 'accessories' | 'pet';
  price: number;
  imageUrl: string;
  description: string;
  seasonId?: string | null;
}

interface UploadedItem {
  id: string;
  name: string;
  category: 'hair' | 'face' | 'clothes' | 'shoes' | 'accessories' | 'pet';
  price: number;
  file: File;
  imageUrl: string;
  description: string;
  isPreviewMode: boolean;
  seasonId?: string | null;
  scale?: number;
  opacity?: number;
  x?: number;
  y?: number;
  rotation?: number;
}

export function TeacherAvatarComposer() {
  const [uploadedItems, setUploadedItems] = useState<UploadedItem[]>([]);
  const [previewLayers, setPreviewLayers] = useState<UploadedItem[]>([]);
  const [composedImage, setComposedImage] = useState<string | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [baseCharacter, setBaseCharacter] = useState<string | null>(null);
  const [selectedPreviewLayer, setSelectedPreviewLayer] = useState<string | null>(null);
  
  // 반응형 캔버스 크기
  const canvasSize = useResponsiveCanvas();

  // 아이템 업로드 상태
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState<'hair' | 'face' | 'clothes' | 'shoes' | 'accessories' | 'pet'>('hair');
  const [itemPrice, setItemPrice] = useState(100);
  const [itemDescription, setItemDescription] = useState('');
  const [selectedSeasonId, setSelectedSeasonId] = useState<string | null>(null);

  // 기존 상점 아이템 관리
  const [showShopManageDialog, setShowShopManageDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<ShopItem | null>(null);

  // 시즌 관리 상태
  const [showSeasonDialog, setShowSeasonDialog] = useState(false);
  const [showSeasonManageDialog, setShowSeasonManageDialog] = useState(false);
  const [seasonName, setSeasonName] = useState('');
  const [seasonDescription, setSeasonDescription] = useState('');
  const [seasonType, setSeasonType] = useState<'spring' | 'summer' | 'autumn' | 'winter' | 'special'>('special');
  const [seasonStartDate, setSeasonStartDate] = useState('');
  const [seasonEndDate, setSeasonEndDate] = useState('');
  const [seasonDiscountRate, setSeasonDiscountRate] = useState([0]);
  const [seasonThemeColor, setSeasonThemeColor] = useState('#e8b4cb');
  const [seasonEmoji, setSeasonEmoji] = useState('✨');
  const [seasonTags, setSeasonTags] = useState('');
  const [seasonEventName, setSeasonEventName] = useState('');
  const [seasonSpecialOffer, setSeasonSpecialOffer] = useState('');
  const [selectedSeasonFilter, setSelectedSeasonFilter] = useState<string>('all');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { 
    addAvatarShopItem, 
    avatarShopItems, 
    updateAvatarShopItem, 
    removeAvatarShopItem,
    seasons,
    currentSeason,
    addSeason,
    updateSeason,
    activateSeason,
    deactivateSeason,
    deleteSeason,
    addItemToSeason,
    removeItemFromSeason
  } = useClass();

  // 카테고리 설정
  const categoryConfig = {
    hair: { color: 'bg-purple-100 text-purple-800', icon: Crown, label: '헤어' },
    face: { color: 'bg-green-100 text-green-800', icon: User, label: '얼굴' },
    clothes: { color: 'bg-pink-100 text-pink-800', icon: Shirt, label: '의상' },
    shoes: { color: 'bg-blue-100 text-blue-800', icon: Settings, label: '신발' },
    accessories: { color: 'bg-yellow-100 text-yellow-800', icon: Sparkles, label: '악세서리' },
    pet: { color: 'bg-red-100 text-red-800', icon: Heart, label: '펫' }
  };

  // 시즌 타입 설정
  const seasonTypeConfig = {
    spring: { color: 'bg-green-100 text-green-800', icon: Leaf, label: '봄' },
    summer: { color: 'bg-yellow-100 text-yellow-800', icon: Sun, label: '여름' },
    autumn: { color: 'bg-orange-100 text-orange-800', icon: Star, label: '가을' },
    winter: { color: 'bg-blue-100 text-blue-800', icon: Snowflake, label: '겨울' },
    special: { color: 'bg-purple-100 text-purple-800', icon: Sparkles, label: '특별' }
  };

  // 기본 캐릭터 이미지 로드
  useEffect(() => {
    setBaseCharacter(baseCharacterImage);
  }, []);

  // 현재 시즌 변경 시 선택된 시즌 업데이트
  useEffect(() => {
    if (currentSeason && !selectedSeasonId) {
      setSelectedSeasonId(currentSeason.id);
    }
  }, [currentSeason, selectedSeasonId]);

  // 파일 선택 처리
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setShowUploadDialog(true);
    } else {
      toast.error('이미지 파일만 업로드 가능합니다.');
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 드래그앤드롭 처리
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setShowUploadDialog(true);
    } else {
      toast.error('이미지 파일만 업로드 가능합니다.');
    }
  };

  // 아이템 업로드 확인
  const handleItemUpload = async () => {
    if (!selectedFile || !itemName.trim()) {
      toast.error('파일과 아이템 이름을 모두 입력해주세요.');
      return;
    }

    try {
      const imageUrl = URL.createObjectURL(selectedFile);
      
      const newItem: UploadedItem = {
        id: Date.now().toString(),
        name: itemName,
        category: itemCategory,
        price: itemPrice,
        file: selectedFile,
        imageUrl,
        description: itemDescription,
        isPreviewMode: false,
        seasonId: selectedSeasonId,
        scale: 1.0,
        opacity: 100,
        x: 0,
        y: 0,
        rotation: 0
      };

      setUploadedItems(prev => [...prev, newItem]);
      
      // 폼 초기화
      setSelectedFile(null);
      setItemName('');
      setItemPrice(100);
      setItemDescription('');
      setSelectedSeasonId(currentSeason?.id || null);
      setShowUploadDialog(false);
      
      toast.success(`"${newItem.name}" 아이템이 업로드되었습니다! 미리보기로 확인하세요.`);
      
    } catch (error) {
      console.error('아이템 업로드 오류:', error);
      toast.error('아이템 업로드 중 오류가 발생했습니다.');
    }
  };

  // 미리보기에 아이템 추가
  const addToPreview = (item: UploadedItem) => {
    // 같은 카테고리의 아이템 제거
    setPreviewLayers(prev => prev.filter(layer => layer.category !== item.category));
    
    const previewItem = { 
      ...item, 
      isPreviewMode: true,
      scale: item.scale || 1.0,
      opacity: item.opacity || 100,
      x: item.x || 0,
      y: item.y || 0,
      rotation: item.rotation || 0
    };
    setPreviewLayers(prev => [...prev, previewItem]);
    
    // 추가된 아이템을 자동으로 선택
    setSelectedPreviewLayer(previewItem.id);
    
    toast.success(`${item.name}을(를) 미리보기에 적용했습니다! 크기 조절이 가능합니다.`);
  };

  // 미리보기에서 아이템 제거
  const removeFromPreview = (itemId: string) => {
    setPreviewLayers(prev => prev.filter(layer => layer.id !== itemId));
    toast.success('미리보기에서 아이템이 제거되었습니다.');
  };

  // 아바타 조합
  const composeAvatar = async () => {
    setIsComposing(true);
    
    try {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 반응형 캔버스 크기 적용
      canvas.width = canvasSize.width;
      canvas.height = canvasSize.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 기본 캐릭터 그리기
      if (baseCharacter) {
        try {
          const baseImg = new Image();
          baseImg.crossOrigin = "anonymous";
          await new Promise((resolve, reject) => {
            baseImg.onload = resolve;
            baseImg.onerror = reject;
            baseImg.src = baseCharacter;
          });
          
          // 캔버스 크기에 맞게 이미지 크기 조정 (80% 크기로)
          const scale = Math.min(canvas.width * 0.8 / baseImg.naturalWidth, canvas.height * 0.8 / baseImg.naturalHeight);
          const scaledWidth = baseImg.naturalWidth * scale;
          const scaledHeight = baseImg.naturalHeight * scale;
          const x = (canvas.width - scaledWidth) / 2;
          const y = (canvas.height - scaledHeight) / 2;
          
          ctx.drawImage(baseImg, x, y, scaledWidth, scaledHeight);
        } catch (error) {
          console.error('기본 캐릭터 그리기 실패:', error);
        }
      }
      
      // 미리보기 레이어들 그리기
      for (const layer of previewLayers) {
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = layer.imageUrl;
          });
          
          ctx.save();
          ctx.globalAlpha = (layer.opacity || 100) / 100;
          
          const centerX = canvas.width / 2 + (layer.x || 0);
          const centerY = canvas.height / 2 + (layer.y || 0);
          
          ctx.translate(centerX, centerY);
          ctx.rotate(((layer.rotation || 0) * Math.PI) / 180);
          
          // 캔버스 크기에 맞게 이미지 크기 조정 (70% 크기로 기본, 사용자 스케일 적용)
          const baseScale = Math.min(canvas.width * 0.7 / img.naturalWidth, canvas.height * 0.7 / img.naturalHeight);
          const itemScale = layer.scale || 1.0;
          const finalScale = baseScale * itemScale;
          
          const scaledWidth = img.naturalWidth * finalScale;
          const scaledHeight = img.naturalHeight * finalScale;
          
          ctx.drawImage(img, -scaledWidth / 2, -scaledHeight / 2, scaledWidth, scaledHeight);
          ctx.restore();
        } catch (error) {
          console.error(`아이템 "${layer.name}" 그리기 실패:`, error);
        }
      }
      
      const dataUrl = canvas.toDataURL('image/png', 0.9);
      setComposedImage(dataUrl);
      
      toast.success('아바타 조합이 완료되었습니다!');
      
    } catch (error) {
      console.error('아바타 조합 오류:', error);
      toast.error('아바타 조합 중 오류가 발생했습니다.');
    } finally {
      setIsComposing(false);
    }
  };

  // 상점에 아이템 등록
  const registerToShop = (item: UploadedItem) => {
    try {
      const shopItem: ShopItem = {
        id: Date.now().toString(),
        name: item.name,
        category: item.category,
        price: item.price,
        imageUrl: item.imageUrl,
        description: item.description,
        seasonId: item.seasonId
      };

      addAvatarShopItem(shopItem);
      
      // 시즌에 아이템 추가
      if (item.seasonId) {
        addItemToSeason(item.seasonId, shopItem.id);
      }
      
      // 업로드된 아이템에서 제거
      setUploadedItems(prev => prev.filter(uploaded => uploaded.id !== item.id));
      
      // 미리보기에서도 제거
      setPreviewLayers(prev => prev.filter(layer => layer.id !== item.id));
      
      const seasonName = seasons.find(s => s.id === item.seasonId)?.name || '기본';
      toast.success(`"${item.name}"이 ${seasonName} 시즌에 등록되었습니다! 🎉`);
      
    } catch (error) {
      console.error('상점 등록 오류:', error);
      toast.error('상점 등록 중 오류가 발생했습니다.');
    }
  };

  // 시즌 생성
  const handleCreateSeason = () => {
    if (!seasonName.trim()) {
      toast.error('시즌 이름을 입력해주세요.');
      return;
    }

    if (!seasonStartDate || !seasonEndDate) {
      toast.error('시즌 시작일과 종료일을 입력해주세요.');
      return;
    }

    const seasonData: Omit<Season, "id" | "createdDate"> = {
      name: seasonName,
      description: seasonDescription || `${seasonName} 시즌 아이템 컬렉션`,
      type: seasonType,
      startDate: new Date(seasonStartDate),
      endDate: new Date(seasonEndDate),
      isActive: false,
      isDefault: false,
      discountRate: seasonDiscountRate[0],
      themeColor: seasonThemeColor,
      emoji: seasonEmoji,
      itemIds: [],
      tags: seasonTags.split(',').map(tag => tag.trim()).filter(Boolean),
      eventInfo: {
        eventName: seasonEventName || seasonName,
        specialOffer: seasonSpecialOffer || '특별 할인가로 만나보세요!'
      }
    };

    addSeason(seasonData);
    
    // 폼 초기화
    setSeasonName('');
    setSeasonDescription('');
    setSeasonType('special');
    setSeasonStartDate('');
    setSeasonEndDate('');
    setSeasonDiscountRate([0]);
    setSeasonThemeColor('#e8b4cb');
    setSeasonEmoji('✨');
    setSeasonTags('');
    setSeasonEventName('');
    setSeasonSpecialOffer('');
    setShowSeasonDialog(false);
  };

  // 시즌 필터링된 아이템 가져오기
  const getFilteredItems = () => {
    if (selectedSeasonFilter === 'all') return avatarShopItems;
    return avatarShopItems.filter(item => item.seasonId === selectedSeasonFilter);
  };

  // 시즌별 통계
  const getSeasonStats = (seasonId: string) => {
    const items = avatarShopItems.filter(item => item.seasonId === seasonId);
    const totalItems = items.length;
    const categories = items.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return { totalItems, categories };
  };

  // 업로드된 아이템 삭제
  const deleteUploadedItem = (itemId: string) => {
    const item = uploadedItems.find(item => item.id === itemId);
    if (item) {
      URL.revokeObjectURL(item.imageUrl);
      setUploadedItems(prev => prev.filter(item => item.id !== itemId));
      setPreviewLayers(prev => prev.filter(layer => layer.id !== itemId));
      toast.success('아이템이 삭제되었습니다.');
    }
  };

  // 미리보기 레이어 크기 조절
  const handlePreviewLayerScaleChange = (layerId: string, newScale: number[]) => {
    setPreviewLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, scale: newScale[0] }
        : layer
    ));
  };

  // 미리보기 레이어 투명도 조절
  const handlePreviewLayerOpacityChange = (layerId: string, newOpacity: number[]) => {
    setPreviewLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, opacity: newOpacity[0] }
        : layer
    ));
  };

  // 미리보기 레이어 위치 조절
  const handlePreviewLayerPositionChange = (layerId: string, axis: 'x' | 'y', newValue: number[]) => {
    setPreviewLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, [axis]: newValue[0] }
        : layer
    ));
  };

  // 미리보기 레이어 회전 조절
  const handlePreviewLayerRotationChange = (layerId: string, newRotation: number[]) => {
    setPreviewLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, rotation: newRotation[0] }
        : layer
    ));
  };

  // 미리보기 레이어 프리셋 크기 조절
  const handlePreviewLayerPresetScale = (layerId: string, presetScale: number) => {
    setPreviewLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, scale: presetScale }
        : layer
    ));
  };

  // 자동 조합
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      composeAvatar();
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [previewLayers, baseCharacter]);

  // 메모리 정리
  useEffect(() => {
    return () => {
      uploadedItems.forEach(item => URL.revokeObjectURL(item.imageUrl));
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Store className="w-8 h-8 text-purple-600" />
              <div>
                <h1 className="text-2xl font-bold text-purple-900">교사용 시즌별 아바타 상점 관리</h1>
                <p className="text-purple-700">시즌별 아이템 컬렉션을 관리하고 학생들에게 특별한 경험을 선사하세요! ✨</p>
                {currentSeason && (
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className="bg-green-100 text-green-800">
                      현재 활성 시즌: {currentSeason.emoji} {currentSeason.name}
                    </Badge>
                    {currentSeason.discountRate > 0 && (
                      <Badge className="bg-red-100 text-red-800">
                        <Percent className="w-3 h-3 mr-1" />
                        {currentSeason.discountRate}% 할인 중
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* 시즌 관리 */}
              <Dialog open={showSeasonManageDialog} onOpenChange={setShowSeasonManageDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    시즌 관리 ({seasons.length})
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      시즌별 아이템 컬렉션 관리
                    </DialogTitle>
                  </DialogHeader>
                  
                  <Tabs defaultValue="seasons" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="seasons">시즌 목록</TabsTrigger>
                      <TabsTrigger value="create">시즌 생성</TabsTrigger>
                      <TabsTrigger value="items">아이템 관리</TabsTrigger>
                    </TabsList>
                    
                    {/* 시즌 목록 */}
                    <TabsContent value="seasons" className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {seasons.map((season) => {
                          const typeConfig = seasonTypeConfig[season.type];
                          const Icon = typeConfig.icon;
                          const stats = getSeasonStats(season.id);
                          
                          return (
                            <Card key={season.id} className={`hover:shadow-lg transition-shadow ${season.isActive ? 'ring-2 ring-purple-500' : ''}`}>
                              <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <span className="text-lg">{season.emoji}</span>
                                    <div>
                                      <CardTitle className="text-base">{season.name}</CardTitle>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Badge className={`text-xs ${typeConfig.color}`}>
                                          <Icon className="w-3 h-3 mr-1" />
                                          {typeConfig.label}
                                        </Badge>
                                        {season.isActive && (
                                          <Badge variant="default" className="text-xs bg-green-500">
                                            활성화
                                          </Badge>
                                        )}
                                        {season.isDefault && (
                                          <Badge variant="outline" className="text-xs">
                                            기본
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-sm font-medium">{stats.totalItems}개 아이템</div>
                                    {season.discountRate > 0 && (
                                      <div className="text-xs text-red-500 flex items-center">
                                        <Percent className="w-3 h-3 mr-1" />
                                        {season.discountRate}% 할인
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </CardHeader>
                              <CardContent className="pt-0">
                                <p className="text-sm text-gray-600 mb-3">{season.description}</p>
                                <div className="text-xs text-gray-500 mb-3">
                                  {season.startDate.toLocaleDateString()} ~ {season.endDate.toLocaleDateString()}
                                </div>
                                <div className="flex gap-1">
                                  {!season.isActive ? (
                                    <Button
                                      size="sm"
                                      onClick={() => activateSeason(season.id)}
                                      className="flex-1"
                                    >
                                      <Zap className="w-3 h-3 mr-1" />
                                      활성화
                                    </Button>
                                  ) : !season.isDefault ? (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => deactivateSeason(season.id)}
                                      className="flex-1"
                                    >
                                      비활성화
                                    </Button>
                                  ) : (
                                    <Button size="sm" variant="outline" disabled className="flex-1">
                                      기본 시즌
                                    </Button>
                                  )}
                                  {!season.isDefault && (
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => {
                                        if (confirm(`"${season.name}" 시즌을 삭제하시겠습니까?`)) {
                                          deleteSeason(season.id);
                                        }
                                      }}
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </Button>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    </TabsContent>
                    
                    {/* 시즌 생성 */}
                    <TabsContent value="create" className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle>새 시즌 생성</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label>시즌 이름</Label>
                              <Input
                                value={seasonName}
                                onChange={(e) => setSeasonName(e.target.value)}
                                placeholder="예: 봄 신상 컬렉션"
                              />
                            </div>
                            <div>
                              <Label>시즌 이모지</Label>
                              <Input
                                value={seasonEmoji}
                                onChange={(e) => setSeasonEmoji(e.target.value)}
                                placeholder="🌸"
                                className="text-center"
                              />
                            </div>
                          </div>
                          
                          <div>
                            <Label>시즌 설명</Label>
                            <Textarea
                              value={seasonDescription}
                              onChange={(e) => setSeasonDescription(e.target.value)}
                              placeholder="시즌에 대한 설명을 입력하세요"
                              rows={3}
                            />
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <Label>시즌 타입</Label>
                              <Select value={seasonType} onValueChange={(value: any) => setSeasonType(value)}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {Object.entries(seasonTypeConfig).map(([key, config]) => (
                                    <SelectItem key={key} value={key}>
                                      <div className="flex items-center gap-2">
                                        <config.icon className="w-4 h-4" />
                                        {config.label}
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>시작일</Label>
                              <Input
                                type="date"
                                value={seasonStartDate}
                                onChange={(e) => setSeasonStartDate(e.target.value)}
                              />
                            </div>
                            <div>
                              <Label>종료일</Label>
                              <Input
                                type="date"
                                value={seasonEndDate}
                                onChange={(e) => setSeasonEndDate(e.target.value)}
                              />
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label>할인율: {seasonDiscountRate[0]}%</Label>
                              <Slider
                                value={seasonDiscountRate}
                                onValueChange={setSeasonDiscountRate}
                                max={50}
                                step={5}
                                className="mt-2"
                              />
                            </div>
                            <div>
                              <Label>테마 색상</Label>
                              <Input
                                type="color"
                                value={seasonThemeColor}
                                onChange={(e) => setSeasonThemeColor(e.target.value)}
                              />
                            </div>
                          </div>
                          
                          <div>
                            <Label>검색 태그 (쉼표로 구분)</Label>
                            <Input
                              value={seasonTags}
                              onChange={(e) => setSeasonTags(e.target.value)}
                              placeholder="예: 봄, 꽃, 파스텔, 신상"
                            />
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label>이벤트명</Label>
                              <Input
                                value={seasonEventName}
                                onChange={(e) => setSeasonEventName(e.target.value)}
                                placeholder="예: 봄맞이 특별 이벤트"
                              />
                            </div>
                            <div>
                              <Label>특별 ���택</Label>
                              <Input
                                value={seasonSpecialOffer}
                                onChange={(e) => setSeasonSpecialOffer(e.target.value)}
                                placeholder="예: 첫 구매 시 10% 추가 할인!"
                              />
                            </div>
                          </div>
                          
                          <Button onClick={handleCreateSeason} className="w-full">
                            <Plus className="w-4 h-4 mr-2" />
                            시즌 생성
                          </Button>
                        </CardContent>
                      </Card>
                    </TabsContent>
                    
                    {/* 아이템 관리 */}
                    <TabsContent value="items" className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Filter className="w-5 h-5" />
                            시즌별 아이템 필터
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-2 mb-4">
                            <Label>시즌 선택:</Label>
                            <Select value={selectedSeasonFilter} onValueChange={setSelectedSeasonFilter}>
                              <SelectTrigger className="w-64">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="all">전체 아이템</SelectItem>
                                {seasons.map((season) => (
                                  <SelectItem key={season.id} value={season.id}>
                                    {season.emoji} {season.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {getFilteredItems().map((item) => {
                              const categoryConfig = {
                                hair: { color: 'bg-purple-100 text-purple-800', icon: Crown, label: '헤어' },
                                face: { color: 'bg-green-100 text-green-800', icon: User, label: '얼굴' },
                                clothes: { color: 'bg-pink-100 text-pink-800', icon: Shirt, label: '의상' },
                                shoes: { color: 'bg-blue-100 text-blue-800', icon: Settings, label: '신발' },
                                accessories: { color: 'bg-yellow-100 text-yellow-800', icon: Sparkles, label: '악세서리' },
                                pet: { color: 'bg-red-100 text-red-800', icon: Heart, label: '펫' }
                              };
                              
                              const config = categoryConfig[item.category];
                              const Icon = config.icon;
                              const season = seasons.find(s => s.id === item.seasonId);
                              
                              return (
                                <Card key={item.id} className="hover:shadow-lg transition-shadow">
                                  <CardHeader className="pb-2">
                                    <div className="flex items-center justify-between">
                                      <Badge className={`text-xs ${config.color}`}>
                                        <Icon className="w-3 h-3 mr-1" />
                                        {config.label}
                                      </Badge>
                                      <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => {
                                          if (confirm(`"${item.name}" 아이템을 삭제하시겠습니까?`)) {
                                            removeAvatarShopItem(item.id);
                                            if (item.seasonId) {
                                              removeItemFromSeason(item.seasonId, item.id);
                                            }
                                          }
                                        }}
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  </CardHeader>
                                  <CardContent className="pt-0">
                                    <div className="text-center mb-3">
                                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                                        <span className="text-2xl">🎨</span>
                                      </div>
                                      <h4 className="text-sm font-semibold">{item.name}</h4>
                                      <p className="text-xs text-gray-600">{item.description}</p>
                                    </div>
                                    
                                    <div className="space-y-2">
                                      <div className="flex justify-between text-sm">
                                        <span>가격:</span>
                                        <span>🪙 {item.price.toLocaleString()}</span>
                                      </div>
                                      {season && (
                                        <div className="flex justify-between text-sm">
                                          <span>시즌:</span>
                                          <span>{season.emoji} {season.name}</span>
                                        </div>
                                      )}
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>

              <Button
                onClick={() => window.dispatchEvent(new CustomEvent('switchToTeacherMode'))}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                메인으로
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 왼쪽: 업로드된 아이템 목록 */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  아이템 업로드
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-purple-300 rounded-lg p-8 text-center hover:border-purple-400 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-12 h-12 mx-auto text-purple-400 mb-4" />
                  <p className="text-purple-600 mb-2">클릭하거나 파일을 드래그하세요</p>
                  <p className="text-sm text-gray-500">PNG, JPG, GIF 파일 지원</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </CardContent>
            </Card>

            {/* 업로드된 아이템 목록 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  업로드된 아이템 ({uploadedItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {uploadedItems.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">아이템이 없습니다</p>
                ) : (
                  uploadedItems.map((item) => {
                    const config = categoryConfig[item.category];
                    const Icon = config.icon;
                    const isInPreview = previewLayers.some(layer => layer.id === item.id);
                    
                    return (
                      <div
                        key={item.id}
                        className={`p-3 border rounded-lg ${isInPreview ? 'border-purple-400 bg-purple-50' : 'border-gray-200'}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                            <Icon className="w-5 h-5 text-gray-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium truncate">{item.name}</h4>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Badge className={`text-xs ${config.color}`}>
                                {config.label}
                              </Badge>
                              <span>🪙{item.price}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-2 mt-3">
                          <Button
                            size="sm"
                            variant={isInPreview ? "default" : "outline"}
                            onClick={() => isInPreview ? removeFromPreview(item.id) : addToPreview(item)}
                            className="flex-1"
                          >
                            {isInPreview ? (
                              <>
                                <EyeOff className="w-3 h-3 mr-1" />
                                제거
                              </>
                            ) : (
                              <>
                                <Eye className="w-3 h-3 mr-1" />
                                미리보기
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => registerToShop(item)}
                            className="flex-1 bg-indigo-500 hover:bg-indigo-600"
                          >
                            <ShoppingCart className="w-3 h-3 mr-1" />
                            상점등록
                          </Button>
                        </div>
                        
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteUploadedItem(item.id)}
                          className="w-full mt-2"
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          삭제
                        </Button>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>

          {/* 중앙: 아바타 미리보기 */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-5 h-5" />
                  아바타 미리보기
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-square bg-white rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center relative overflow-hidden mx-auto max-w-lg">
                  {composedImage ? (
                    <img
                      src={composedImage}
                      alt="조합된 아바타"
                      className="w-full h-full object-contain"
                    />
                  ) : baseCharacter ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <img
                        src={baseCharacter}
                        alt="기본 캐릭터"
                        className="object-contain max-w-full max-h-full"
                      />
                      <div className="absolute bottom-4 left-0 right-0 text-center text-gray-500">
                        <p className="text-sm">아이템을 업로드하고 미리보기에 적용해보세요! ✨</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-400">
                      <User className="w-16 h-16 mx-auto mb-4" />
                      <p>기본 캐릭터를 불러오는 중...</p>
                    </div>
                  )}
                </div>
                
                <div className="mt-6 space-y-3">
                  <Button
                    onClick={composeAvatar}
                    disabled={isComposing}
                    className="w-full"
                  >
                    {isComposing ? (
                      <>
                        <Settings className="w-4 h-4 mr-2 animate-spin" />
                        조합 중...
                      </>
                    ) : (
                      <>
                        <Palette className="w-4 h-4 mr-2" />
                        아바타 새로고침
                      </>
                    )}
                  </Button>
                  
                  <Button
                    onClick={() => {
                      if (composedImage) {
                        const link = document.createElement('a');
                        link.href = composedImage;
                        link.download = `avatar_${Date.now()}.png`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        toast.success('아바타가 다운로드되었습니다!');
                      }
                    }}
                    disabled={!composedImage}
                    variant="outline"
                    className="w-full"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    다운로드
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 오른쪽: 착용 아이템 관리 */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Edit className="w-5 h-5" />
                  미리보기 레이어 ({previewLayers.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {previewLayers.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">착용된 아이템이 없습니다</p>
                ) : (
                  previewLayers.map((layer, index) => {
                    const config = categoryConfig[layer.category];
                    const Icon = config.icon;
                    
                    return (
                      <div
                        key={layer.id}
                        className="p-3 border border-purple-300 rounded-lg bg-purple-50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white rounded flex items-center justify-center flex-shrink-0">
                            <Icon className="w-4 h-4 text-purple-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium truncate">{layer.name}</h4>
                            <div className="flex items-center gap-2 text-xs">
                              <Badge className={`text-xs ${config.color}`}>
                                {config.label}
                              </Badge>
                              <span className="text-purple-600">레이어 {index + 1}</span>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => removeFromPreview(layer.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 아이템 업로드 다이얼로그 */}
        <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>새 아이템 등록</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {selectedFile && (
                <div className="text-center">
                  <img
                    src={URL.createObjectURL(selectedFile)}
                    alt="업로드 이미지"
                    className="w-32 h-32 object-contain mx-auto border rounded"
                  />
                </div>
              )}
              
              <div>
                <Label>아이템 이름</Label>
                <Input
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="아이템 이름을 입력하세요"
                />
              </div>
              
              <div>
                <Label>카테고리</Label>
                <Select value={itemCategory} onValueChange={(value: any) => setItemCategory(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          <config.icon className="w-4 h-4" />
                          {config.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>가격</Label>
                <Input
                  type="number"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(Number(e.target.value))}
                  min="1"
                />
              </div>
              
              <div>
                <Label>설명</Label>
                <Textarea
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  placeholder="아이템 설명을 입력하세요"
                  rows={3}
                />
              </div>
              
              <div>
                <Label>시즌 선택</Label>
                <Select value={selectedSeasonId || 'none'} onValueChange={(value) => setSelectedSeasonId(value === 'none' ? null : value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">시즌 없음</SelectItem>
                    {seasons.map((season) => (
                      <SelectItem key={season.id} value={season.id}>
                        {season.emoji} {season.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex gap-3">
                <Button onClick={handleItemUpload} className="flex-1">
                  <Upload className="w-4 h-4 mr-2" />
                  업로드
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowUploadDialog(false)}
                  className="flex-1"
                >
                  취소
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        
        {/* 숨겨진 캔버스 */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
}