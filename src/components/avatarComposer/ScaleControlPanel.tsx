import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Slider } from '../ui/slider';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Settings,
  Crown,
  User,
  Shirt,
  Sparkles,
  Heart,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Move
} from 'lucide-react';

interface Layer {
  id: string;
  name: string;
  category: 'hair' | 'face' | 'clothes' | 'shoes' | 'accessories' | 'pet';
  scale: number;
  x: number;
  y: number;
  rotation?: number;
  opacity?: number;
  imageUrl?: string;
}

interface ScaleControlPanelProps {
  selectedLayerId: string | null;
  layers: Layer[];
  onScaleUp: (layerId: string) => void;
  onScaleDown: (layerId: string) => void;
  onResetScale: (layerId: string) => void;
  onSliderScaleChange?: (layerId: string, scale: number) => void;
  onMoveLayer?: (direction: 'up' | 'down' | 'left' | 'right', amount?: number) => void;
  isVisible?: boolean;
}

export function ScaleControlPanel({
  selectedLayerId,
  layers,
  onScaleUp,
  onScaleDown,
  onResetScale,
  onSliderScaleChange,
  onMoveLayer,
  isVisible = true
}: ScaleControlPanelProps) {
  const selectedLayer = selectedLayerId ? layers.find(layer => layer.id === selectedLayerId) : null;
  
  // 카테고리 아이콘 설정
  const categoryIcons = {
    hair: Crown,
    face: User,
    clothes: Shirt,
    shoes: Settings,
    accessories: Sparkles,
    pet: Heart
  };

  const categoryColors = {
    hair: 'bg-purple-100 text-purple-800',
    face: 'bg-green-100 text-green-800',
    clothes: 'bg-pink-100 text-pink-800',
    shoes: 'bg-blue-100 text-blue-800',
    accessories: 'bg-yellow-100 text-yellow-800',
    pet: 'bg-red-100 text-red-800'
  };

  const handleSliderChange = (values: number[]) => {
    if (selectedLayer && onSliderScaleChange) {
      const newScale = values[0] / 100; // 슬라이더는 0-300%, 내부적으로는 0-3.0
      onSliderScaleChange(selectedLayer.id, newScale);
    }
  };

  if (!isVisible || !selectedLayer) {
    return (
      <Card className="opacity-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <ZoomIn className="w-4 h-4" />
            크기 조절
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-gray-500 py-4">
            <Settings className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm">아이템을 선택하세요</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const Icon = categoryIcons[selectedLayer.category];
  const scale = selectedLayer.scale || 1.0;
  const scalePercentage = Math.round(scale * 100);

  return (
    <Card className="border-purple-200 bg-purple-50/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <ZoomIn className="w-4 h-4 text-purple-600" />
          크기 조절
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 선택된 아이템 정보 */}
        <div className="flex items-center gap-2 p-2 bg-white rounded-lg border">
          <div className="w-8 h-8 rounded border overflow-hidden bg-white flex-shrink-0">
            {selectedLayer.imageUrl && (
              <img 
                src={selectedLayer.imageUrl} 
                alt={selectedLayer.name}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm truncate">{selectedLayer.name}</h4>
            <Badge className={`text-xs ${categoryColors[selectedLayer.category]}`}>
              <Icon className="w-3 h-3 mr-1" />
              {selectedLayer.category === 'hair' && '헤어'}
              {selectedLayer.category === 'face' && '얼굴'}
              {selectedLayer.category === 'clothes' && '의상'}
              {selectedLayer.category === 'shoes' && '신발'}
              {selectedLayer.category === 'accessories' && '악세서리'}
              {selectedLayer.category === 'pet' && '펫'}
            </Badge>
          </div>
        </div>

        {/* 현재 크기 표시 */}
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-900">
            {scalePercentage}%
          </div>
          <div className="text-xs text-purple-600">
            현재 크기
          </div>
        </div>

        {/* 크기 조절 슬라이더 (옵션) */}
        {onSliderScaleChange && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>20%</span>
              <span>100%</span>
              <span>300%</span>
            </div>
            <Slider
              value={[scalePercentage]}
              onValueChange={handleSliderChange}
              min={20}
              max={300}
              step={1}
              className="w-full"
            />
          </div>
        )}

        {/* 크기 조절 버튼들 */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onScaleDown(selectedLayer.id)}
            disabled={scale <= 0.25}
            className="flex items-center gap-1"
          >
            <ZoomOut className="w-3 h-3" />
            축소
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onScaleUp(selectedLayer.id)}
            disabled={scale >= 2.95}
            className="flex items-center gap-1"
          >
            <ZoomIn className="w-3 h-3" />
            확대
          </Button>
        </div>

        {/* 빠른 크기 설정 버튼 */}
        <div className="grid grid-cols-3 gap-1">
          {[0.5, 1.0, 1.5].map((targetScale) => (
            <Button
              key={targetScale}
              size="sm"
              variant={Math.abs(scale - targetScale) < 0.1 ? "default" : "outline"}
              onClick={() => onSliderScaleChange ? onSliderScaleChange(selectedLayer.id, targetScale) : onResetScale(selectedLayer.id)}
              className="text-xs"
            >
              {targetScale * 100}%
            </Button>
          ))}
        </div>

        {/* 방향키 위치 조절 */}
        {onMoveLayer && (
          <div className="space-y-3 border-t pt-3">
            <div className="flex items-center gap-2 text-sm font-medium text-purple-900">
              <Move className="w-4 h-4" />
              위치 조절
            </div>
            
            {/* 현재 위치 표시 */}
            <div className="text-center text-sm">
              <div className="text-purple-900">
                X: {Math.round(selectedLayer.x)}, Y: {Math.round(selectedLayer.y)}
              </div>
              <div className="text-xs text-purple-600">현재 위치</div>
            </div>
            
            {/* 방향키 그리드 */}
            <div className="grid grid-cols-3 gap-1 w-fit mx-auto">
              {/* 첫 번째 행 - 위쪽 버튼 */}
              <div></div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onMoveLayer('up', 5)}
                className="w-8 h-8 p-0"
                title="위로 이동 (↑키)"
              >
                <ArrowUp className="w-3 h-3" />
              </Button>
              <div></div>
              
              {/* 두 번째 행 - 왼쪽, 가운데, 오른쪽 버튼 */}
              <Button
                size="sm"
                variant="outline"
                onClick={() => onMoveLayer('left', 5)}
                className="w-8 h-8 p-0"
                title="왼쪽으로 이동 (←키)"
              >
                <ArrowLeft className="w-3 h-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  // 중앙 위치로 이동 (0, 0)
                  if (onSliderScaleChange) {
                    // 위치를 직접 변경할 방법이 없으므로 여러 번 이동으로 중앙에 맞춤
                    const currentX = selectedLayer.x;
                    const currentY = selectedLayer.y;
                    if (currentX > 0) onMoveLayer('left', Math.abs(currentX));
                    else if (currentX < 0) onMoveLayer('right', Math.abs(currentX));
                    if (currentY > 0) onMoveLayer('up', Math.abs(currentY));
                    else if (currentY < 0) onMoveLayer('down', Math.abs(currentY));
                  }
                }}
                className="w-8 h-8 p-0"
                title="중앙으로 이동"
              >
                <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onMoveLayer('right', 5)}
                className="w-8 h-8 p-0"
                title="오른쪽으로 이동 (→키)"
              >
                <ArrowRight className="w-3 h-3" />
              </Button>
              
              {/* 세 번째 행 - 아래쪽 버튼 */}
              <div></div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onMoveLayer('down', 5)}
                className="w-8 h-8 p-0"
                title="아래로 이동 (↓키)"
              >
                <ArrowDown className="w-3 h-3" />
              </Button>
              <div></div>
            </div>
            
            {/* 빠른 이동 버튼 */}
            <div className="grid grid-cols-2 gap-1 text-xs">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  // 정밀 이동은 현재 방향키의 1/5 크기로 설정
                  onMoveLayer('up', 1);
                }}
                className="h-6 text-xs"
                title="정밀 이동 (Shift + 방향키)"
              >
                정밀 (1px)
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  // 빠른 이동은 현재 방향키의 2배 크기로 설정
                  onMoveLayer('up', 10);
                }}
                className="h-6 text-xs"
                title="빠른 이동 (Ctrl + 방향키)"
              >
                빠름 (10px)
              </Button>
            </div>
          </div>
        )}

        {/* 리셋 버튼 */}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onResetScale(selectedLayer.id)}
          className="w-full flex items-center gap-1 text-purple-600 hover:text-purple-700"
        >
          <RotateCcw className="w-3 h-3" />
          기본 크기로 리셋
        </Button>

        {/* 정보 */}
        <div className="text-xs text-purple-600 bg-purple-100 p-2 rounded space-y-1">
          <div><strong>💡 조작 방법:</strong></div>
          <div>• 드래그: 마우스로 직접 이동</div>
          <div>• 방향키: 키보드로 정확한 위치 조절</div>
          <div>• Shift + 방향키: 정밀 이동 (1px)</div>
          <div>• Ctrl + 방향키: 빠른 이동 (10px)</div>
          <div>• +/- 키: 크기 조절, 0 키: 크기 리셋</div>
        </div>
      </CardContent>
    </Card>
  );
}