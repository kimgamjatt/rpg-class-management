import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Slider } from '../ui/slider';
import { Label } from '../ui/label';
import { Settings, Layers, Trash2, Move3D, Eye, RotateCw, MousePointer, Maximize, Minimize, Square } from 'lucide-react';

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

interface TeacherPreviewLayersPanelProps {
  previewLayers: UploadedItem[];
  selectedPreviewLayer: string | null;
  setSelectedPreviewLayer: (layerId: string | null) => void;
  removeFromPreview: (itemId: string) => void;
  onScaleChange: (layerId: string, newScale: number[]) => void;
  onOpacityChange: (layerId: string, newOpacity: number[]) => void;
  onPositionChange: (layerId: string, axis: 'x' | 'y', newValue: number[]) => void;
  onRotationChange: (layerId: string, newRotation: number[]) => void;
  onPresetScale: (layerId: string, presetScale: number) => void;
}

export function TeacherPreviewLayersPanel({
  previewLayers,
  selectedPreviewLayer,
  setSelectedPreviewLayer,
  removeFromPreview,
  onScaleChange,
  onOpacityChange,
  onPositionChange,
  onRotationChange,
  onPresetScale
}: TeacherPreviewLayersPanelProps) {
  const categoryConfig = {
    hair: { color: 'bg-purple-100 text-purple-800', label: '헤어' },
    face: { color: 'bg-green-100 text-green-800', label: '얼굴' },
    clothes: { color: 'bg-pink-100 text-pink-800', label: '의상' },
    shoes: { color: 'bg-blue-100 text-blue-800', label: '신발' },
    accessories: { color: 'bg-yellow-100 text-yellow-800', label: '악세서리' },
    pet: { color: 'bg-red-100 text-red-800', label: '펫' }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          미리보기 아이템 조절
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
        {previewLayers.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <Layers className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p>미리보기에 적용된 아이템이 없습니다</p>
            <p className="text-sm">아이템을 미리보기에 추가해보세요</p>
          </div>
        ) : (
          previewLayers.map((layer) => (
            <div
              key={layer.id}
              className={`p-3 border rounded-lg transition-all cursor-pointer ${
                selectedPreviewLayer === layer.id ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedPreviewLayer(selectedPreviewLayer === layer.id ? null : layer.id)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded border overflow-hidden bg-white">
                    <img 
                      src={layer.imageUrl} 
                      alt={layer.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="text-sm font-medium truncate">{layer.name}</span>
                    <div className="text-xs text-gray-500">
                      크기: {Math.round((layer.scale || 1) * 100)}% | 투명도: {Math.round(layer.opacity || 100)}%
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromPreview(layer.id);
                    }}
                    className="h-6 w-6 p-0 text-red-500"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center gap-2 mb-2">
                <Badge className={`text-xs ${categoryConfig[layer.category].color}`}>
                  {categoryConfig[layer.category].label}
                </Badge>
                {selectedPreviewLayer === layer.id && (
                  <Badge variant="outline" className="text-xs flex items-center gap-1">
                    <Move3D className="w-3 h-3" />
                    편집 중
                  </Badge>
                )}
              </div>

              {/* 선택된 레이어의 상세 조절 패널 */}
              {selectedPreviewLayer === layer.id && (
                <div className="mt-3 space-y-4 p-3 bg-purple-50 rounded border border-purple-200">
                  {/* 프리셋 크기 버튼 */}
                  <div className="space-y-2">
                    <Label className="text-xs flex items-center gap-2">
                      <Square className="w-3 h-3" />
                      빠른 크기 조절
                    </Label>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onPresetScale(layer.id, 0.6)}
                        className="flex-1 text-xs h-7"
                      >
                        <Minimize className="w-3 h-3 mr-1" />
                        작게
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onPresetScale(layer.id, 1.0)}
                        className="flex-1 text-xs h-7"
                      >
                        <Square className="w-3 h-3 mr-1" />
                        보통
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onPresetScale(layer.id, 1.4)}
                        className="flex-1 text-xs h-7"
                      >
                        <Maximize className="w-3 h-3 mr-1" />
                        크게
                      </Button>
                    </div>
                  </div>

                  {/* 크기 조절 */}
                  <div className="space-y-2">
                    <Label className="text-xs flex items-center gap-2">
                      <Move3D className="w-3 h-3" />
                      세밀한 크기: {Math.round((layer.scale || 1) * 100)}%
                    </Label>
                    <Slider
                      value={[layer.scale || 1]}
                      onValueChange={(value) => onScaleChange(layer.id, value)}
                      min={0.2}
                      max={2.0}
                      step={0.05}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>20%</span>
                      <span>100%</span>
                      <span>200%</span>
                    </div>
                  </div>

                  {/* 위치 조절 */}
                  <div className="space-y-2">
                    <Label className="text-xs flex items-center gap-2">
                      <MousePointer className="w-3 h-3" />
                      가로 위치: {(layer.x || 0) > 0 ? '+' : ''}{layer.x || 0}px
                    </Label>
                    <Slider
                      value={[layer.x || 0]}
                      onValueChange={(value) => onPositionChange(layer.id, 'x', value)}
                      min={-100}
                      max={100}
                      step={5}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>왼쪽</span>
                      <span>가운데</span>
                      <span>오른쪽</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs flex items-center gap-2">
                      <MousePointer className="w-3 h-3" />
                      세로 위치: {(layer.y || 0) > 0 ? '+' : ''}{layer.y || 0}px
                    </Label>
                    <Slider
                      value={[layer.y || 0]}
                      onValueChange={(value) => onPositionChange(layer.id, 'y', value)}
                      min={-100}
                      max={100}
                      step={5}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>위</span>
                      <span>가운데</span>
                      <span>아래</span>
                    </div>
                  </div>

                  {/* 회전 조절 */}
                  <div className="space-y-2">
                    <Label className="text-xs flex items-center gap-2">
                      <RotateCw className="w-3 h-3" />
                      회전: {layer.rotation || 0}°
                    </Label>
                    <Slider
                      value={[layer.rotation || 0]}
                      onValueChange={(value) => onRotationChange(layer.id, value)}
                      min={-180}
                      max={180}
                      step={15}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>-180°</span>
                      <span>0°</span>
                      <span>180°</span>
                    </div>
                  </div>

                  {/* 투명도 조절 */}
                  <div className="space-y-2">
                    <Label className="text-xs flex items-center gap-2">
                      <Eye className="w-3 h-3" />
                      투명도: {Math.round(layer.opacity || 100)}%
                    </Label>
                    <Slider
                      value={[layer.opacity || 100]}
                      onValueChange={(value) => onOpacityChange(layer.id, value)}
                      min={10}
                      max={100}
                      step={5}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>10%</span>
                      <span>50%</span>
                      <span>100%</span>
                    </div>
                  </div>

                  <div className="text-xs text-purple-600 bg-purple-100 p-2 rounded">
                    💡 팁: 슬라이더를 드래그하여 실시간으로 아이템을 조절할 수 있습니다!
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}