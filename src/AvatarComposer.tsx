import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { Separator } from './components/ui/separator';
import { Progress } from './components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { toast } from 'sonner@2.0.3';
import { 
  Upload, 
  Download, 
  Palette, 
  Layers, 
  Image as ImageIcon, 
  Trash2, 
  Eye, 
  EyeOff, 
  RotateCcw, 
  Save,
  Sparkles,
  User,
  Crown,
  Shirt,
  Settings,
  Camera,
  ArrowUp,
  ArrowDown,
  Home,
  History,
  Clock,
  ZoomIn,
  ZoomOut,
  Move3D,
  RotateCw,
  Edit
} from 'lucide-react';

interface ImageLayer {
  id: string;
  name: string;
  category: 'background' | 'body' | 'hair' | 'eyes' | 'clothes' | 'accessories' | 'effects';
  file: File;
  url: string;
  visible: boolean;
  opacity: number;
  zIndex: number;
  // 크기 및 위치 속성 추가
  scale: number;
  x: number;
  y: number;
  rotation: number;
}

interface CompositionSettings {
  width: number;
  height: number;
  quality: number;
  format: 'png' | 'jpg' | 'webp';
}

interface CompositionHistory {
  id: string;
  name: string;
  timestamp: number;
  layers: ImageLayer[];
  settings: CompositionSettings;
  preview: string;
}

