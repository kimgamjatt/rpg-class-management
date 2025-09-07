import { useState, useEffect, useRef } from 'react';
import baseCharacterImage from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';
import { useResponsiveCanvas } from './avatarComposer/useResponsiveCanvas';
import { useDraggableCanvas } from './avatarComposer/useDraggableCanvas';
import { useBaseCharacterLoader } from './avatarComposer/useBaseCharacterLoader';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner@2.0.3';
import { 
  Upload, 
  Download, 
  Store,
  Eye,
  Trash2, 
  Plus,
  Settings,
  Package,
  Crown,
  User,
  Shirt,
  Sparkles,
  Heart,
  Home,
  ArrowLeft,
  RotateCcw,
  Move,
  Maximize2,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { useClass } from './ClassContextFixed';
import { ScaleControlPanel } from './avatarComposer/ScaleControlPanel';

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
  teacherScale?: number; // 교사가 설정한 고정 크기
}

export function TeacherAvatarComposerDraggable() {
  const [uploadedItems, setUploadedItems] = useState<UploadedItem[]>([]);
  const [previewLayers, setPreviewLayers] = useState<UploadedItem[]>([]);
  const [composedImage, setComposedImage] = useState<string | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [baseCharacter, setBaseCharacter] = useState<string | null>(null);
  const [selectedPreviewLayer, setSelectedPreviewLayer] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // 반응형 캔버스 크기
  const canvasSize = useResponsiveCanvas();
  
  // 기본 캐릭터 이미지 로더
  const baseCharacterLoader = useBaseCharacterLoader();

  // 드래그 기능 - 안전한 초기화
  const draggableCanvas = useDraggableCanvas(
    previewLayers,
    setPreviewLayers,
    canvasSize,
    true // 교사 모드
  );

  // 초기화 완료 감지 (캔버스 크기와 기본 이미지 로드 완료)
  useEffect(() => {
    if (canvasSize && canvasSize.width > 0 && canvasSize.height > 0 && baseCharacterLoader.isLoaded) {
      setIsInitialized(true);
    }
  }, [canvasSize, baseCharacterLoader.isLoaded]);

  // 아이템 업로드 상태
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState<'hair' | 'face' | 'clothes' | 'shoes' | 'accessories' | 'pet'>('hair');
  const [itemPrice, setItemPrice] = useState(100);
  const [itemDescription, setItemDescription] = useState('');
  const [selectedSeasonId, setSelectedSeasonId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const compositeCanvasRef = useRef<HTMLCanvasElement>(null);
  
  const { addAvatarShopItem, currentSeason, seasons } = useClass();

  // 카테고리 설정
  const categoryConfig = {
    hair: { color: 'bg-purple-100 text-purple-800', icon: Crown, label: '헤어' },
    face: { color: 'bg-green-100 text-green-800', icon: User, label: '얼굴' },
    clothes: { color: 'bg-pink-100 text-pink-800', icon: Shirt, label: '의상' },
    shoes: { color: 'bg-blue-100 text-blue-800', icon: Settings, label: '신발' },
    accessories: { color: 'bg-yellow-100 text-yellow-800', icon: Sparkles, label: '악세서리' },
    pet: { color: 'bg-red-100 text-red-800', icon: Heart, label: '펫' }
  };

  // 기본 캐릭터 이미지 로드
  useEffect(() => {
    setBaseCharacter(baseCharacterImage);
  }, []);

  // 현재 시즌 변경 시 선택된 시즌 업데이트
  useEffect(() => {
    if (currentSeason && !selectedSeasonId) {
      setSelectedSeasonId(currentSeason.id);
    } else if (!currentSeason && !selectedSeasonId) {
      setSelectedSeasonId('default');
    }
  }, [currentSeason, selectedSeasonId]);

  // 선택된 레이어와 드래그 캔버스 선택 동기화
  useEffect(() => {
    if (draggableCanvas.selectedLayerId !== selectedPreviewLayer) {
      setSelectedPreviewLayer(draggableCanvas.selectedLayerId);
    }
  }, [draggableCanvas.selectedLayerId]);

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
      setSelectedSeasonId(currentSeason?.id || 'default');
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
    draggableCanvas.setSelectedLayerId(previewItem.id);
    
    toast.success(`${item.name}을(를) 미리보기에 적용했습니다! 드래그로 조절하세요.`);
  };

  // 미리보기에서 아이템 제거
  const removeFromPreview = (itemId: string) => {
    setPreviewLayers(prev => prev.filter(layer => layer.id !== itemId));
    if (selectedPreviewLayer === itemId) {
      setSelectedPreviewLayer(null);
      draggableCanvas.setSelectedLayerId(null);
    }
    toast.success('미리보기에서 아이템이 제거되었습니다.');
  };

  // 아바타 조합
  const composeAvatar = async () => {
    setIsComposing(true);
    
    try {
      const canvas = compositeCanvasRef.current;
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
          
          // 캔버스 크기에 맞게 이미지 크기 조정 (85% 크기로 확대, 사용자 스케일 적용)
          const baseScale = Math.min(canvas.width * 0.85 / img.naturalWidth, canvas.height * 0.85 / img.naturalHeight);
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
      // 현재 미리보기에서 해당 아이템의 최종 설정값 가져오기
      const previewLayer = previewLayers.find(layer => layer.id === item.id);
      const finalScale = previewLayer?.scale || item.scale || 1.0;
      const finalX = previewLayer?.x || item.x || 0;
      const finalY = previewLayer?.y || item.y || 0;
      
      const shopItem = {
        id: Date.now().toString(),
        name: item.name,
        category: item.category,
        price: item.price,
        imageUrl: item.imageUrl,
        description: item.description,
        seasonId: item.seasonId === 'default' ? null : item.seasonId,
        teacherScale: finalScale, // 교사가 설정한 크기 저장
        fixedPosition: { // 교사가 설정한 위치 저장
          x: finalX,
          y: finalY
        }
      };

      addAvatarShopItem(shopItem);
      
      // 업로드된 아이템에서 제거
      setUploadedItems(prev => prev.filter(uploaded => uploaded.id !== item.id));
      
      // 미리보기에서도 제거
      setPreviewLayers(prev => prev.filter(layer => layer.id !== item.id));
      
      const seasonName = item.seasonId === 'default' ? '기본' : (seasons.find(s => s.id === item.seasonId)?.name || '기본');
      
      // 상점 등록 완료 알림 다이얼로그 표시
      setTimeout(() => {
        toast.success(`"${item.name}"이 상점에 등록되었습니다! 🎉`, {
          description: `${seasonName} 시즌 | 크기: ${(finalScale * 100).toFixed(0)}% | 위치: (${finalX.toFixed(0)}, ${finalY.toFixed(0)})`,
          duration: 5000,
        });
      }, 100);
      
    } catch (error) {
      console.error('상점 등록 오류:', error);
      toast.error('상점 등록 중 오류가 발생했습니다.');
    }
  };

  // 선택된 레이어 리셋
  const resetSelectedLayer = () => {
    if (!selectedPreviewLayer) return;
    
    setPreviewLayers(prev => prev.map(layer =>
      layer.id === selectedPreviewLayer
        ? { ...layer, x: 0, y: 0, scale: 1.0, rotation: 0 }
        : layer
    ));
    toast.success('아이템이 기본 위치로 리셋되었습니다.');
  };

  // 크기 조절 함수들
  const handleScaleChange = (layerId: string, newScale: number) => {
    setPreviewLayers(prev => prev.map(layer =>
      layer.id === layerId ? { ...layer, scale: newScale } : layer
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

  // 상점으로 가기
  const goToAvatarShop = () => {
    try {
      // 교사 모드로 전환
      window.dispatchEvent(new CustomEvent('switchToTeacherMode'));
      
      // URL을 교사 모드로 변경
      window.history.pushState({}, '', '/');
      
      // 약간의 지연 후 아바타 상점 탭 활성화
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('switchToAvatarShopTab'));
      }, 200);
      
      // 성공 메시지
      toast.success('아바타 상점으로 이동 중...', {
        description: '잠시 후 아바타 상점 탭이 활성화됩니다.'
      });
      
    } catch (error) {
      console.error('상점 이동 중 오류:', error);
      toast.error('상점 이동 중 오류가 발생했습니다.');
    }
  };

  // 캔버스 크기와 기본 아바타 로드 상태 확인
  if (!canvasSize || canvasSize.width <= 0 || canvasSize.height <= 0 || !baseCharacterLoader.isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-purple-900 text-lg">
            {baseCharacterLoader.error ? '아바타 로딩 오류 발생' : '아바타 조합기를 준비중입니다...'}
          </p>
          {baseCharacterLoader.error && (
            <p className="text-red-600 text-sm mt-2">{baseCharacterLoader.error}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4 avatar-composer-large">
      <div className="max-w-full mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Store className="w-8 h-8 text-purple-600" />
              <div>
                <h1 className="text-2xl font-bold text-purple-900">교사용 아바타 상점 관리</h1>
                <p className="text-purple-700">드래그로 아이템 크기와 위치를 조절하고 상점에 등록하세요! ✨</p>
                {currentSeason && (
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className="bg-green-100 text-green-800">
                      현재 활성 시즌: {currentSeason.emoji} {currentSeason.name}
                    </Badge>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={goToAvatarShop}
                className="flex items-center gap-2"
              >
                <Store className="w-4 h-4" />
                상점으로 가기
              </Button>
              
              {/* 업로드 버튼 */}
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                아이템 업로드
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          </div>
        </div>

        {/* 조작 가이드 */}
        <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-3">
            <Move className="w-5 h-5 text-blue-600" />
            <h3 className="font-medium text-blue-900">조작 가이드</h3>
          </div>
          
          {/* 마우스 조작 */}
          <div className="mb-3">
            <h4 className="text-sm font-medium text-blue-900 mb-2">🖱️ 마우스 조작</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-blue-800">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span>클릭: 아이템 선택 (확대된 클릭 영역)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span>드래그: 아이템 위치 이동</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span>더블클릭: 빠른 크기 변경</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span>보라색 테두리: 클릭 가능한 영역</span>
              </div>
            </div>
          </div>
          
          {/* 키보드 조작 */}
          <div>
            <h4 className="text-sm font-medium text-blue-900 mb-2">⌨️ 키보드 조작 (아이템 선택 후)</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-blue-800">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>방향키: 위치 이동 (5px)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>Shift + 방향키: 정밀 이동 (1px)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>Ctrl + 방향키: 빠른 이동 (10px)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <span>+/-: 크기 조절</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <span>0: 크기 리셋</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                <span>우측 패널: 방향키 버튼 사용</span>
              </div>
            </div>
          </div>
        </div>

        {/* 메인 레이아웃 - 3컬럼으로 변경하여 아바타 미리보기 확대 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* 첫 번째: 업로드된 아이템 목록 */}
          <div className="lg:col-span-3 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  업로드된 아이템 ({uploadedItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
                {uploadedItems.length === 0 ? (
                  <div 
                    className="text-center text-gray-500 py-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-purple-400 transition-colors"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p>아이템을 업로드해보세요</p>
                    <p className="text-sm">클릭하거나 파일을 드래그하세요</p>
                  </div>
                ) : (
                  uploadedItems.map((item) => {
                    const config = categoryConfig[item.category];
                    const Icon = config.icon;
                    
                    return (
                      <div
                        key={item.id}
                        className="p-3 border rounded-lg hover:shadow-lg transition-shadow bg-white group"
                      >
                        {/* 클릭 가능한 메인 영역 - 미리보기 */}
                        <div 
                          className="cursor-pointer"
                          onClick={() => addToPreview(item)}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-12 h-12 rounded border overflow-hidden bg-white">
                              <img 
                                src={item.imageUrl} 
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium truncate">{item.name}</h4>
                              <Badge className={`text-xs ${config.color}`}>
                                <Icon className="w-3 h-3 mr-1" />
                                {config.label}
                              </Badge>
                              <div className="text-xs text-gray-500 mt-1">
                                {item.price}💎
                              </div>
                            </div>
                          </div>
                          
                          {/* 미리보기 힌트 - 호버 시 표시 */}
                          <div className="text-xs text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity mb-2">
                            <Eye className="w-3 h-3 inline mr-1" />
                            클릭하여 미리보기에 추가
                          </div>
                        </div>
                        
                        {/* 액션 버튼들 */}
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToPreview(item);
                            }}
                            className="flex-1"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            미리보기
                          </Button>
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              registerToShop(item);
                            }}
                            className="flex-1"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            상점등록
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              URL.revokeObjectURL(item.imageUrl);
                              setUploadedItems(prev => prev.filter(uploaded => uploaded.id !== item.id));
                              setPreviewLayers(prev => prev.filter(layer => layer.id !== item.id));
                            }}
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

          {/* 두 번째: 아바타 미리보기 - 더 넓게 */}
          <div className="lg:col-span-6 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  드래그 가능한 아바타 미리보기
                  {selectedPreviewLayer && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={resetSelectedLayer}
                      className="ml-auto"
                    >
                      <RotateCcw className="w-3 h-3 mr-1" />
                      리셋
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="avatar-preview-container mx-auto relative w-full">
                  <canvas
                    ref={draggableCanvas.canvasRef}
                    width={canvasSize.width}
                    height={canvasSize.height}
                    className="w-full mx-auto border rounded-lg shadow-lg bg-white cursor-grab active:cursor-grabbing"
                    style={{ 
                      aspectRatio: '1/1',
                      maxWidth: '800px',
                      width: '100%'
                    }}
                    onMouseDown={draggableCanvas.handleMouseDown}
                    onMouseMove={draggableCanvas.handleMouseMove}
                    onMouseUp={draggableCanvas.handleMouseUp}
                    onTouchStart={draggableCanvas.handleTouchStart}
                    onTouchMove={draggableCanvas.handleTouchMove}
                    onTouchEnd={draggableCanvas.handleTouchEnd}
                    onDoubleClick={draggableCanvas.handleDoubleClick}
                    onClick={draggableCanvas.handleLayerClick}
                  />
                  
                  {/* 숨겨진 조합용 캔버스 */}
                  <canvas
                    ref={compositeCanvasRef}
                    width={canvasSize.width}
                    height={canvasSize.height}
                    className="hidden"
                  />
                  
                  {composedImage && (
                    <div className="mt-4 flex justify-center">
                      <Button
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = composedImage;
                          link.download = 'avatar.png';
                          link.click();
                        }}
                        className="flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        아바타 다운로드
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 세 번째: 미리보기 레이어 목록과 크기 조절 패널 */}
          <div className="lg:col-span-3 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Maximize2 className="w-5 h-5" />
                  미리보기 레이어 ({previewLayers.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[300px] overflow-y-auto">
                {previewLayers.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <Eye className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p>미리보기 레이어가 없습니다</p>
                    <p className="text-sm">아이템을 미리보기에 추가하세요</p>
                  </div>
                ) : (
                  previewLayers.map((layer) => {
                    const config = categoryConfig[layer.category];
                    const Icon = config.icon;
                    const isSelected = selectedPreviewLayer === layer.id;
                    
                    return (
                      <div
                        key={layer.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-all group ${
                          isSelected 
                            ? 'ring-2 ring-purple-500 bg-purple-50' 
                            : 'hover:shadow-md bg-white hover:ring-1 hover:ring-purple-300'
                        }`}
                        onClick={() => {
                          setSelectedPreviewLayer(layer.id);
                          draggableCanvas.setSelectedLayerId(layer.id);
                        }}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded border overflow-hidden bg-white">
                            <img 
                              src={layer.imageUrl} 
                              alt={layer.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium truncate text-sm">{layer.name}</h4>
                            <Badge className={`text-xs ${config.color}`}>
                              <Icon className="w-3 h-3 mr-1" />
                              {config.label}
                            </Badge>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFromPreview(layer.id);
                            }}
                            className="opacity-60 hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                          <div>크기: {((layer.scale || 1) * 100).toFixed(0)}%</div>
                          <div>위치: ({(layer.x || 0).toFixed(0)}, {(layer.y || 0).toFixed(0)})</div>
                        </div>
                        
                        {/* 선택 힌트 - 호버 시 항상 표시 */}
                        <div className={`mt-2 p-2 rounded text-xs transition-all ${
                          isSelected 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-gray-50 text-gray-600 opacity-0 group-hover:opacity-100'
                        }`}>
                          {isSelected 
                            ? '💡 드래그하거나 크기 조절 패널을 사용하세요'
                            : '🖱️ 클릭하여 선택하고 조절하세요'
                          }
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
            
            {/* 크기 조절 패널 - 미리보기 레이어 아래로 이동 */}
            <ScaleControlPanel
              selectedLayerId={selectedPreviewLayer}
              layers={previewLayers}
              onScaleUp={draggableCanvas.scaleUpLayer}
              onScaleDown={draggableCanvas.scaleDownLayer}
              onResetScale={draggableCanvas.resetLayerScale}
              onSliderScaleChange={handleScaleChange}
              onMoveLayer={draggableCanvas.moveSelectedLayer}
              isVisible={true}
            />
          </div>
        </div>

        {/* 아이템 업로드 다이얼로그 */}
        <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                새 아이템 업로드
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {selectedFile && (
                <div className="flex justify-center">
                  <div className="w-32 h-32 border rounded-lg overflow-hidden bg-white">
                    <img 
                      src={URL.createObjectURL(selectedFile)} 
                      alt="미리보기"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
              
              <div>
                <Label>아이템 이름 *</Label>
                <Input
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="예: 멋진 모자"
                />
              </div>
              
              <div>
                <Label>카테고리 *</Label>
                <Select value={itemCategory} onValueChange={(value: any) => setItemCategory(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryConfig).map(([key, config]) => {
                      const Icon = config.icon;
                      return (
                        <SelectItem key={key} value={key}>
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" />
                            {config.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>가격 (다이아)</Label>
                <Input
                  type="number"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(Number(e.target.value))}
                  min={1}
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
                <Label>시즌</Label>
                <Select value={selectedSeasonId || 'default'} onValueChange={setSelectedSeasonId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">기본 시즌</SelectItem>
                    {seasons.map((season) => (
                      <SelectItem key={season.id} value={season.id}>
                        {season.emoji} {season.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowUploadDialog(false)}
                  className="flex-1"
                >
                  취소
                </Button>
                <Button
                  onClick={handleItemUpload}
                  className="flex-1"
                >
                  업로드
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}