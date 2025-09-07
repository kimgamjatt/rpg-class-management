import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Cloud,
  CloudOff,
  Folder,
  Image,
  Download,
  RefreshCw,
  Settings,
  CheckCircle,
  AlertCircle,
  Plus,
  Search,
  Filter,
  Upload,
  Link2,
  FolderOpen,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { oneDriveService, OneDriveImage, OneDriveConfig } from './OneDriveImageService';
import { CharacterItem } from './CharacterAvatar';
import { useClass } from './ClassContextFixed';

export function OneDriveImageManager() {
  const { updateTeacherData } = useClass();
  const [config, setConfig] = useState<OneDriveConfig>(oneDriveService.getConfig());
  const [images, setImages] = useState<OneDriveImage[]>([]);
  const [filteredImages, setFilteredImages] = useState<OneDriveImage[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const [addingItems, setAddingItems] = useState<Set<string>>(new Set());
  
  // 설정 폼 상태
  const [configForm, setConfigForm] = useState({
    sharedFolderUrl: config.sharedFolderUrl
  });

  // 컴포넌트 마운트 시 이미지 로드
  useEffect(() => {
    if (config.isConfigured) {
      loadImages();
    }
  }, [config.isConfigured]);

  // 필터링
  useEffect(() => {
    let filtered = images;
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(img => img.category === selectedCategory);
    }
    
    if (searchQuery.trim()) {
      filtered = filtered.filter(img => 
        img.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredImages(filtered);
  }, [images, selectedCategory, searchQuery]);

  // 원드라이브 설정 저장
  const saveConfiguration = () => {
    if (!configForm.sharedFolderUrl.trim()) {
      toast.error('원드라이브 폴더 URL을 입력해주세요');
      return;
    }

    const newConfig = {
      sharedFolderUrl: configForm.sharedFolderUrl.trim(),
      isConfigured: true
    };

    oneDriveService.saveConfig(newConfig);
    setConfig(newConfig);
    setIsConfigDialogOpen(false);
    toast.success('원드라이브 설정이 저장되었습니다!');
    
    // 설정 저장 후 이미지 로드
    loadImages();
  };

  // 이미지 목록 로드
  const loadImages = async () => {
    setIsLoading(true);
    try {
      const imageList = await oneDriveService.fetchImagesFromFolder();
      setImages(imageList);
      toast.success(`${imageList.length}개의 이미지를 발견했습니다!`);
    } catch (error) {
      toast.error('이미지를 불러오는데 실패했습니다');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // 이미지를 캐릭터 아이템으로 변환
  const convertToCharacterItem = (image: OneDriveImage): CharacterItem => {
    const metadata = oneDriveService.extractImageMetadata(image.name);
    const layer = getLayerByType(image.category as CharacterItem['type']);
    
    return {
      id: `onedrive_${image.id}`,
      name: metadata.name,
      type: image.category as CharacterItem['type'],
      imageUrl: image.downloadUrl,
      price: metadata.price,
      currency: 'diamond', // 모든 아이템을 다이아몬드로 판매
      layer,
      rarity: metadata.rarity as CharacterItem['rarity'],
      description: `원드라이브에서 가져온 ${metadata.name}`
    };
  };

  // 타입별 레이어 설정
  const getLayerByType = (type: CharacterItem['type']): number => {
    const layers = {
      background: 1,
      face: 5,
      hair: 10,
      clothes: 15,
      accessory: 20
    };
    return layers[type] || 10;
  };

  // 선택한 이미지들을 아이템으로 추가
  const addSelectedAsItems = async (selectedImages: OneDriveImage[]) => {
    const imageIds = selectedImages.map(img => img.id);
    setAddingItems(new Set(imageIds));

    try {
      const newItems = selectedImages.map(convertToCharacterItem);
      
      // CharacterItemManager의 아이템 목록에 추가하기 위해 이벤트 발생
      const event = new CustomEvent('addCharacterItems', { 
        detail: newItems 
      });
      window.dispatchEvent(event);
      
      toast.success(`${newItems.length}개의 아이템이 상점에 추가되었습니다!`);
    } catch (error) {
      toast.error('아이템 추가 중 오류가 발생했습니다.');
      console.error(error);
    } finally {
      setAddingItems(new Set());
    }
  };

  // 카테고리별 통계
  const categoryStats = images.reduce((acc, img) => {
    acc[img.category] = (acc[img.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categories = [
    { id: 'all', name: '전체', count: images.length },
    { id: 'hair', name: '헤어', count: categoryStats.hair || 0 },
    { id: 'face', name: '얼굴', count: categoryStats.face || 0 },
    { id: 'clothes', name: '의상', count: categoryStats.clothes || 0 },
    { id: 'shoes', name: '신발', count: categoryStats.shoes || 0 },
    { id: 'accessory', name: '액세서리', count: categoryStats.accessory || 0 },
    { id: 'pet', name: '펫', count: categoryStats.pet || 0 },
    { id: 'misc', name: '기타', count: categoryStats.misc || 0 }
  ];

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <Card className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Cloud className="w-6 h-6" />
                원드라이브 이미지 관리 ☁️
              </h2>
              <p className="text-blue-100">
                원드라이브 폴더에서 이미지를 가져와 캐릭터 아이템으로 만들어보세요
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">
                {config.isConfigured ? '✅' : '⚙️'}
              </div>
              <div className="text-sm text-blue-100">
                {config.isConfigured ? '연결됨' : '설정 필요'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 사이드바 - 설정 및 카테고리 */}
        <div className="space-y-4">
          {/* 원드라이브 설정 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <Settings className="w-5 h-5" />
                원드라이브 설정
              </CardTitle>
            </CardHeader>
            <CardContent>
              {config.isConfigured ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-green-700">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">연결됨</span>
                  </div>
                  <div className="text-xs text-gray-600 break-all">
                    {config.sharedFolderUrl}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      onClick={loadImages}
                      disabled={isLoading}
                      className="flex-1 bg-blue-500 hover:bg-blue-600"
                    >
                      {isLoading ? (
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3 h-3 mr-1" />
                      )}
                      새로고침
                    </Button>
                    <Dialog open={isConfigDialogOpen} onOpenChange={setIsConfigDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline">
                          <Settings className="w-3 h-3" />
                        </Button>
                      </DialogTrigger>
                    </Dialog>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-orange-700">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-sm">설정 필요</span>
                  </div>
                  <Dialog open={isConfigDialogOpen} onOpenChange={setIsConfigDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="w-full bg-blue-500 hover:bg-blue-600">
                        <Link2 className="w-3 h-3 mr-1" />
                        연결하기
                      </Button>
                    </DialogTrigger>
                  </Dialog>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 설정 다이얼로그 */}
          <Dialog open={isConfigDialogOpen} onOpenChange={setIsConfigDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>원드라이브 폴더 연결</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-800 mb-2">📁 폴더 구조 안내</h4>
                  <div className="text-sm text-blue-700 space-y-1">
                    <p>다음과 같은 폴더 구조로 이미지를 정리해주세요:</p>
                    <div className="bg-white p-2 rounded font-mono text-xs">
                      📁 캐릭터이미지/<br/>
                      ├── 📁 hair/ (헤어 이미지)<br/>
                      ├── 📁 face/ (얼굴 이미지)<br/>
                      ├── 📁 clothes/ (의상 이미지)<br/>
                      ├── 📁 shoes/ (신발 이미지)<br/>
                      ├── 📁 accessory/ (액세서리)<br/>
                      └── 📁 pet/ (펫 이미지)
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="folderUrl">원드라이브 공유 폴더 URL</Label>
                  <Input
                    id="folderUrl"
                    value={configForm.sharedFolderUrl}
                    onChange={(e) => setConfigForm(prev => ({ 
                      ...prev, 
                      sharedFolderUrl: e.target.value 
                    }))}
                    placeholder="https://1drv.ms/f/s!..."
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    원드라이브에서 폴더를 우클릭 → 공유 → 링크 복사
                  </p>
                </div>

                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-yellow-800 mb-2">💡 파일명 규칙 (선택사항)</h4>
                  <div className="text-sm text-yellow-700 space-y-1">
                    <p>• <code>rare_아이템명.png</code> - 희귀 등급</p>
                    <p>• <code>epic_아이템명.png</code> - 영웅 등급</p>
                    <p>• <code>legendary_아이템명.png</code> - 전설 등급</p>
                    <p>• <code>아이템명.png</code> - 일반 등급</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsConfigDialogOpen(false)}>
                  취소
                </Button>
                <Button onClick={saveConfiguration} className="bg-blue-500 hover:bg-blue-600">
                  <Cloud className="w-4 h-4 mr-2" />
                  연결하기
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* 카테고리 필터 */}
          {config.isConfigured && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-800">
                  <Filter className="w-5 h-5" />
                  카테고리
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {categories.map(category => (
                    <Button
                      key={category.id}
                      variant={selectedCategory === category.id ? "default" : "ghost"}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`w-full justify-between ${
                        selectedCategory === category.id 
                          ? 'bg-purple-500 hover:bg-purple-600 text-white'
                          : 'text-purple-700 hover:bg-purple-50'
                      }`}
                    >
                      <span>{category.name}</span>
                      <Badge variant="outline" className={
                        selectedCategory === category.id 
                          ? 'border-white text-white' 
                          : 'border-purple-200 text-purple-700'
                      }>
                        {category.count}
                      </Badge>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* 메인 컨텐츠 */}
        <div className="lg:col-span-3 space-y-4">
          {config.isConfigured ? (
            <>
              {/* 검색 및 액션 */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <Input
                        placeholder="이미지 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <Button 
                      onClick={() => addSelectedAsItems(filteredImages)}
                      disabled={filteredImages.length === 0 || addingItems.size > 0}
                      className="bg-green-500 hover:bg-green-600"
                    >
                      {addingItems.size > 0 ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          추가 중...
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-2" />
                          모두 아이템으로 추가 ({filteredImages.length})
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* 이미지 그리드 */}
              {isLoading ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">이미지 로딩 중...</h3>
                    <p className="text-gray-500">원드라이브에서 이미지를 가져오고 있습니다</p>
                  </CardContent>
                </Card>
              ) : filteredImages.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredImages.map(image => {
                    const metadata = oneDriveService.extractImageMetadata(image.name);
                    
                    return (
                      <Card key={image.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105 group">
                        <CardContent className="p-4">
                          <div className="text-center mb-3">
                            <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-2 overflow-hidden relative group-hover:shadow-md transition-shadow">
                              {image.downloadUrl ? (
                                <>
                                  <img 
                                    src={image.downloadUrl}
                                    alt={image.name}
                                    className="w-full h-full object-cover rounded-lg transition-opacity duration-200"
                                    onLoad={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.style.opacity = '1';
                                    }}
                                    onError={(e) => {
                                      // 이미지 로드 실패 시 아이콘으로 대체
                                      const target = e.target as HTMLImageElement;
                                      target.style.display = 'none';
                                      const parent = target.parentElement;
                                      if (parent) {
                                        const fallback = parent.querySelector('.fallback-icon') as HTMLElement;
                                        if (fallback) fallback.style.display = 'flex';
                                      }
                                    }}
                                    style={{opacity: '0'}}
                                  />
                                  <div className="fallback-icon absolute inset-0 w-full h-full flex items-center justify-center bg-gray-100 rounded-lg" style={{display: 'none'}}>
                                    <Image className="w-8 h-8 text-gray-400" />
                                  </div>
                                </>
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Image className="w-8 h-8 text-gray-400" />
                                </div>
                              )}
                            </div>
                            <div className="text-xs text-gray-500 truncate" title={image.name}>
                              {image.name}
                            </div>
                          </div>

                          <div className="text-center">
                            <h3 className="font-semibold text-purple-900 mb-1">{metadata.name}</h3>
                            <Badge className={getRarityBadgeClass(metadata.rarity)}>
                              {getRarityName(metadata.rarity)}
                            </Badge>
                          </div>

                          <div className="mt-3 text-sm text-gray-600">
                            <div className="flex items-center justify-between">
                              <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                                {getCategoryName(image.category)}
                              </span>
                              <span className="text-xs text-gray-500">
                                {formatFileSize(image.size)}
                              </span>
                            </div>
                          </div>

                          <Button 
                            size="sm" 
                            className="w-full mt-3 bg-purple-500 hover:bg-purple-600"
                            onClick={() => addSelectedAsItems([image])}
                            disabled={addingItems.has(image.id)}
                          >
                            {addingItems.has(image.id) ? (
                              <>
                                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                추가 중...
                              </>
                            ) : (
                              <>
                                <Plus className="w-3 h-3 mr-1" />
                                아이템으로 추가
                              </>
                            )}
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <FolderOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">이미지가 없습니다</h3>
                    <p className="text-gray-500">원드라이브 폴더에 이미지를 추가하고 새로고침해보세요</p>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <CloudOff className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">원드라이브 연결이 필요합니다</h3>
                <p className="text-gray-500 mb-4">원드라이브 폴더를 연결하여 이미지를 가져와보세요</p>
                <Button onClick={() => setIsConfigDialogOpen(true)} className="bg-blue-500 hover:bg-blue-600">
                  <Link2 className="w-4 h-4 mr-2" />
                  지금 연결하기
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

// 헬퍼 함수들
function getRarityBadgeClass(rarity: string): string {
  switch (rarity) {
    case 'common': return 'bg-gray-100 text-gray-800 border-gray-300';
    case 'rare': return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'epic': return 'bg-purple-100 text-purple-800 border-purple-300';
    case 'legendary': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    default: return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}

function getRarityName(rarity: string): string {
  switch (rarity) {
    case 'common': return '일반';
    case 'rare': return '희귀';
    case 'epic': return '영웅';
    case 'legendary': return '전설';
    default: return '일반';
  }
}

function getCategoryName(category: string): string {
  switch (category) {
    case 'hair': return '헤어';
    case 'face': return '얼굴';
    case 'clothes': return '의상';
    case 'shoes': return '신발';
    case 'accessory': return '액세서리';
    case 'pet': return '펫';
    default: return '기타';
  }
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}