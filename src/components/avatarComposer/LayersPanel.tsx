import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Slider } from '../ui/slider';
import { Label } from '../ui/label';
import { Settings, Layers, ArrowUp, ArrowDown, Trash2, Move3D, Eye, RotateCw, MousePointer, Maximize, Minimize, Square } from 'lucide-react';
import { categoryConfig } from './constants';
import { AvatarLayer } from './types';
import { moveLayer, removeLayer } from './helpers';

interface LayersPanelProps {
  layers: AvatarLayer[];
  setLayers: (layers: AvatarLayer[]) => void;
  selectedLayer: string | null;
  setSelectedLayer: (layer: string | null) => void;
}

export function LayersPanel({ 
  layers, 
  setLayers, 
  selectedLayer, 
  setSelectedLayer 
}: LayersPanelProps) {
  const handleMoveLayer = (layerId: string, direction: 'up' | 'down') => {
    moveLayer(layerId, direction, layers, setLayers);
  };

  const handleRemoveLayer = (layerId: string) => {
    removeLayer(layerId, layers, setLayers, selectedLayer, setSelectedLayer);
  };

  const handleScaleChange = (layerId: string, newScale: number[]) => {
    const updatedLayers = layers.map(layer => 
      layer.id === layerId 
        ? { ...layer, scale: newScale[0] }
        : layer
    );
    setLayers(updatedLayers);
  };

  const handleOpacityChange = (layerId: string, newOpacity: number[]) => {
    const updatedLayers = layers.map(layer => 
      layer.id === layerId 
        ? { ...layer, opacity: newOpacity[0] }
        : layer
    );
    setLayers(updatedLayers);
  };

  const handlePositionChange = (layerId: string, axis: 'x' | 'y', newValue: number[]) => {
    const updatedLayers = layers.map(layer => 
      layer.id === layerId 
        ? { ...layer, [axis]: newValue[0] }
        : layer
    );
    setLayers(updatedLayers);
  };

  const handleRotationChange = (layerId: string, newRotation: number[]) => {
    const updatedLayers = layers.map(layer => 
      layer.id === layerId 
        ? { ...layer, rotation: newRotation[0] }
        : layer
    );
    setLayers(updatedLayers);
  };

  const handlePresetScale = (layerId: string, presetScale: number) => {
    const updatedLayers = layers.map(layer => 
      layer.id === layerId 
        ? { ...layer, scale: presetScale }
        : layer
    );
    setLayers(updatedLayers);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          착용 중인 아이템
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
        {layers.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <Layers className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p>착용중인 아이템이 없습니다</p>
            <p className="text-sm">아이템을 선택해보세요</p>
          </div>
        ) : (
          layers
            .sort((a, b) => b.zIndex - a.zIndex)
            .map((layer) => {
              const config = categoryConfig[layer.category];
              const Icon = config.icon;
              
              return (
                <div
                  key={layer.id}
                  className={`p-3 border rounded-lg transition-all cursor-pointer ${
                    selectedLayer === layer.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedLayer(selectedLayer === layer.id ? null : layer.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium truncate">{layer.name}</span>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveLayer(layer.id, 'up');
                        }}
                        className="h-6 w-6 p-0"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveLayer(layer.id, 'down');
                        }}
                        className="h-6 w-6 p-0"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveLayer(layer.id);
                        }}
                        className="h-6 w-6 p-0 text-red-500"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={`text-xs ${config.color}`}>
                      {config.label}
                    </Badge>
                    {selectedLayer === layer.id && (
                      <Badge variant="outline" className="text-xs flex items-center gap-1">
                        <Move3D className="w-3 h-3" />
                        편집 중
                      </Badge>
                    )}
                  </div>

                  {/* 선택된 레이어의 상세 조절 패널 */}
                  {selectedLayer === layer.id && (
                    <div className="mt-3 space-y-4 p-3 bg-blue-50 rounded border border-blue-200">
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
                            onClick={() => handlePresetScale(layer.id, 0.6)}
                            className="flex-1 text-xs h-7"
                          >
                            <Minimize className="w-3 h-3 mr-1" />
                            작게
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePresetScale(layer.id, 1.0)}
                            className="flex-1 text-xs h-7"
                          >
                            <Square className="w-3 h-3 mr-1" />
                            보통
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePresetScale(layer.id, 1.4)}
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
                          세밀한 크기: {Math.round(layer.scale * 100)}%
                        </Label>
                        <Slider
                          value={[layer.scale]}
                          onValueChange={(value) => handleScaleChange(layer.id, value)}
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
                          가로 위치: {layer.x > 0 ? '+' : ''}{layer.x}px
                        </Label>
                        <Slider
                          value={[layer.x]}
                          onValueChange={(value) => handlePositionChange(layer.id, 'x', value)}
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
                          세로 위치: {layer.y > 0 ? '+' : ''}{layer.y}px
                        </Label>
                        <Slider
                          value={[layer.y]}
                          onValueChange={(value) => handlePositionChange(layer.id, 'y', value)}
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
                          회전: {layer.rotation}°
                        </Label>
                        <Slider
                          value={[layer.rotation]}
                          onValueChange={(value) => handleRotationChange(layer.id, value)}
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
                          투명도: {Math.round(layer.opacity)}%
                        </Label>
                        <Slider
                          value={[layer.opacity]}
                          onValueChange={(value) => handleOpacityChange(layer.id, value)}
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

                      <div className="text-xs text-blue-600 bg-blue-100 p-2 rounded">
                        💡 팁: 슬라이더를 드래그하여 실시간으로 아이템을 조절할 수 있습니다!
                      </div>
                    </div>
                  )}
                </div>
              );
            })
        )}
      </CardContent>
    </Card>
  );
}