import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { ShoppingBag, Package, Trash2 } from 'lucide-react';
import { categoryConfig } from './constants';
import { AvatarLayer } from './types';
import { addItemAsLayer, removeLayer, getItemsByCategory } from './helpers';

interface ItemsPanelProps {
  ownedItems: any[];
  layers: AvatarLayer[];
  setLayers: (layers: AvatarLayer[]) => void;
  selectedLayer: string | null;
  setSelectedLayer: (layer: string | null) => void;
}

export function ItemsPanel({ 
  ownedItems, 
  layers, 
  setLayers, 
  selectedLayer, 
  setSelectedLayer 
}: ItemsPanelProps) {
  const handleAddItem = (item: any) => {
    addItemAsLayer(item, layers, setLayers);
  };

  const handleRemoveLayer = (layerId: string) => {
    removeLayer(layerId, layers, setLayers, selectedLayer, setSelectedLayer);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5" />
          보유 아이템 ({ownedItems.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {ownedItems.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>보유한 아이템이 없습니다</p>
            <p className="text-sm">상점에서 아이템을 구매해보세요</p>
          </div>
        ) : (
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all">전체</TabsTrigger>
              <TabsTrigger value="equipped">착용중</TabsTrigger>
              <TabsTrigger value="unequipped">미착용</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-4">
              <div className="space-y-4">
                {Object.entries(categoryConfig).map(([category, config]) => {
                  const categoryItems = getItemsByCategory(ownedItems, category);
                  if (categoryItems.length === 0) return null;
                  
                  const Icon = config.icon;
                  
                  return (
                    <div key={category}>
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="w-4 h-4" />
                        <span className="font-medium text-sm">{config.label}</span>
                        <Badge variant="outline" className="text-xs">
                          {categoryItems.length}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {categoryItems.map((item) => (
                          <div
                            key={item.id}
                            className="border rounded-lg p-2 cursor-pointer hover:shadow-md transition-shadow"
                            onClick={() => handleAddItem(item)}
                          >
                            <div className="aspect-square bg-gray-100 rounded-md mb-2 overflow-hidden">
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <p className="text-xs font-medium truncate">{item.name}</p>
                            <Badge className={`text-xs mt-1 ${config.color}`}>
                              {config.label}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>
            
            <TabsContent value="equipped">
              <div className="space-y-2">
                {layers.map((layer) => {
                  const config = categoryConfig[layer.category];
                  const Icon = config.icon;
                  
                  return (
                    <div
                      key={layer.id}
                      className="flex items-center gap-2 p-2 border rounded-lg"
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium flex-1 truncate">{layer.name}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveLayer(layer.id)}
                        className="h-6 w-6 p-0 text-red-500"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  );
                })}
                {layers.length === 0 && (
                  <p className="text-center text-gray-500 text-sm py-4">
                    착용중인 아이템이 없습니다
                  </p>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="unequipped">
              <div className="grid grid-cols-2 gap-2">
                {ownedItems
                  .filter(item => !layers.some(layer => layer.itemId === item.id))
                  .map((item) => {
                    const config = categoryConfig[item.category];
                    
                    return (
                      <div
                        key={item.id}
                        className="border rounded-lg p-2 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => handleAddItem(item)}
                      >
                        <div className="aspect-square bg-gray-100 rounded-md mb-2 overflow-hidden">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-xs font-medium truncate">{item.name}</p>
                        <Badge className={`text-xs mt-1 ${config.color}`}>
                          {config.label}
                        </Badge>
                      </div>
                    );
                  })}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}