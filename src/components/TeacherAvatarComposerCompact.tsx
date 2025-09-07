import { useState, useEffect, useRef } from 'react';
import baseCharacterImage from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';
import { useResponsiveCanvas } from './avatarComposer/useResponsiveCanvas';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from 'sonner@2.0.3';
import { Upload, Download, Store, Eye, Trash2, Plus, Settings, Package } from 'lucide-react';
import { useClass } from './ClassContext';
import { TeacherPreviewLayersPanel } from './avatarComposer/TeacherPreviewLayersPanel';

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

export function TeacherAvatarComposerCompact() {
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

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { addAvatarShopItem, currentSeason } = useClass();

  // 카테고리 설정
  const categoryConfig = {
    hair: { color: 'bg-purple-100 text-purple-800', label: '헤어' },
    face: { color: 'bg-green-100 text-green-800', label: '얼굴' },
    clothes: { color: 'bg-pink-100 text-pink-800', label: '의상' },
    shoes: { color: 'bg-blue-100 text-blue-800', label: '신발' },
    accessories: { color: 'bg-yellow-100 text-yellow-800', label: '악세서리' },
    pet: { color: 'bg-red-100 text-red-800', label: '펫' }
  };

  // 기본 캐릭터 이미지 로드
  useEffect(() => {
    setBaseCharacter(baseCharacterImage);
  }, []);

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
        description: '',
        isPreviewMode: false,
        seasonId: currentSeason?.id || null,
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
    if (selectedPreviewLayer === itemId) {
      setSelectedPreviewLayer(null);
    }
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
      const shopItem = {
        id: Date.now().toString(),
        name: item.name,
        category: item.category,
        price: item.price,
        imageUrl: item.imageUrl,
        description: item.description,
        seasonId: item.seasonId
      };

      addAvatarShopItem(shopItem);
      
      // 업로드된 아이템에서 제거
      setUploadedItems(prev => prev.filter(uploaded => uploaded.id !== item.id));
      
      // 미리보기에서도 제거
      setPreviewLayers(prev => prev.filter(layer => layer.id !== item.id));
      
      toast.success(`"${item.name}"이 상점에 등록되었습니다! 🎉`);
      
    } catch (error) {
      console.error('상점 등록 오류:', error);
      toast.error('상점 등록 중 오류가 발생했습니다.');
    }
  };

  // 미리보기 레이어 핸들러들
  const handlePreviewLayerScaleChange = (layerId: string, newScale: number[]) => {
    setPreviewLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, scale: newScale[0] } : layer
    ));
  };

  const handlePreviewLayerOpacityChange = (layerId: string, newOpacity: number[]) => {
    setPreviewLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, opacity: newOpacity[0] } : layer
    ));
  };

  const handlePreviewLayerPositionChange = (layerId: string, axis: 'x' | 'y', newValue: number[]) => {
    setPreviewLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, [axis]: newValue[0] } : layer
    ));
  };

  const handlePreviewLayerRotationChange = (layerId: string, newRotation: number[]) => {
    setPreviewLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, rotation: newRotation[0] } : layer
    ));
  };

  const handlePreviewLayerPresetScale = (layerId: string, presetScale: number) => {
    setPreviewLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, scale: presetScale } : layer
    ));
  };

  // 자동 조합
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      composeAvatar();
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [previewLayers, baseCharacter]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Store className="w-8 h-8 text-purple-600" />
            <div>
              <h1 className="text-2xl font-bold text-purple-900">교사용 아바타 상점 관리</h1>
              <p className="text-purple-700">아이템을 업로드하고 크기를 조절해보세요! ✨</p>
            </div>
          </div>
          
          {/* 업로드 버튼 */}
          <div className="flex gap-2">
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

        {/* 메인 레이아웃 - 3컬럼 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 왼쪽: 업로드된 아이템 목록 */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  업로드된 아이템 ({uploadedItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                {uploadedItems.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <Upload className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p>업로드된 아이템이 없습니다</p>
                    <p className="text-sm">아이템을 업로드해보세요</p>
                  </div>
                ) : (
                  uploadedItems.map((item) => {
                    const config = categoryConfig[item.category];
                    
                    return (
                      <div
                        key={item.id}
                        className="p-3 border rounded-lg hover:shadow-lg transition-shadow"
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
                              {config.label}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => addToPreview(item)}
                            className="flex-1"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            미리보기
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => registerToShop(item)}
                            className="flex-1"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            상점등록
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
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

          {/* 가운데: 아바타 미리보기 */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  아바타 미리보기
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="avatar-preview-container mx-auto">
                  <canvas
                    ref={canvasRef}
                    width={canvasSize.width}
                    height={canvasSize.height}
                    className="w-full max-w-sm mx-auto border rounded-lg shadow-lg bg-white"
                    style={{ 
                      aspectRatio: '1/1',
                      maxWidth: '400px'
                    }}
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

          {/* 오른쪽: 아이템 크기 조절 패널 */}
          <div className="space-y-4">
            <TeacherPreviewLayersPanel
              previewLayers={previewLayers}
              selectedPreviewLayer={selectedPreviewLayer}
              setSelectedPreviewLayer={setSelectedPreviewLayer}
              removeFromPreview={removeFromPreview}
              onScaleChange={handlePreviewLayerScaleChange}
              onOpacityChange={handlePreviewLayerOpacityChange}
              onPositionChange={handlePreviewLayerPositionChange}
              onRotationChange={handlePreviewLayerRotationChange}
              onPresetScale={handlePreviewLayerPresetScale}
            />
          </div>
        </div>

        {/* 아이템 업로드 다이얼로그 */}
        <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>새 아이템 업로드</DialogTitle>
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
                <Label>아이템 이름</Label>
                <Input
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="예: 멋진 모자"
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
                        {config.label}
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
                  min={1}
                />
              </div>
              
              <div className="flex gap-2">
                <Button onClick={handleItemUpload} className="flex-1">
                  업로드
                </Button>
                <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
                  취소
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}