import { useState, useEffect, useRef } from 'react';
import baseCharacterImage from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';
import { useResponsiveCanvas } from './avatarComposer/useResponsiveCanvas';
import { useDraggableCanvas } from './avatarComposer/useDraggableCanvas';
import { useBaseCharacterLoader } from './avatarComposer/useBaseCharacterLoader';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from 'sonner@2.0.3';
import { 
  User,
  ArrowLeft,
  Eye,
  Trash2,
  Download,
  Save,
  Move,
  Package,
  History,
  Crown,
  Shirt,
  Sparkles,
  Heart,
  Settings,
  RotateCcw,
  CheckCircle,
  PlayCircle
} from 'lucide-react';
import { useClass } from './ClassContextFixed';

interface StudentItem {
  id: string;
  name: string;
  category: 'hair' | 'face' | 'clothes' | 'shoes' | 'accessories' | 'pet';
  price: number;
  imageUrl: string;
  description: string;
  seasonId?: string | null;
  teacherScale?: number; // 교사가 설정한 고정 크기
  scale?: number;
  opacity?: number;
  x?: number;
  y?: number;
  rotation?: number;
  isPreviewMode?: boolean;
}

interface AvatarComposition {
  id: string;
  name: string;
  timestamp: number;
  layers: StudentItem[];
  preview: string;
}

interface StudentAvatarComposerDraggableProps {
  student: any;
  onBack: () => void;
}

