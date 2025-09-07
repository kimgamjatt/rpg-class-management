import React, { useState, useEffect } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Palette, ExternalLink } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useClass } from './ClassContext';

// 기본 캐릭터 이미지 - 제공받은 픽셀 아트 캐릭터
import baseCharacterImageAsset from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';
const baseCharacterImage = baseCharacterImageAsset;

// 캐릭터 아이템 타입 (구매용 데이터 구조만 유지)
export interface CharacterItem {
  id: string;
  name: string;
  type: 'hair' | 'face' | 'clothes' | 'shoes' | 'accessory' | 'pet';
  imageUrl: string;
  price: number;
  currency: 'meso' | 'diamond';
  layer: number; // 레이어 순서 (낮을수록 뒤쪽)
  description?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

// 조합된 아바타 데이터
interface ComposedAvatar {
  studentId: string;
  items: {
    hair?: string;
    face?: string;
    outfit?: string;
    shoes?: string;
    accessory?: string;
    pet?: string;
  };
  previewUrl: string;
}

// 캐릭터 장비 정보
export interface CharacterEquipment {
  [key: string]: string | undefined;
}

interface CharacterAvatarProps {
  size?: 'small' | 'medium' | 'large' | 'extra-large';
  className?: string;
  gender?: 'male' | 'female';
  studentId?: string;
  studentName?: string;
  allowCustomization?: boolean;
  ownedItems?: string[];
  // AvatarPreview에서 사용하는 props 추가
  equipment?: CharacterEquipment;
  items?: CharacterItem[];
}

export function CharacterAvatar({ 
  size = 'medium',
  className = '',
  gender,
  studentId,
  studentName,
  allowCustomization = false,
  ownedItems = [],
  equipment,
  items = []
}: CharacterAvatarProps) {
  
  const { students } = useClass();
  const [composedAvatar, setComposedAvatar] = useState<ComposedAvatar | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [studentSavedAvatar, setStudentSavedAvatar] = useState<string | null>(null);
  const [isAvatarChanging, setIsAvatarChanging] = useState(false);
  
  // 학생 ID로 성별 결정 (임시로 ID가 홀수면 여성, 짝수면 남성)
  const getGender = () => {
    if (gender) return gender;
    if (studentId) {
      const numericId = parseInt(studentId.replace(/\D/g, ''), 10) || 1;
      return numericId % 2 === 1 ? 'female' : 'male';
    }
    return 'female'; // 기본값
  };
  
  const characterGender = getGender();
  
  // 사이즈별 스타일
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32',
    'extra-large': 'w-40 h-40'
  };

