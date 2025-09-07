import { useState, useEffect, useRef } from 'react';
import baseCharacterImage from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';
import { Button } from './ui/button';
import { User, ArrowLeft } from 'lucide-react';
import { useClass } from './ClassContext';
import { toast } from 'sonner@2.0.3';

// Import sub-components and utilities
import { ItemsPanel } from './avatarComposer/ItemsPanel';
import { AvatarPreviewPanel } from './avatarComposer/AvatarPreviewPanel';
import { LayersPanel } from './avatarComposer/LayersPanel';
import { SavedAvatarsDialog } from './avatarComposer/SavedAvatarsDialog';
import { AvatarLayer, CompositionSettings, AvatarComposition } from './avatarComposer/types';
import { defaultSettings } from './avatarComposer/constants';
import { composeAvatar, downloadAvatar } from './avatarComposer/helpers';
import { useResponsiveCanvas } from './avatarComposer/useResponsiveCanvas';

interface StudentAvatarComposerProps {
  student: any;
  onBack: () => void;
}

export function StudentAvatarComposer({ student, onBack }: StudentAvatarComposerProps) {
  const [layers, setLayers] = useState<AvatarLayer[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [composedImage, setComposedImage] = useState<string | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [settings, setSettings] = useState<CompositionSettings>(defaultSettings);
  
  // 반응형 캔버스 크기
  const canvasSize = useResponsiveCanvas();

  // 아바타 저장 관리
  const [savedAvatars, setSavedAvatars] = useState<AvatarComposition[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [avatarName, setAvatarName] = useState('');
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);

  // 기본 캐릭터와 학생 아이템
  const [baseCharacter, setBaseCharacter] = useState<string | null>(null);
  const [ownedItems, setOwnedItems] = useState<any[]>([]);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { students, avatarShopItems } = useClass();

  // 학생 데이터 로드
  useEffect(() => {
    if (student) {
      const currentStudent = students.find(s => s.id === student.id);
      if (currentStudent && avatarShopItems.length > 0) {
        // 학생이 소유한 아이템 ID들
        const ownedItemIds = currentStudent.personalData?.ownedCharacterItems || [];
        
        // 소유한 아이템들을 상점 아이템에서 찾기
        const studentItems = avatarShopItems.filter(item => ownedItemIds.includes(item.id));
        setOwnedItems(studentItems);
        
        // 저장된 아바타 조합들 로드
        const savedCompositions = currentStudent.personalData?.savedAvatars || [];
        setSavedAvatars(savedCompositions);
      }
    }
  }, [student, students, avatarShopItems]);

  // 기본 캐릭터 이미지 로드
  useEffect(() => {
    setBaseCharacter(baseCharacterImage);
  }, []);

  // 아바타 조합 핸들러
  const handleComposeAvatar = () => {
    composeAvatar(canvasRef, baseCharacter, layers, settings, setIsComposing, setComposedImage);
  };

  // 아바타 저장
  const handleSaveAvatar = () => {
    if (!composedImage) {
      toast.error('먼저 아바타를 조합해주세요.');
      return;
    }

    if (!avatarName.trim()) {
      toast.error('아바타 이름을 입력해주세요.');
      return;
    }

    const newAvatar: AvatarComposition = {
      id: Date.now().toString(),
      name: avatarName,
      timestamp: Date.now(),
      layers: [...layers],
      preview: composedImage
    };

    setSavedAvatars(prev => [newAvatar, ...prev.slice(0, 9)]); // 최대 10개
    setAvatarName('');
    setShowSaveDialog(false);
    
    toast.success(`"${newAvatar.name}"이 저장되었습니다!`);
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

  // 저장된 아바타 삭제
  const handleDeleteAvatar = (avatarId: string) => {
    setSavedAvatars(prev => prev.filter(avatar => avatar.id !== avatarId));
    toast.success('아바타가 삭제되었습니다.');
  };

  // 아바타 다운로드 (고화질)
  const handleDownloadAvatar = () => {
    downloadAvatar(composedImage, settings.format, baseCharacter, layers, true);
  };

  // 자동 조합
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      handleComposeAvatar();
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [layers, baseCharacter]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <User className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-blue-900">나만의 아바타 만들기</h1>
                <p className="text-blue-700">구매한 아이템으로 멋진 아바타를 꾸며보세요! 👨‍🎨</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <SavedAvatarsDialog
                savedAvatars={savedAvatars}
                showHistoryDialog={showHistoryDialog}
                setShowHistoryDialog={setShowHistoryDialog}
                onLoadAvatar={handleLoadAvatar}
                onDeleteAvatar={handleDeleteAvatar}
              />
              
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

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 왼쪽: 보유 아이템 */}
          <div className="lg:col-span-1 space-y-6">
            <ItemsPanel
              ownedItems={ownedItems}
              layers={layers}
              setLayers={setLayers}
              selectedLayer={selectedLayer}
              setSelectedLayer={setSelectedLayer}
            />
          </div>

          {/* 중앙: 아바타 미리보기 */}
          <div className="lg:col-span-2">
            <AvatarPreviewPanel
              composedImage={composedImage}
              baseCharacter={baseCharacter}
              isComposing={isComposing}
              showSaveDialog={showSaveDialog}
              setShowSaveDialog={setShowSaveDialog}
              avatarName={avatarName}
              setAvatarName={setAvatarName}
              onCompose={handleComposeAvatar}
              onSave={handleSaveAvatar}
              onDownload={handleDownloadAvatar}
            />
          </div>

          {/* 오른쪽: 착용 아이템 관리 */}
          <div className="lg:col-span-1">
            <LayersPanel
              layers={layers}
              setLayers={setLayers}
              selectedLayer={selectedLayer}
              setSelectedLayer={setSelectedLayer}
            />
          </div>
        </div>
        
        {/* 숨겨진 캔버스 */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
}