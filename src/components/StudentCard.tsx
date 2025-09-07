import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Star, Heart, Trash2, Crown, Camera, Upload } from "lucide-react";
import { useClass } from "./ClassContext";
import { useState } from "react";
import { CharacterAvatar } from "./CharacterAvatar";
// 기본 캐릭터 이미지 - 제공받은 픽셀 아트 캐릭터
import baseCharacterImage from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';

interface StudentCardProps {
  id: string;
  name: string;
  number?: number;
  level: number;
  experience: number;
  experienceToNext: number;
  job?: string;
  isSelected?: boolean;
  avatarUrl?: string;
  missionCount?: number;
  completedMissions?: number;
  size?: 'small' | 'medium' | 'large' | 'extra-large';
  onClick?: () => void;
  onDelete?: (e: React.MouseEvent) => void;
}

export function StudentCard({ 
  id,
  name, 
  number,
  level, 
  experience,
  experienceToNext,
  job = "학생", 
  isSelected = false,
  missionCount = 0,
  completedMissions = 0,
  size = 'medium',
  onClick,
  onDelete,
  avatarUrl = baseCharacterImage
}: StudentCardProps) {
  const { students, updateStudent } = useClass();
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false);
  const [newAvatarUrl, setNewAvatarUrl] = useState("");
  // 경험치 바 계산 (수정된 시스템 - 현재 레벨에서의 경험치)
  const currentLevelProgress = experience % 100; // 현재 레벨에서의 경험치 (0-99)
  const expPercentage = (currentLevelProgress / 100) * 100;

  // 카드 크기별 스타일 설정
  const sizeStyles = {
    small: {
      cardHeight: 'min-h-[240px]',
      padding: 'p-2',
      nameSize: 'text-xs',
      badgeSize: 'text-xs px-1.5 py-0.5',
      avatarSize: 'small' as const,
      spacing: 'space-y-1',
      numberSize: 'text-xs px-1.5 py-0.5',
      buttonSize: 'h-5 w-5',
      iconSize: 'w-2.5 h-2.5',
      topPadding: 'pt-3',
      bottomPadding: 'pt-2',
      expPadding: 'pt-1'
    },
    medium: {
      cardHeight: 'min-h-[280px]',
      padding: 'p-3',
      nameSize: 'text-sm',
      badgeSize: 'text-xs px-2 py-0.5',
      avatarSize: 'medium' as const,
      spacing: 'space-y-1',
      numberSize: 'text-xs px-2 py-1',
      buttonSize: 'h-6 w-6',
      iconSize: 'w-3 h-3',
      topPadding: 'pt-4',
      bottomPadding: 'pt-3',
      expPadding: 'pt-2'
    },
    large: {
      cardHeight: 'min-h-[320px]',
      padding: 'p-4',
      nameSize: 'text-base',
      badgeSize: 'text-sm px-3 py-1',
      avatarSize: 'large' as const,
      spacing: 'space-y-2',
      numberSize: 'text-sm px-2 py-1',
      buttonSize: 'h-7 w-7',
      iconSize: 'w-3.5 h-3.5',
      topPadding: 'pt-5',
      bottomPadding: 'pt-4',
      expPadding: 'pt-3'
    },
    'extra-large': {
      cardHeight: 'min-h-[360px]',
      padding: 'p-5',
      nameSize: 'text-lg',
      badgeSize: 'text-base px-4 py-1.5',
      avatarSize: 'extra-large' as const,
      spacing: 'space-y-3',
      numberSize: 'text-sm px-3 py-1',
      buttonSize: 'h-8 w-8',
      iconSize: 'w-4 h-4',
      topPadding: 'pt-6',
      bottomPadding: 'pt-5',
      expPadding: 'pt-4'
    }
  };

  const currentStyle = sizeStyles[size];
  
  // 현재 학생의 최신 데이터 찾기 - 실시간 업데이트를 위해
  const student = students.find(s => s.id === id);
  const equippedTitle = student?.personalData?.titles?.find(t => t.isEquipped);
  
  // 선택된 칭호들 가져오기 (최대 2개)
  const selectedTitleIds = student?.personalData?.selectedTitles || [];
  const selectedTitles = selectedTitleIds
    .map(titleId => student?.personalData?.titles?.find(t => t.titleId === titleId))
    .filter(Boolean)
    .slice(0, 2); // 최대 2개 보장
  
  console.log('StudentCard - 학생 데이터 확인:', {
    studentId: id,
    studentName: name,
    hasPersonalData: !!student?.personalData,
    savedAvatarsCount: student?.personalData?.savedAvatars?.length || 0,
    currentAvatarId: student?.personalData?.currentAvatarId,
    characterImage: student?.personalData?.characterImage
  });

  // 아바타 업데이트 함수
  const handleAvatarUpdate = () => {
    if (newAvatarUrl.trim()) {
      updateStudent(id, { avatarUrl: newAvatarUrl.trim() });
      setIsAvatarDialogOpen(false);
      setNewAvatarUrl("");
    }
  };

  // 파일 업로드 핸들러
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setNewAvatarUrl(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div 
      className={`relative ${currentStyle.padding} rounded-2xl transition-all duration-300 cursor-pointer cute-hover group bg-white shadow-sm hover:shadow-md hover:bg-purple-50 border-2 border-transparent hover:border-purple-200 ${currentStyle.cardHeight}`}
      onClick={onClick}
      title={`${name} 학생의 개인 대시보드 보기`}
    >
      <div className="flex flex-col h-full relative">
        {/* 번호 표시 */}
        {number && (
          <div className={`absolute top-1 left-1 ${currentStyle.numberSize} font-semibold text-yellow-800 bg-yellow-100 rounded-lg z-10`}>
            {number}번
          </div>
        )}

        {/* 삭제 버튼 */}
        {onDelete && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className={`absolute top-1 right-1 ${currentStyle.buttonSize} p-0 rounded-full bg-white shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 z-10`}
          >
            <Trash2 className={`${currentStyle.iconSize} text-red-500`} />
          </Button>
        )}

        {/* 상단 텍스트 영역 - 이름 */}
        <div className={`flex flex-col items-center ${currentStyle.topPadding} pb-1`}>
          <div className={`text-yellow-800 font-semibold ${currentStyle.nameSize} text-center px-1 leading-tight`}>
            {name}
          </div>
        </div>

        {/* 중앙 영역 - 캐릭터 아바타 */}
        <div className="flex-1 flex items-center justify-center">
          <div className="relative">
            <CharacterAvatar
              size={currentStyle.avatarSize}
              studentId={id}
              studentName={name}
              allowCustomization={false}
              ownedItems={student?.personalData.inventory?.items || []}
              key={`avatar-${id}-${student?.personalData?.characterImage ? 'custom' : 'default'}`}
            />
          </div>
        </div>

        {/* 하단 텍스트 영역 - 레벨과 직업 */}
        <div className={`flex flex-col items-center ${currentStyle.spacing} ${currentStyle.bottomPadding} pb-2`}>
          {/* 레벨 */}
          <div className={`bg-yellow-100 ${currentStyle.badgeSize} rounded-full font-semibold text-yellow-700 flex items-center gap-1`}>
            <Star className={currentStyle.iconSize} />
            Lv.{level}
          </div>
          
          {/* 직업 */}
          <div className={`${currentStyle.badgeSize} text-yellow-700 font-medium bg-yellow-50 rounded-full`}>
            초보자 ✨
          </div>

          {/* 선택된 칭호들 - 직업 밑에 표시 (최대 2개) */}
          {selectedTitles.length > 0 && (
            <div className="flex flex-col gap-1 mt-1">
              {selectedTitles.map((titleData, index) => {
                // 안전성 체크
                if (!titleData || !titleData.title) return null;
                
                return (
                  <div key={`${titleData.titleId}-${index}`} className={`flex items-center justify-center gap-1 bg-purple-100 ${currentStyle.badgeSize} rounded-full border border-purple-200`}>
                    <span className="text-xs">{titleData.title.emoji || '🏆'}</span>
                    <span className="text-xs font-medium text-purple-700">{titleData.title.name || '칭호'}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* 레거시: 장착된 칭호 (기존 시스템 호환용) */}
          {selectedTitles.length === 0 && equippedTitle && equippedTitle.title && (
            <div className={`flex items-center justify-center gap-1 bg-purple-100 ${currentStyle.badgeSize} rounded-full border border-purple-200 mt-1`}>
              <span className="text-xs">{equippedTitle.title.emoji || '🏆'}</span>
              <span className="text-xs font-medium text-purple-700">{equippedTitle.title.name || '칭호'}</span>
            </div>
          )}
        </div>

        {/* 최하단 영역 - 경험치 바 */}
        <div className={`w-full ${currentStyle.expPadding}`}>
          <div className={`flex justify-between ${currentStyle.badgeSize} text-yellow-700 mb-1 font-medium`}>
            <span className="flex items-center gap-1">
              <Heart className={currentStyle.iconSize} />
              EXP
            </span>
            <span>{currentLevelProgress}/100</span>
          </div>
          <div className="relative">
            <Progress 
              value={expPercentage} 
              className="h-1.5 bg-yellow-100 rounded-full overflow-hidden"
            />
          </div>
        </div>
      </div>
      
      {/* 개인 대시보드 아이콘 */}
      <div className={`absolute top-0 right-8 text-purple-400 ${size === 'small' ? 'text-xs' : size === 'large' || size === 'extra-large' ? 'text-base' : 'text-sm'} opacity-70 group-hover:opacity-100 transition-opacity p-1`}>
        👤
      </div>
      
      {/* 클릭 안내 툴팁 */}
      <div className={`absolute bottom-1 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-purple-600 text-white ${currentStyle.badgeSize} rounded pointer-events-none`}>
        개인 대시보드 보기
      </div>
    </div>
  );
}