  // 학생의 저장된 아바타 이미지 로드 - 실시간 동기화
  useEffect(() => {
    console.log(`🔄 CharacterAvatar [${studentName}] useEffect 실행:`, {
      studentId,
      studentsLength: students.length,
      trigger: 'studentId 또는 students 변경',
      timestamp: new Date().toLocaleTimeString()
    });
    
    if (studentId && students.length > 0) {
      const student = students.find(s => s.id === studentId);
      console.log(`📊 CharacterAvatar [${studentName}] - 학생 아바타 전체 상태:`, {
        studentId,
        studentName: student?.name,
        characterImage: !!student?.personalData?.characterImage,
        characterImagePreview: student?.personalData?.characterImage?.substring(0, 50) + '...',
        currentAvatarId: student?.personalData?.currentAvatarId,
        savedAvatarsCount: student?.personalData?.savedAvatars?.length || 0,
        avatarUrl: !!student?.avatarUrl,
        personalDataExists: !!student?.personalData,
        baseCharacterImageType: typeof baseCharacterImage,
        baseCharacterImageFallback: baseCharacterImage.toString().substring(0, 50) + '...'
      });
      
      // 아바타 변경 애니메이션 시작
      setIsAvatarChanging(true);
      
      let newAvatarUrl = null;
      let avatarSource = '';
      
      // 1순위: 현재 적용된 아바타의 이미지
      if (student?.personalData?.currentAvatarId && student?.personalData?.savedAvatars) {
        const currentAvatar = student.personalData.savedAvatars.find(
          avatar => avatar.id === student.personalData.currentAvatarId
        );
        if (currentAvatar?.preview) {
          console.log(`✅ [${studentName}] 현재 적용 아바타 이미지 사용:`, currentAvatar.name);
          newAvatarUrl = currentAvatar.preview;
          avatarSource = '현재 적용 아바타';
        }
      }
      
      // 2순위: characterImage
      if (!newAvatarUrl && student?.personalData?.characterImage) {
        console.log(`✅ [${studentName}] 저장된 캐릭터 이미지 사용`);
        newAvatarUrl = student.personalData.characterImage;
        avatarSource = '저장된 캐릭터 이미지';
      }
      
      // 3순위: 기본 avatarUrl
      if (!newAvatarUrl && student?.avatarUrl) {
        console.log(`✅ [${studentName}] 기본 avatarUrl 사용`);
        newAvatarUrl = student.avatarUrl;
        avatarSource = '기본 아바타';
      }
      
      // 4순위: 저장된 아바타 중 최신 것
      if (!newAvatarUrl && student?.personalData?.savedAvatars && student.personalData.savedAvatars.length > 0) {
        const latestAvatar = student.personalData.savedAvatars[0]; // 가장 최근 저장된 아바타
        if (latestAvatar?.preview) {
          console.log(`✅ [${studentName}] 최신 저장 아바타 이미지 사용:`, latestAvatar.name);
          newAvatarUrl = latestAvatar.preview;
          avatarSource = '최신 저장 아바타';
        }
      }
      
      // 5순위: 기본 캐릭터 (항상 폴백으로 사용)
      if (!newAvatarUrl) {
        console.log(`🎨 [${studentName}] 기본 캐릭터 이미지 사용 (최종 폴백):`, baseCharacterImage.toString().substring(0, 50) + '...');
        newAvatarUrl = baseCharacterImage;
        avatarSource = '기본 캐릭터 (최종 폴백)';
      }
      
      // 아바타 설정 및 애니메이션 완료
      setTimeout(() => {
        setStudentSavedAvatar(newAvatarUrl);
        setIsAvatarChanging(false);
        
        if (newAvatarUrl) {
          console.log(`🎨 [${studentName}] 아바타 업데이트 완료: ${avatarSource}`);
        } else {
          console.log(`❌ [${studentName}] 저장된 아바타 없음, 기본 캐릭터 사용`);
        }
      }, 50); // 더 빠른 응답을 위해 딜레이 단축
    } else {
      console.log(`❌ [${studentName}] studentId 없거나 students 배열 비어있음`);
      setStudentSavedAvatar(null);
    }
  }, [studentId, students, studentName]); // students 배열 전체를 감지
  
  // 아바타 변경 이벤트 리스너 추가
  useEffect(() => {
    const handleAvatarChanged = (event: CustomEvent) => {
      if (event.detail?.studentId === studentId) {
        console.log(`🚀 [${studentName}] 아바타 변경 이벤트 수신:`, event.detail);
        // 강제 리렌더 트리거를 위해 useEffect를 다시 실행시키기
        // (students 배열이 변경되어 이미 트리거됨)
      }
    };

    const handleAvatarUpdated = (event: CustomEvent) => {
      if (event.detail?.studentId === studentId) {
        console.log(`🎨 [${studentName}] 아바타 업데이트 이벤트 수신:`, event.detail);
        // 즉시 아바타 이미지 업데이트
        setIsAvatarChanging(true);
        setTimeout(() => {
          setStudentSavedAvatar(event.detail.avatarUrl || event.detail.characterImage);
          setIsAvatarChanging(false);
        }, 50);
      }
    };

    const handleForceRefresh = (event: CustomEvent) => {
      if (event.detail?.studentId === studentId) {
        console.log(`🔄 [${studentName}] 강제 새로고침 이벤트 수신:`, event.detail);
        setIsAvatarChanging(true);
        setTimeout(() => {
          setStudentSavedAvatar(event.detail.avatarUrl);
          setIsAvatarChanging(false);
        }, 50);
      }
    };

    window.addEventListener('studentAvatarChanged', handleAvatarChanged as EventListener);
    window.addEventListener('avatarUpdated', handleAvatarUpdated as EventListener);
    window.addEventListener('forceAvatarRefresh', handleForceRefresh as EventListener);
    
    return () => {
      window.removeEventListener('studentAvatarChanged', handleAvatarChanged as EventListener);
      window.removeEventListener('avatarUpdated', handleAvatarUpdated as EventListener);
      window.removeEventListener('forceAvatarRefresh', handleForceRefresh as EventListener);
    };
  }, [studentId, studentName]);