export default function AvatarComposer() {
  const [layers, setLayers] = useState<ImageLayer[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [composedImage, setComposedImage] = useState<string | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [settings, setSettings] = useState<CompositionSettings>({
    width: 512,
    height: 512,
    quality: 90,
    format: 'png'
  });
  
  // 히스토리 관리
  const [compositionHistory, setCompositionHistory] = useState<CompositionHistory[]>([]);
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);
  const [historyName, setHistoryName] = useState('');
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 카테고리별 색상 및 아이콘
  const categoryConfig = {
    background: { color: 'bg-blue-100 text-blue-800', icon: ImageIcon, label: '배경' },
    body: { color: 'bg-orange-100 text-orange-800', icon: User, label: '몸' },
    hair: { color: 'bg-purple-100 text-purple-800', icon: Crown, label: '헤어' },
    eyes: { color: 'bg-green-100 text-green-800', icon: Eye, label: '눈' },
    clothes: { color: 'bg-pink-100 text-pink-800', icon: Shirt, label: '옷' },
    accessories: { color: 'bg-yellow-100 text-yellow-800', icon: Sparkles, label: '악세서리' },
    effects: { color: 'bg-indigo-100 text-indigo-800', icon: Settings, label: '이펙트' }
  };

  // 파일 업로드 처리
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    files.forEach((file) => {
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        const newLayer: ImageLayer = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          name: file.name.split('.')[0],
          category: 'body', // 기본값
          file,
          url,
          visible: true,
          opacity: 100,
          zIndex: layers.length,
          // 기본 변형 속성
          scale: 1,
          x: 0,
          y: 0,
          rotation: 0
        };
        
        setLayers(prev => [...prev, newLayer]);
        toast.success(`이미지 "${file.name}"이 추가되었습니다.`);
      } else {
        toast.error(`"${file.name}"은 지원되지 않는 파일 형식입니다.`);
      }
    });
    
    // 파일 입력 초기화
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 레이어 삭제
  const removeLayer = (layerId: string) => {
    setLayers(prev => {
      const layer = prev.find(l => l.id === layerId);
      if (layer) {
        URL.revokeObjectURL(layer.url);
      }
      return prev.filter(l => l.id !== layerId);
    });
    
    if (selectedLayer === layerId) {
      setSelectedLayer(null);
    }
    toast.success('레이어가 삭제되었습니다.');
  };

  // 레이어 순서 변경
  const moveLayer = (layerId: string, direction: 'up' | 'down') => {
    setLayers(prev => {
      const index = prev.findIndex(l => l.id === layerId);
      if (index === -1) return prev;
      
      const newIndex = direction === 'up' ? index + 1 : index - 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      
      const newLayers = [...prev];
      [newLayers[index], newLayers[newIndex]] = [newLayers[newIndex], newLayers[index]];
      
      // zIndex 업데이트
      newLayers.forEach((layer, idx) => {
        layer.zIndex = idx;
      });
      
      return newLayers;
    });
  };

  // 레이어 속성 업데이트
  const updateLayer = (layerId: string, updates: Partial<ImageLayer>) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, ...updates }
        : layer
    ));
  };

  // 레이어 초기화
  const resetLayer = (layerId: string) => {
    updateLayer(layerId, {
      scale: 1,
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 100
    });
    toast.success('레이어가 초기화되었습니다.');
  };

  // 아바타 조합
  const composeAvatar = async () => {
    if (layers.length === 0) {
      toast.error('조합할 이미지가 없습니다.');
      return;
    }

    setIsComposing(true);
    
    try {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 캔버스 크기 설정
      canvas.width = settings.width;
      canvas.height = settings.height;
      
      // 배경 지우기
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 보이는 레이어들을 zIndex 순으로 정렬
      const visibleLayers = layers
        .filter(layer => layer.visible)
        .sort((a, b) => a.zIndex - b.zIndex);
      
      // 각 레이어 그리기
      for (const layer of visibleLayers) {
        try {
          const img = new Image();
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = layer.url;
          });
          
          // 변형 적용
          ctx.save();
          ctx.globalAlpha = layer.opacity / 100;
          
          // 중심점을 기준으로 변형
          const centerX = canvas.width / 2 + layer.x;
          const centerY = canvas.height / 2 + layer.y;
          
          ctx.translate(centerX, centerY);
          ctx.rotate((layer.rotation * Math.PI) / 180);
          ctx.scale(layer.scale, layer.scale);
          
          // 이미지를 중심점 기준으로 그리기
          ctx.drawImage(img, -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
          
          ctx.restore();
          
        } catch (error) {
          console.error(`레이어 "${layer.name}" 그리기 실패:`, error);
          toast.error(`레이어 "${layer.name}" 처리 중 오류가 발생했습니다.`);
        }
      }
      
      // 투명도 초기화
      ctx.globalAlpha = 1;
      
      // 조합된 이미지를 데이터 URL로 변환
      const dataUrl = canvas.toDataURL(`image/${settings.format}`, settings.quality / 100);
      setComposedImage(dataUrl);
      
      toast.success('아바타 조합이 완료되었습니다!');
      
    } catch (error) {
      console.error('아바타 조합 오류:', error);
      toast.error('아바타 조합 중 오류가 발생했습니다.');
    } finally {
      setIsComposing(false);
    }
  };

  // 조합된 이미지 다운로드
  const downloadComposedImage = () => {
    if (!composedImage) {
      toast.error('조합된 이미지가 없습니다.');
      return;
    }
    
    const link = document.createElement('a');
    link.href = composedImage;
    link.download = `avatar_${Date.now()}.${settings.format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('이미지가 다운로드되었습니다.');
  };

  // 모든 레이어 지우기
  const clearAllLayers = () => {
    if (layers.length === 0) return;
    
    if (confirm('모든 레이어를 삭제하시겠습니까?')) {
      layers.forEach(layer => URL.revokeObjectURL(layer.url));
      setLayers([]);
      setSelectedLayer(null);
      setComposedImage(null);
      toast.success('모든 레이어가 삭제되었습니다.');
    }
  };

  // 히스토리 저장
  const saveToHistory = async () => {
    if (layers.length === 0) {
      toast.error('저장할 레이어가 없습니다.');
      return;
    }

    try {
      // 현재 조합된 이미지를 프리뷰로 사용
      await composeAvatar();
      
      const name = historyName || `조합 ${new Date().toLocaleString()}`;
      
      // 단순화된 히스토리 저장 (URL만 복사)
      const layersForHistory: ImageLayer[] = layers.map(layer => ({
        ...layer,
        // URL을 그대로 유지 (실제 서비스에서는 base64 변환 필요)
      }));

      const newHistory: CompositionHistory = {
        id: Date.now().toString(),
        name,
        timestamp: Date.now(),
        layers: layersForHistory,
        settings: { ...settings },
        preview: composedImage || ''
      };

      setCompositionHistory(prev => [newHistory, ...prev.slice(0, 9)]); // 최대 10개 유지
      setHistoryName('');
      toast.success(`"${name}"이 저장되었습니다.`);
      
    } catch (error) {
      console.error('히스토리 저장 오류:', error);
      toast.error('히스토리 저장 중 오류가 발생했습니다.');
    }
  };

  // 히스토리 불러오기
  const loadFromHistory = (historyItem: CompositionHistory) => {
    if (layers.length > 0) {
      if (!confirm('현재 작업을 덮어쓰시겠습니까?')) {
        return;
      }
      // 기존 URL 정리
      layers.forEach(layer => URL.revokeObjectURL(layer.url));
    }

    setLayers(historyItem.layers);
    setSettings(historyItem.settings);
    setComposedImage(historyItem.preview);
    setShowHistoryPanel(false);
    toast.success(`"${historyItem.name}"을 불러왔습니다.`);
  };

  // 히스토리 삭제
  const deleteFromHistory = (historyId: string) => {
    setCompositionHistory(prev => prev.filter(item => item.id !== historyId));
    toast.success('히스토리가 삭제되었습니다.');
  };

  // 자동 조합 (레이어 변경시)
  useEffect(() => {
    if (layers.length > 0) {
      const timeoutId = setTimeout(() => {
        composeAvatar();
      }, 500); // 500ms 딜레이
      
      return () => clearTimeout(timeoutId);
    }
  }, [layers]);

  // 메모리 정리
  useEffect(() => {
    return () => {
      layers.forEach(layer => URL.revokeObjectURL(layer.url));
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Palette className="w-8 h-8 text-purple-600" />
              <div>
                <h1 className="text-2xl font-bold text-purple-900">아바타 조합 스튜디오</h1>
                <p className="text-purple-700">이미지 파일들을 업로드하여 나만의 아바타를 만들어보세요!</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* 히스토리 버튼 */}
              <Dialog open={showHistoryPanel} onOpenChange={setShowHistoryPanel}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <History className="w-4 h-4" />
                    히스토리 ({compositionHistory.length})
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <History className="w-5 h-5" />
                      조합 히스토리
                    </DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    {/* 새 히스토리 저장 */}
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                          <Input
                            placeholder="히스토리 이름 (선택사항)"
                            value={historyName}
                            onChange={(e) => setHistoryName(e.target.value)}
                          />
                          <Button 
                            onClick={saveToHistory}
                            disabled={layers.length === 0}
                          >
                            <Save className="w-4 h-4 mr-2" />
                            저장
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                    
                    {/* 히스토리 목록 */}
                    {compositionHistory.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>저장된 히스토리가 없습니다</p>
                        <p className="text-sm">작업을 저장해보세요</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {compositionHistory.map((item) => (
                          <Card key={item.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                            <CardContent className="p-4">
                              <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden">
                                {item.preview && (
                                  <img 
                                    src={item.preview} 
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                )}
                              </div>
                              <h3 className="font-medium text-sm mb-2 truncate">{item.name}</h3>
                              <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                                <span>{new Date(item.timestamp).toLocaleString()}</span>
                                <Badge variant="outline">{item.layers.length} 레이어</Badge>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  onClick={() => loadFromHistory(item)}
                                  className="flex-1"
                                >
                                  <Download className="w-3 h-3 mr-1" />
                                  불러오기
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => deleteFromHistory(item.id)}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button
                onClick={() => {
                  // 상태 변경을 통한 모드 전환
                  if (window.dispatchEvent) {
                    const event = new CustomEvent('switchToTeacherMode');
                    window.dispatchEvent(event);
                  } else {
                    // 폴백: URL 변경 후 새로고침
                    window.history.pushState({}, '', window.location.pathname);
                    window.location.reload();
                  }
                }}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                메인으로 돌아가기
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 왼쪽: 파일 업로드 및 레이어 관리 */}
          <div className="lg:col-span-1 space-y-6">
            {/* 파일 업로드 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  이미지 업로드
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  className="border-2 border-dashed border-purple-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-400 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                  <p className="text-purple-700 font-medium">클릭하여 이미지 선택</p>
                  <p className="text-purple-500 text-sm">또는 여기에 파일을 드래그하세요</p>
                  <p className="text-purple-400 text-xs mt-2">PNG, JPG, GIF, WebP 지원</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  파일 선택
                </Button>
              </CardContent>
            </Card>

            {/* 레이어 관리 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5" />
                    레이어 ({layers.length})
                  </div>
                  {layers.length > 0 && (
                    <Button
                      onClick={clearAllLayers}
                      variant="destructive"
                      size="sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                {layers.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <Layers className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p>아직 레이어가 없습니다</p>
                    <p className="text-sm">이미지를 업로드해주세요</p>
                  </div>
                ) : (
                  layers
                    .sort((a, b) => b.zIndex - a.zIndex) // 높은 zIndex부터 표시
                    .map((layer) => {
                      const config = categoryConfig[layer.category];
                      const Icon = config.icon;
                      
                      return (
                        <div
                          key={layer.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-all ${
                            selectedLayer === layer.id 
                              ? 'border-purple-500 bg-purple-50' 
                              : 'border-gray-200 hover:border-purple-300'
                          }`}
                          onClick={() => setSelectedLayer(layer.id)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              <span className="font-medium text-sm truncate">{layer.name}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveLayer(layer.id, 'up');
                                }}
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </Button>
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveLayer(layer.id, 'down');
                                }}
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </Button>
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateLayer(layer.id, { visible: !layer.visible });
                                }}
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                              >
                                {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                              </Button>
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  resetLayer(layer.id);
                                }}
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                title="초기화"
                              >
                                <RotateCcw className="w-3 h-3" />
                              </Button>
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeLayer(layer.id);
                                }}
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={config.color}>
                              {config.label}
                            </Badge>
                            <span className="text-xs text-gray-500">z:{layer.zIndex}</span>
                          </div>
                          
                          <div className="space-y-2">
                            {/* 투명도 조절 */}
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-600 w-12">투명도</span>
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={layer.opacity}
                                onChange={(e) => updateLayer(layer.id, { opacity: parseInt(e.target.value) })}
                                className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                onClick={(e) => e.stopPropagation()}
                              />
                              <span className="text-xs text-gray-600 w-8">{layer.opacity}%</span>
                            </div>
                            
                            {/* 크기 조절 */}
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-600 w-12">크기</span>
                              <input
                                type="range"
                                min="0.1"
                                max="3"
                                step="0.1"
                                value={layer.scale}
                                onChange={(e) => updateLayer(layer.id, { scale: parseFloat(e.target.value) })}
                                className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                onClick={(e) => e.stopPropagation()}
                              />
                              <span className="text-xs text-gray-600 w-8">{layer.scale.toFixed(1)}x</span>
                            </div>
                            
                            {/* 회전 조절 */}
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-600 w-12">회전</span>
                              <input
                                type="range"
                                min="-180"
                                max="180"
                                value={layer.rotation}
                                onChange={(e) => updateLayer(layer.id, { rotation: parseInt(e.target.value) })}
                                className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                onClick={(e) => e.stopPropagation()}
                              />
                              <span className="text-xs text-gray-600 w-8">{layer.rotation}°</span>
                            </div>
                            
                            {/* 위치 조절 */}
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex items-center gap-1">
                                <span className="text-xs text-gray-600">X</span>
                                <input
                                  type="range"
                                  min="-200"
                                  max="200"
                                  value={layer.x}
                                  onChange={(e) => updateLayer(layer.id, { x: parseInt(e.target.value) })}
                                  className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                  onClick={(e) => e.stopPropagation()}
                                />
                                <span className="text-xs text-gray-600 w-8">{layer.x}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-xs text-gray-600">Y</span>
                                <input
                                  type="range"
                                  min="-200"
                                  max="200"
                                  value={layer.y}
                                  onChange={(e) => updateLayer(layer.id, { y: parseInt(e.target.value) })}
                                  className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                  onClick={(e) => e.stopPropagation()}
                                />
                                <span className="text-xs text-gray-600 w-8">{layer.y}</span>
                              </div>
                            </div>
                            
                            <Select
                              value={layer.category}
                              onValueChange={(value) => updateLayer(layer.id, { category: value as any })}
                            >
                              <SelectTrigger className="h-8 text-xs" onClick={(e) => e.stopPropagation()}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.entries(categoryConfig).map(([key, config]) => (
                                  <SelectItem key={key} value={key}>
                                    <div className="flex items-center gap-2">
                                      <config.icon className="w-3 h-3" />
                                      {config.label}
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      );
                    })
                )}
              </CardContent>
            </Card>
          </div>

          {/* 중앙: 미리보기 */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-5 h-5" />
                  미리보기
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-square bg-white rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center relative overflow-hidden">
                  {composedImage ? (
                    <img
                      src={composedImage}
                      alt="조합된 아바타"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-gray-400">
                      <Sparkles className="w-16 h-16 mx-auto mb-4" />
                      <p>이미지를 업로드하고</p>
                      <p>조합해보세요!</p>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 space-y-2">
                  <Button
                    onClick={composeAvatar}
                    disabled={layers.length === 0 || isComposing}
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
                        아바타 조합하기
                      </>
                    )}
                  </Button>
                  
                  <Button
                    onClick={downloadComposedImage}
                    disabled={!composedImage}
                    variant="outline"
                    className="w-full"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    이미지 다운로드
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 오른쪽: 설정 */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  조합 설정
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>캔버스 크기</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">너비</Label>
                      <Input
                        type="number"
                        value={settings.width}
                        onChange={(e) => setSettings(prev => ({ ...prev, width: parseInt(e.target.value) || 512 }))}
                        min="100"
                        max="2048"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">높이</Label>
                      <Input
                        type="number"
                        value={settings.height}
                        onChange={(e) => setSettings(prev => ({ ...prev, height: parseInt(e.target.value) || 512 }))}
                        min="100"
                        max="2048"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>파일 형식</Label>
                  <Select
                    value={settings.format}
                    onValueChange={(value) => setSettings(prev => ({ ...prev, format: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="png">PNG (투명 배경 지원)</SelectItem>
                      <SelectItem value="jpg">JPG (작은 파일 크기)</SelectItem>
                      <SelectItem value="webp">WebP (최적화된 품질)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>이미지 품질: {settings.quality}%</Label>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={settings.quality}
                    onChange={(e) => setSettings(prev => ({ ...prev, quality: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <Separator />
                
                <div className="space-y-2">
                  <Label>새로운 기능 ✨</Label>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>• 🎨 크기, 회전, 위치 조절 가능</p>
                    <p>• 📚 히스토리 저장/불러오기</p>
                    <p>• 🔄 레이어 초기화 버튼</p>
                    <p>• 👁️ 실시간 미리보기</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>사용 팁</Label>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>• 배경 이미지를 먼저 올리세요</p>
                    <p>• 투명 PNG 파일을 권장합니다</p>
                    <p>• 레이어 순서를 조정해보세요</p>
                    <p>• 슬라이더로 세밀한 조정 가능</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 숨겨진 캔버스 */}
        <canvas
          ref={canvasRef}
          style={{ display: 'none' }}
          width={settings.width}
          height={settings.height}
        />
      </div>
    </div>
  );
}