export function StudentAvatarComposerDraggable({ student, onBack }: StudentAvatarComposerDraggableProps) {
  const [layers, setLayers] = useState<StudentItem[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [composedImage, setComposedImage] = useState<string | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [baseCharacter, setBaseCharacter] = useState<string | null>(null);
  const [ownedItems, setOwnedItems] = useState<StudentItem[]>([]);
  const [forceUpdate, setForceUpdate] = useState(0);
  
  // 반응형 캔버스 크기
  const canvasSize = useResponsiveCanvas();
  
  // 기본 캐릭터 이미지 로더
  const baseCharacterLoader = useBaseCharacterLoader();

  // 드래그 기능 완전 비활성화 (학생 모드 - 교사가 설정한 위치 고정)
  const draggableCanvas = useDraggableCanvas(
    layers,
    setLayers,
    canvasSize,
    false, // 학생 모드 (크기 조절 비활성화)
    true // 위치 이동도 비활성화
  );

  // 아바타 저장 관리
  const [savedAvatars, setSavedAvatars] = useState<AvatarComposition[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [avatarName, setAvatarName] = useState('');

  // 저장된 아바타 적용하기 (학생의 대표 아바타로 설정)
  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const [applyingAvatar, setApplyingAvatar] = useState<AvatarComposition | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const compositeCanvasRef = useRef<HTMLCanvasElement>(null);
  
  const { students, avatarShopItems, updateStudentData } = useClass();

  // 카테고리 설정
  const categoryConfig = {
    hair: { color: 'bg-purple-100 text-purple-800', icon: Crown, label: '헤어' },
    face: { color: 'bg-green-100 text-green-800', icon: User, label: '얼굴' },
    clothes: { color: 'bg-pink-100 text-pink-800', icon: Shirt, label: '의상' },
    shoes: { color: 'bg-blue-100 text-blue-800', icon: Settings, label: '신발' },
    accessories: { color: 'bg-yellow-100 text-yellow-800', icon: Sparkles, label: '악세서리' },
    pet: { color: 'bg-red-100 text-red-800', icon: Heart, label: '펫' }
  };

  // 아이템 지급 완료 이벤트 리스너
  useEffect(() => {
    const handleItemGiftCompleted = () => {
      console.log('🎁 아바타 조합기 - 아이템 지급 완료 이벤트 수신');
      setForceUpdate(prev => prev + 1);
    };

    window.addEventListener('itemGiftCompleted', handleItemGiftCompleted);
    return () => {
      window.removeEventListener('itemGiftCompleted', handleItemGiftCompleted);
    };
  }, []);

  // 학생 데이터 로드 - 아이템 보존 시스템 (개선된 버전)
  useEffect(() => {
    if (student) {
      const currentStudent = students.find(s => s.id === student.id);
      if (currentStudent) {
        console.log('🔄 학생 아바타 조합기 데이터 로드:', {
          studentId: student.id,
          studentName: student.name,
          ownedItemIds: currentStudent.personalData?.ownedCharacterItems?.length || 0,
          avatarShopItemsCount: avatarShopItems.length,
          forceUpdate
        });
        
        // 학생이 소유한 아이템 ID들
        const ownedItemIds = currentStudent.personalData?.ownedCharacterItems || [];
        
        console.log('📝 현재 소유 아이템 ID들:', ownedItemIds);
        
        // 완전 새로고침 방식 - 기존 아이템들을 모두 다시 로드
        const allOwnedItems: StudentItem[] = [];
        
        // 아바타 상점 아이템들에서 소유한 아이템 찾기
        avatarShopItems.forEach(shopItem => {
          if (ownedItemIds.includes(shopItem.id)) {
            const studentItem: StudentItem = {
              ...shopItem,
              teacherScale: shopItem.teacherScale || 1.0,
              teacherPosition: shopItem.fixedPosition || { x: 0, y: 0 },
              scale: shopItem.teacherScale || 1.0,
              opacity: 100,
              x: (shopItem.fixedPosition?.x) || 0,
              y: (shopItem.fixedPosition?.y) || 0,
              rotation: 0,
              isPreviewMode: false
            };
            allOwnedItems.push(studentItem);
            console.log('✅ 아이템 매칭:', {
              id: shopItem.id,
              name: shopItem.name,
              category: shopItem.category
            });
          }
        });
        
        // 모든 소유 아이템을 새로 설정
        setOwnedItems(allOwnedItems);
        
        // 저장된 아바타 조합들 로드
        const savedCompositions = currentStudent.personalData?.savedAvatars || [];
        setSavedAvatars(savedCompositions);
        
        console.log('📊 최종 보유 아이템 상태:', {
          totalOwnedItemIds: ownedItemIds.length,
          foundItems: allOwnedItems.length,
          itemNames: allOwnedItems.map(item => item.name),
          savedAvatars: savedCompositions.length
        });
        
        // 찾지 못한 아이템이 있는지 확인
        const missingItems = ownedItemIds.filter(id => 
          !avatarShopItems.some(shopItem => shopItem.id === id)
        );
        if (missingItems.length > 0) {
          console.warn('⚠️ 아바타 상점에서 찾을 수 없는 아이템들:', missingItems);
        }
      }
    }
  }, [student, students, avatarShopItems, forceUpdate]);

  // 기본 캐릭터 이미지 로드
  useEffect(() => {
    setBaseCharacter(baseCharacterImage);
  }, []);

  // 아이템을 미리보기에 추가 (교사 설정 크기 및 위치로 고정)
  const addToPreview = (item: StudentItem) => {
    // 같은 카테고리의 아이템 제거
    setLayers(prev => prev.filter(layer => layer.category !== item.category));
    
    // 교사가 설정한 고정 위치와 크기 적용
    const teacherFixedX = item.fixedPosition?.x ?? 0;
    const teacherFixedY = item.fixedPosition?.y ?? 0;
    const teacherFixedScale = item.teacherScale ?? 1.0;
    
    const previewItem = { 
      ...item, 
      isPreviewMode: true,
      scale: teacherFixedScale, // 교사가 설정한 크기로 고정
      teacherScale: teacherFixedScale, // 교사 설정 크기 보존
      opacity: 100,
      x: teacherFixedX, // 교사가 설정한 X 위치로 고정
      y: teacherFixedY, // 교사가 설정한 Y 위치로 고정
      rotation: 0,
      // 교사가 설정한 고정 위치 정보도 보존
      fixedPosition: item.fixedPosition
    };
    setLayers(prev => [...prev, previewItem]);
    
    // 추가된 아이템을 자동으로 선택
    setSelectedLayer(previewItem.id);
    draggableCanvas.setSelectedLayerId(previewItem.id);
    
    console.log(`착용한 아이템 정보:`, {
      name: item.name,
      teacherScale: teacherFixedScale,
      fixedPosition: { x: teacherFixedX, y: teacherFixedY }
    });
    
    toast.success(`${item.name}을(를) 착용했습니다! 교사가 설정한 위치에서 시작됩니다.`);
  };

  // 미리보기에서 아이템 제거
  const removeFromPreview = (itemId: string) => {
    setLayers(prev => prev.filter(layer => layer.id !== itemId));
    if (selectedLayer === itemId) {
      setSelectedLayer(null);
      draggableCanvas.setSelectedLayerId(null);
    }
    toast.success('아이템을 해제했습니다.');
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
      for (const layer of layers) {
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
          
          // 교사가 설정한 크기 사용 (학생은 크기 변경 불가) - 85%로 확대
          const baseScale = Math.min(canvas.width * 0.85 / img.naturalWidth, canvas.height * 0.85 / img.naturalHeight);
          const itemScale = layer.teacherScale || 1.0; // 항상 교사가 설정한 크기 사용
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
      
    } catch (error) {
      console.error('아바타 조합 오류:', error);
      toast.error('아바타 조합 중 오류가 발생했습니다.');
    } finally {
      setIsComposing(false);
    }
  };

  // 아바타 저장
  const handleSaveAvatar = async () => {
    if (!composedImage) {
      toast.error('먼저 아바타를 조합해주세요.');
      return;
    }

    if (!avatarName.trim()) {
      toast.error('아바타 이름을 입력해주세요.');
      return;
    }

    try {
      console.log('아바타 저장 시작...', {
        studentId: student.id,
        studentName: student.name,
        currentSavedAvatars: savedAvatars.length,
        layers: layers.length
      });

      const newAvatar: AvatarComposition = {
        id: Date.now().toString(),
        name: avatarName,
        timestamp: Date.now(),
        layers: [...layers],
        preview: composedImage
      };

      const updatedAvatars = [newAvatar, ...savedAvatars.slice(0, 9)]; // 최대 10개
      setSavedAvatars(updatedAvatars);
      
      // 학생 데이터에도 저장 - 기존 소유 아이템 보존
      if (student) {
        // 현재 학생의 최신 데이터 가져오기
        const currentStudent = students.find(s => s.id === student.id);
        
        const updatedPersonalData = {
          ...student.personalData,
          // 기존 소유 아이템 목록 보존 (절대 손실되면 안됨)
          ownedCharacterItems: currentStudent?.personalData?.ownedCharacterItems || student.personalData?.ownedCharacterItems || [],
          savedAvatars: updatedAvatars,
          // 첫 번째 저장이면 현재 캐릭터로도 설정
          ...(savedAvatars.length === 0 && {
            characterImage: composedImage,
            currentAvatarId: newAvatar.id
          })
        };
        
        console.log('💾 아바타 저장 시 학생 데이터 보존:', {
          studentId: student.id,
          savedAvatarsCount: updatedAvatars.length,
          ownedItemsCount: updatedPersonalData.ownedCharacterItems.length,
          firstAvatar: updatedAvatars[0].name,
          preservedItems: updatedPersonalData.ownedCharacterItems
        });
        
        // 학생 데이터 업데이트
        updateStudentData(student.id, 'personalData', updatedPersonalData);
        
        console.log('✅ 학생 데이터 업데이트 호출 완료 - 아이템 보존됨');
        
        // 업데이트 후 실제 students 배열 확인
        setTimeout(() => {
          const updatedStudent = students.find(s => s.id === student.id);
          console.log('업데이트 후 학생 데이터 확인:', {
            studentId: student.id,
            savedAvatarsLength: updatedStudent?.personalData?.savedAvatars?.length || 0,
            firstSavedAvatar: updatedStudent?.personalData?.savedAvatars?.[0]?.name || 'none'
          });
        }, 100);
      }
      
      setAvatarName('');
      setShowSaveDialog(false);
      
      toast.success(`🎉 아바타 저장 완료!`, {
        description: `"${newAvatar.name}"이 저장되었습니다! 모든 화면에 적용됩니다.`,
        duration: 4000,
      });

      // 저장 완료 후 아바타 적용도 수행
      if (savedAvatars.length === 0) {
        // 첫 번째 아바타라면 자동으로 적용
        setTimeout(() => {
          toast.info('✨ 첫 번째 아바타가 자동으로 적용되었습니다!', {
            duration: 3000,
          });
        }, 1000);
      }

      // 성공적으로 저장되면 3초 후 뒤로가기 (사용자가 결과를 확인할 시간 제공)
      setTimeout(() => {
        toast.info('🏠 메인 화면으로 돌아갑니다...', {
          duration: 2000,
        });
        // 1초 후 뒤로가기
        setTimeout(() => {
          onBack();
        }, 1000);
      }, 3000);
      
    } catch (error) {
      console.error('아바타 저장 오류:', error);
      toast.error('아바타 저장 중 오류가 발생했습니다.');
    }
  };

  // 저장된 아바타 불러오기
  const handleLoadAvatar = (avatar: AvatarComposition) => {
    if (layers.length > 0) {
      if (!confirm('현재 작업을 덮어쓰시겠습니까?')) {
        return;
      }
    }

    setLayers(avatar.layers);
    setComposedImage(avatar.preview);
    setShowHistoryDialog(false);
    toast.success(`"${avatar.name}"을 불러왔습니다.`);
  };

  const handleApplyAvatar = (avatar: AvatarComposition) => {
    setApplyingAvatar(avatar);
    setShowApplyDialog(true);
  };

  const confirmApplyAvatar = () => {
    if (!applyingAvatar || !student) return;

    try {
      // 현재 학생의 최신 데이터 가져오기
      const currentStudent = students.find(s => s.id === student.id);
      
      const updatedPersonalData = {
        ...student.personalData,
        // 기존 소유 아이템 목록 보존
        ownedCharacterItems: currentStudent?.personalData?.ownedCharacterItems || student.personalData?.ownedCharacterItems || [],
        savedAvatars: currentStudent?.personalData?.savedAvatars || student.personalData?.savedAvatars || [],
        characterImage: applyingAvatar.preview,
        currentAvatarId: applyingAvatar.id
      };

      console.log('🎨 아바타 적용 시작:', {
        studentId: student.id,
        avatarName: applyingAvatar.name,
        avatarId: applyingAvatar.id
      });

      // 학생 데이터 업데이트
      updateStudentData(student.id, 'personalData', updatedPersonalData);

      setShowApplyDialog(false);
      setApplyingAvatar(null);

      toast.success(`🎉 아바타 적용 완료!`, {
        description: `"${applyingAvatar.name}"이 모든 화면에 적용되었습니다!`,
        duration: 4000,
      });

      // 1초 후 성공 알림
      setTimeout(() => {
        toast.info('✨ 학급 화면과 개인 페이지에서 새로운 아바타를 확인해보세요!', {
          duration: 3000,
        });
      }, 1000);

    } catch (error) {
      console.error('아바타 적용 오류:', error);
      toast.error('아바타 적용 중 오류가 발생했습니다.');
    }
  };

  // 저장된 아바타 삭제
  const handleDeleteAvatar = (avatarId: string) => {
    const updatedAvatars = savedAvatars.filter(avatar => avatar.id !== avatarId);
    setSavedAvatars(updatedAvatars);
    
    // 학생 데이터에서도 삭제
    if (student) {
      const updatedPersonalData = {
        ...student.personalData,
        savedAvatars: updatedAvatars,
        // 현재 적용 중인 아바타가 삭제된 경우 초기화
        ...(student.personalData?.currentAvatarId === avatarId && {
          characterImage: null,
          currentAvatarId: null
        })
      };
      
      updateStudentData(student.id, 'personalData', updatedPersonalData);
    }
    
    toast.success('아바타가 삭제되었습니다.');
  };

  // 선택된 레이어 위치 리셋 (교사가 설정한 고정 위치로)
  const resetSelectedLayer = () => {
    if (!selectedLayer) return;
    
    setLayers(prev => prev.map(layer => {
      if (layer.id === selectedLayer) {
        // 교사가 설정한 고정 위치로 리셋
        const teacherFixedX = layer.fixedPosition?.x ?? 0;
        const teacherFixedY = layer.fixedPosition?.y ?? 0;
        
        return { 
          ...layer, 
          x: teacherFixedX, 
          y: teacherFixedY 
        };
      }
      return layer;
    }));
    toast.success('아이템이 교사가 설정한 기본 위치로 리셋되었습니다.');
  };

  // 선택된 레이어와 드래그 캔버스 선택 동기화
  useEffect(() => {
    if (draggableCanvas.selectedLayerId !== selectedLayer) {
      setSelectedLayer(draggableCanvas.selectedLayerId);
    }
  }, [draggableCanvas.selectedLayerId]);

  // 자동 조합 (기본 이미지 로드 완료 후에만)
  useEffect(() => {
    // 기본 이미지가 로드되었을 때만 조합 실행
    if (baseCharacterLoader.isLoaded) {
      const timeoutId = setTimeout(() => {
        composeAvatar();
      }, 500);
      
      return () => clearTimeout(timeoutId);
    }
  }, [layers, baseCharacter, baseCharacterLoader.isLoaded]);

  // 기본 아바타 로딩 중이면 로딩 화면 표시
  if (!baseCharacterLoader.isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-blue-900 text-lg">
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-4 avatar-composer-large">
      <div className="max-w-full mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <User className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-blue-900">나만의 아바타 만들기</h1>
                <p className="text-blue-700">구매한 아이템으로 멋진 아바타를 꾸며보세요! 👨‍🎨</p>
                <p className="text-blue-600 text-sm mt-1">💡 교사가 설정한 고정 위치에 아이템이 적용됩니다</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setShowHistoryDialog(true)}
                className="flex items-center gap-2"
              >
                <History className="w-4 h-4" />
                저장된 아바타 ({savedAvatars.length})
              </Button>
              
              <Button
                onClick={onBack}
                variant="outline"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                뒤로가기
              </Button>
            </div>
          </div>
        </div>

        {/* 조작 가이드 */}
        <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <Package className="w-5 h-5 text-blue-600" />
            <h3 className="font-medium text-blue-900">아바타 조합 가이드 (학생용)</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <span>위치: 교사가 설정한 고정 위치 (변경 불가)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span>크기: 교사가 설정한 고정 크기 (변경 불가)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
              <span>카테고리별 하나씩만 착용 가능</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
              <span>클릭하여 아이템 선택/해제</span>
            </div>
          </div>
        </div>

        {/* 메인 레이아웃 - 3컬럼 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 왼쪽: 보유 아이템 목록 */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  보유 아이템 ({ownedItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                {/* 개발 모드에서 디버깅 정보 표시 */}
                {import.meta.env?.DEV && student && (
                  <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-xs">
                    <div className="font-semibold text-yellow-800 mb-2">🔍 개발자 정보</div>
                    <div className="space-y-1 text-yellow-700">
                      <div>학생 ID: {student.id}</div>
                      <div>소유 아이템 ID: {students.find(s => s.id === student.id)?.personalData?.ownedCharacterItems?.join(', ') || '없음'}</div>
                      <div>로드된 아이템: {ownedItems.length}개</div>
                      <div>상점 아이템: {avatarShopItems.length}개</div>
                      <div>강제 업데이트: {forceUpdate}</div>
                    </div>
                  </div>
                )}
                
                {ownedItems.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p>보유한 아이템이 없습니다</p>
                    <p className="text-sm">상점에서 아이템을 구매하거나 교사에게 지급받아보세요</p>
                    {import.meta.env?.DEV && (
                      <div className="mt-4 p-2 bg-blue-50 rounded text-xs text-blue-700">
                        <div>디버깅: 학생 데이터에 ownedCharacterItems 배열이 비어있거나</div>
                        <div>avatarShopItems에서 해당 아이템을 찾을 수 없습니다.</div>
                      </div>
                    )}
                  </div>
                ) : (
                  ownedItems.map((item) => {
                    const config = categoryConfig[item.category];
                    const Icon = config.icon;
                    const isWearing = layers.some(layer => layer.id === item.id);
                    
                    return (
                      <div
                        key={item.id}
                        className={`p-3 border rounded-lg transition-all ${
                          isWearing 
                            ? 'ring-2 ring-blue-500 bg-blue-50' 
                            : 'hover:shadow-md bg-white'
                        }`}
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
                              크기: {((item.teacherScale || 1) * 100).toFixed(0)}% (고정)
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-1">
                          {!isWearing ? (
                            <Button
                              size="sm"
                              onClick={() => addToPreview(item)}
                              className="flex-1"
                            >
                              <Eye className="w-3 h-3 mr-1" />
                              착용하기
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => removeFromPreview(item.id)}
                              className="flex-1"
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              해제하기
                            </Button>
                          )}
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
                  <User className="w-5 h-5" />
                  아바타 미리보기 (고정 위치)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="avatar-preview-container mx-auto relative w-full">
                  <canvas
                    ref={draggableCanvas.canvasRef}
                    width={canvasSize.width}
                    height={canvasSize.height}
                    className="w-full mx-auto border rounded-lg shadow-lg bg-white cursor-pointer"
                    style={{ 
                      aspectRatio: '1/1',
                      maxWidth: '700px',
                      width: '100%'
                    }}
                    onMouseDown={draggableCanvas.handleMouseDown}
                    onMouseMove={draggableCanvas.handleMouseMove}
                    onMouseUp={draggableCanvas.handleMouseUp}
                    onTouchStart={draggableCanvas.handleTouchStart}
                    onTouchMove={draggableCanvas.handleTouchMove}
                    onTouchEnd={draggableCanvas.handleTouchEnd}
                    onClick={draggableCanvas.handleLayerClick}
                  />
                  
                  {/* 숨겨진 조합용 캔버스 */}
                  <canvas
                    ref={compositeCanvasRef}
                    width={canvasSize.width}
                    height={canvasSize.height}
                    className="hidden"
                  />
                  
                  <div className="mt-4 flex gap-2 justify-center">
                    <Button
                      onClick={() => setShowSaveDialog(true)}
                      disabled={!composedImage}
                      className="flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      아바타 저장
                    </Button>
                    
                    {composedImage && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = composedImage;
                          link.download = `${student.name}_avatar.png`;
                          link.click();
                        }}
                        className="flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        다운로드
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 오른쪽: 착용 중인 아이템 */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  착용 중인 아이템 ({layers.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                {layers.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <Eye className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p>착용 중인 아이템이 없습니다</p>
                    <p className="text-sm">아이템을 착용해보세요</p>
                  </div>
                ) : (
                  layers.map((layer) => {
                    const config = categoryConfig[layer.category];
                    const Icon = config.icon;
                    const isSelected = selectedLayer === layer.id;
                    
                    return (
                      <div
                        key={layer.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-all ${
                          isSelected 
                            ? 'ring-2 ring-blue-500 bg-blue-50' 
                            : 'hover:shadow-md bg-white'
                        }`}
                        onClick={() => {
                          setSelectedLayer(layer.id);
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
                            <h4 className="font-medium text-sm truncate">{layer.name}</h4>
                            <Badge className={`text-xs ${config.color}`}>
                              <Icon className="w-3 h-3 mr-1" />
                              {config.label}
                            </Badge>
                            <div className="text-xs text-gray-500 mt-1">
                              고정 위치: ({layer.x || 0}, {layer.y || 0})
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFromPreview(layer.id);
                            }}
                            className="flex-1"
                          >
                            <Trash2 className="w-3 h-3 mr-1" />
                            해제
                          </Button>
                          
                          {isSelected && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                resetSelectedLayer();
                              }}
                            >
                              <RotateCcw className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 아바타 저장 다이얼로그 */}
        <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>아바타 저장하기 🎨</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="text-center">
                {composedImage && (
                  <img 
                    src={composedImage} 
                    alt="저장할 아바타" 
                    className="w-32 h-32 mx-auto rounded-lg border-2 border-gray-200"
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="avatar-name">아바타 이름</Label>
                <Input
                  id="avatar-name"
                  value={avatarName}
                  onChange={(e) => setAvatarName(e.target.value)}
                  placeholder="예: 멋진 내 아바타"
                  maxLength={20}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowSaveDialog(false)}
                  className="flex-1"
                >
                  취소
                </Button>
                <Button
                  onClick={handleSaveAvatar}
                  disabled={!avatarName.trim()}
                  className="flex-1"
                >
                  <Save className="w-4 h-4 mr-2" />
                  저장하기
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* 저장된 아바타 히스토리 다이얼로그 */}
        <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                저장된 아바타 ({savedAvatars.length})
              </DialogTitle>
            </DialogHeader>
            
            {savedAvatars.length === 0 ? (
              <div className="text-center py-12">
                <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">저장된 아바타가 없습니다</h3>
                <p className="text-gray-500">아바타를 조합하고 저장해보세요!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {savedAvatars.map((avatar) => (
                  <Card key={avatar.id} className="overflow-hidden">
                    <CardContent className="p-4">
                      <div className="aspect-square mb-3 rounded-lg overflow-hidden bg-gray-100">
                        <img 
                          src={avatar.preview} 
                          alt={avatar.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      <h4 className="font-medium text-sm mb-1 truncate">{avatar.name}</h4>
                      <p className="text-xs text-gray-500 mb-3">
                        {new Date(avatar.timestamp).toLocaleDateString('ko-KR')}
                      </p>
                      
                      <div className="space-y-2">
                        <Button
                          size="sm"
                          onClick={() => handleApplyAvatar(avatar)}
                          className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
                        >
                          <PlayCircle className="w-3 h-3 mr-1" />
                          적용하기
                        </Button>
                        
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleLoadAvatar(avatar)}
                            className="flex-1"
                          >
                            불러오기
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteAvatar(avatar.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* 아바타 적용 확인 다이얼로그 */}
        <Dialog open={showApplyDialog} onOpenChange={setShowApplyDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center text-xl">
                🎉 아바타 적용하기
              </DialogTitle>
            </DialogHeader>
            
            {applyingAvatar && (
              <div className="text-center space-y-4 py-4">
                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center p-2">
                  <img 
                    src={applyingAvatar.preview} 
                    alt={applyingAvatar.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-gray-900">
                    "{applyingAvatar.name}"
                  </h3>
                  <p className="text-gray-600">이 아바타를 내 대표 캐릭터로 설정할까요?</p>
                  <p className="text-sm text-blue-600">✨ 학급 화면과 모든 페이지에서 이 아바타가 표시됩니다</p>
                </div>

                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                  <p className="text-sm text-yellow-800 text-center">
                    💡 언제든지 다른 저장된 아바타로 변경할 수 있습니다
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={() => setShowApplyDialog(false)}
                    variant="outline"
                    className="flex-1"
                  >
                    취소
                  </Button>
                  <Button 
                    onClick={confirmApplyAvatar}
                    className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    적용하기
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}