  // 조합된 아바타 데이터 로드
  useEffect(() => {
    if (studentId) {
      loadComposedAvatar();
    }
  }, [studentId]);

  // equipment와 items가 제공된 경우 임시 미리보기 이미지 생성
  useEffect(() => {
    if (equipment && items && items.length > 0) {
      generatePreviewImage();
    } else {
      setPreviewImage(null);
    }
  }, [equipment, items]);

  // 임시 미리보기 이미지 생성
  const generatePreviewImage = async () => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = 200;
      canvas.height = 200;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 기본 캐릭터 그리기
      const baseImg = new Image();
      baseImg.crossOrigin = "anonymous";
      await new Promise((resolve, reject) => {
        baseImg.onload = resolve;
        baseImg.onerror = reject;
        baseImg.src = baseCharacterImage;
      });
      
      // 캔버스 크기에 맞게 이미지 크기 조정
      const scale = Math.min(canvas.width * 0.8 / baseImg.naturalWidth, canvas.height * 0.8 / baseImg.naturalHeight);
      const scaledWidth = baseImg.naturalWidth * scale;
      const scaledHeight = baseImg.naturalHeight * scale;
      const x = (canvas.width - scaledWidth) / 2;
      const y = (canvas.height - scaledHeight) / 2;
      
      ctx.drawImage(baseImg, x, y, scaledWidth, scaledHeight);

      // 장착된 아이템들 그리기 (레이어 순서대로)
      const equippedItems = items
        .filter(item => equipment && equipment[item.type] === item.id)
        .sort((a, b) => a.layer - b.layer);

      for (const item of equippedItems) {
        try {
          const itemImg = new Image();
          itemImg.crossOrigin = "anonymous";
          await new Promise((resolve, reject) => {
            itemImg.onload = resolve;
            itemImg.onerror = reject;
            itemImg.src = item.imageUrl;
          });
          
          // 아이템 이미지 크기 조정
          const itemScale = Math.min(canvas.width * 0.7 / itemImg.naturalWidth, canvas.height * 0.7 / itemImg.naturalHeight);
          const itemScaledWidth = itemImg.naturalWidth * itemScale;
          const itemScaledHeight = itemImg.naturalHeight * itemScale;
          const itemX = (canvas.width - itemScaledWidth) / 2;
          const itemY = (canvas.height - itemScaledHeight) / 2;
          
          ctx.drawImage(itemImg, itemX, itemY, itemScaledWidth, itemScaledHeight);
        } catch (error) {
          console.error(`아이템 "${item.name}" 그리기 실패:`, error);
        }
      }

      const dataUrl = canvas.toDataURL('image/png', 0.9);
      setPreviewImage(dataUrl);
    } catch (error) {
      console.error('미리보기 이미지 생성 실패:', error);
      setPreviewImage(null);
    }
  };

  // 아바타 조합 사이트로부터 메시지 수신
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'AVATAR_SAVED') {
        const avatarData = event.data.data as ComposedAvatar;
        if (avatarData.studentId === studentId) {
          setComposedAvatar(avatarData);
          toast.success('아바타가 업데이트되었습니다!');
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [studentId]);

  // 저장된 아바타 데이터 로드
  const loadComposedAvatar = async () => {
    try {
      const { getComposedAvatar } = await import('./AvatarAPI');
      const avatarData = await getComposedAvatar(studentId!);
      if (avatarData) {
        setComposedAvatar(avatarData);
      }
    } catch (error) {
      console.error('아바타 데이터 로드 오류:', error);
      
      // API 오류 시 로컬 스토리지에서 시도
      try {
        const savedAvatar = localStorage.getItem(`avatar_${studentId}`);
        if (savedAvatar) {
          const avatarData = JSON.parse(savedAvatar) as ComposedAvatar;
          setComposedAvatar(avatarData);
        }
      } catch (localError) {
        console.error('로컬 아바타 로드 오류:', localError);
      }
    }
  };

  // 아바타 조합 사이트 열기
  const openAvatarComposer = () => {
    // 상태 변경을 통한 모드 전환
    if (window.dispatchEvent) {
      const event = new CustomEvent('switchToAvatarComposer');
      window.dispatchEvent(event);
    } else {
      // 폴백: URL 변경 후 새로고침
      const newUrl = window.location.pathname + '?mode=avatar-composer';
      window.history.pushState({}, '', newUrl);
      window.location.reload();
    }
  };

  // 성별에 따른 기본 아바타 설정
  const getAvatarStyle = () => {
    if (characterGender === 'male') {
      return {
        background: 'linear-gradient(135deg, #bfdbfe 0%, #ddd6fe 100%)',
        emoji: '👦'
      };
    } else {
      return {
        background: 'linear-gradient(135deg, #fce7f3 0%, #f3e8ff 100%)',
        emoji: '👧'
      };
    }
  };

  const avatarStyle = getAvatarStyle();

  return (
    <div className={`${className} relative group`}>
      <div 
        className={`${sizeClasses[size]} relative rounded-full overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100 transition-all duration-300 group-hover:scale-105 ${isAvatarChanging ? 'animate-pulse' : ''}`}
      >
        {/* 기본 캐릭터 이미지가 항상 표시되도록 보장된 로직 */}
        {(() => {
          // 표시할 이미지 결정 (우선순위 적용)
          const displayImage = studentSavedAvatar || composedAvatar?.previewUrl || previewImage || baseCharacterImage;
          const isCustomAvatar = !!(studentSavedAvatar || composedAvatar?.previewUrl || previewImage);
          
          return (
            <ImageWithFallback 
              src={displayImage}
              alt={`${studentName || '기본'} 캐릭터`}
              className={isCustomAvatar ? "w-full h-full object-contain" : "w-full h-full object-contain"}
              fallbackComponent={
                // 이미지 로딩 실패시 무조건 기본 픽셀 캐릭터 표시
                <div className="w-full h-full flex items-center justify-center">
                  <img 
                    src={baseCharacterImage} 
                    alt={`${studentName || '기본'} 기본 캐릭터`}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      // 기본 캐릭터 이미지마저 실패하면 텍스트 폴백
                      e.currentTarget.style.display = 'none';
                      const fallbackDiv = e.currentTarget.nextElementSibling as HTMLElement;
                      if (fallbackDiv) {
                        fallbackDiv.style.display = 'flex';
                      }
                    }}
                  />
                  <div 
                    className="w-full h-full flex items-center justify-center" 
                    style={{...avatarStyle, display: 'none'}}
                  >
                    <div className="text-center space-y-1">
                      <span className="text-2xl block">{avatarStyle.emoji}</span>
                      {studentName && (
                        <div className="text-xs text-gray-600 font-medium">{studentName}</div>
                      )}
                      <div className="text-xs text-gray-400">기본 캐릭터</div>
                    </div>
                  </div>
                </div>
              }
            />
          );
        })()}

        {/* 커스터마이징 버튼 (호버 시 표시) */}
        {allowCustomization && (
          <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <Button
              size="sm"
              variant="secondary"
              onClick={openAvatarComposer}
              disabled={isLoading}
              className="text-xs"
            >
              <Palette className="w-3 h-3 mr-1" />
              {isLoading ? '로딩...' : '꾸미기'}
            </Button>
          </div>
        )}
      </div>

      {/* 조합된 아이템 개수 표시 */}
      {composedAvatar && Object.keys(composedAvatar.items).length > 0 && (
        <Badge 
          variant="secondary" 
          className="absolute -top-1 -right-1 text-xs bg-pink-100 text-pink-700"
        >
          {Object.keys(composedAvatar.items).length}
        </Badge>
      )}

      {/* 커스터마이징 가능 표시 */}
      {allowCustomization && !composedAvatar && (
        <Button
          size="sm"
          variant="outline"
          onClick={openAvatarComposer}
          disabled={isLoading}
          className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-xs whitespace-nowrap"
        >
          <Palette className="w-3 h-3 mr-1" />
          아바타 꾸미기
        </Button>
      )}
    </div>
  );
}