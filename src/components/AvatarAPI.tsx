// 아바타 조합 시스템을 위한 API 함수들

// 학생 데이터 타입
export interface StudentAvatarData {
  id: string;
  name: string;
  gender: 'male' | 'female';
  ownedItems: string[];
}

// 조합된 아바타 데이터
export interface ComposedAvatarData {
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
  lastUpdated: string;
}

// 아바타 아이템 데이터
export interface AvatarItemData {
  id: string;
  name: string;
  category: 'hair' | 'face' | 'outfit' | 'shoes' | 'accessory' | 'pet';
  imageUrl: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  gender: 'male' | 'female' | 'unisex';
  description?: string;
}

// 학생의 소유 아이템 조회
export async function getStudentOwnedItems(studentId: string): Promise<AvatarItemData[]> {
  try {
    // Supabase 프로젝트 정보 가져오기
    const { projectId, publicAnonKey } = await import('../utils/supabase/info');
    
    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-45357f6a/students/${studentId}/items`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      }
    });

    if (response.ok) {
      const result = await response.json();
      if (result.success) {
        return result.data;
      }
    }
    
    console.log('서버 연결 실패, 로컬 백업 데이터 사용');
    
    // 서버 오류 시 로컬 백업 데이터 사용
    return getLocalBackupItems(studentId);
  } catch (error) {
    console.log('소유 아이템 조회 서버 연결 실패, 로컬 백업 사용:', error.message);
    return getLocalBackupItems(studentId);
  }
}

// 로컬 백업 아이템 데이터
function getLocalBackupItems(studentId: string): AvatarItemData[] {
  const mockOwnedItems: AvatarItemData[] = [
    {
      id: 'hair_basic_male',
      name: '기본 남자 헤어',
      category: 'hair',
      imageUrl: '/placeholder-hair-male.png',
      rarity: 'common',
      gender: 'male'
    },
    {
      id: 'hair_basic_female',
      name: '기본 여자 헤어',
      category: 'hair',
      imageUrl: '/placeholder-hair-female.png',
      rarity: 'common',
      gender: 'female'
    },
    {
      id: 'outfit_school_uniform',
      name: '교복',
      category: 'outfit',
      imageUrl: '/placeholder-uniform.png',
      rarity: 'common',
      gender: 'unisex'
    },
    {
      id: 'shoes_sneakers',
      name: '운동화',
      category: 'shoes',
      imageUrl: '/placeholder-sneakers.png',
      rarity: 'common',
      gender: 'unisex'
    }
  ];

  // 로컬 스토리지에서 추가 구매한 아이템 확인
  const additionalItems = getStudentPurchasedItems(studentId);
  
  return [...mockOwnedItems, ...additionalItems];
}

// 학생이 구매한 추가 아이템 조회 (로컬 스토리지 기반)
function getStudentPurchasedItems(studentId: string): AvatarItemData[] {
  try {
    const savedItems = localStorage.getItem(`student_${studentId}_purchased_items`);
    if (savedItems) {
      return JSON.parse(savedItems);
    }
    return [];
  } catch (error) {
    console.error('구매 아이템 조회 오류:', error);
    return [];
  }
}

// 조합된 아바타 저장
export async function saveComposedAvatar(avatarData: ComposedAvatarData): Promise<boolean> {
  try {
    // 먼저 로컬에 저장 (빠른 응답성을 위해)
    localStorage.setItem(`avatar_${avatarData.studentId}`, JSON.stringify({
      ...avatarData,
      lastUpdated: new Date().toISOString()
    }));

    // Supabase 프로젝트 정보 가져오기
    const { projectId, publicAnonKey } = await import('../utils/supabase/info');
    
    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-45357f6a/avatars/${avatarData.studentId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      },
      body: JSON.stringify(avatarData)
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success) {
        console.log('아바타가 서버에 성공적으로 저장되었습니다.');
        return true;
      }
    }
    
    console.log('서버 연결 실패, 로컬에만 저장됨');
    return true; // 로컬 저장은 성공했으므로 true 반환
  } catch (error) {
    console.log('아바타 저장 서버 연결 실패, 로컬 저장 사용:', error.message);
    
    // 오류 시 로컬에 저장
    try {
      localStorage.setItem(`avatar_${avatarData.studentId}`, JSON.stringify({
        ...avatarData,
        lastUpdated: new Date().toISOString()
      }));
      return true;
    } catch (localError) {
      console.error('로컬 저장도 실패:', localError);
      return false;
    }
  }
}

// 조합된 아바타 조회
export async function getComposedAvatar(studentId: string): Promise<ComposedAvatarData | null> {
  try {
    // Supabase 프로젝트 정보 가져오기
    const { projectId, publicAnonKey } = await import('../utils/supabase/info');
    
    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-45357f6a/avatars/${studentId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      }
    });

    if (response.ok) {
      const result = await response.json();
      if (result.success) {
        return result.data;
      }
    } else if (response.status === 404) {
      // 서버에서 아바타를 찾지 못한 경우는 정상
      return null;
    }
    
    console.log('서버 연결 실패, 로컬 데이터 사용');
    
    // 서버 오류 시 로컬에서 조회
    const savedAvatar = localStorage.getItem(`avatar_${studentId}`);
    if (savedAvatar) {
      return JSON.parse(savedAvatar);
    }
    
    return null;
  } catch (error) {
    console.log('아바타 조회 서버 연결 실패, 로컬 백업 사용:', error.message);
    
    // 오류 시 로컬에서 조회
    try {
      const savedAvatar = localStorage.getItem(`avatar_${studentId}`);
      if (savedAvatar) {
        return JSON.parse(savedAvatar);
      }
    } catch (localError) {
      console.error('로컬 조회도 실패:', localError);
    }
    
    return null;
  }
}

// 아바타 미리보기 이미지 생성
export async function generateAvatarPreview(
  studentId: string, 
  selectedItems: { [category: string]: string },
  gender: 'male' | 'female' = 'female'
): Promise<string> {
  try {
    // Supabase 프로젝트 정보 가져오기
    const { projectId, publicAnonKey } = await import('../utils/supabase/info');
    
    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-45357f6a/avatars/generate-preview`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      },
      body: JSON.stringify({
        studentId,
        items: selectedItems,
        gender
      })
    });

    if (response.ok) {
      const result = await response.json();
      if (result.success) {
        return result.previewUrl;
      }
    }
    
    console.log('서버 연결 실패, 로컬 미리보기 사용');
    
    // 서버 오류 시 로컬 기본값 사용
    return getLocalPreviewImage(gender);
  } catch (error) {
    console.log('아바타 미리보기 생성 서버 연결 실패, 로컬 사용:', error.message);
    return getLocalPreviewImage(gender);
  }
}

// 로컬 미리보기 이미지 생성
function getLocalPreviewImage(gender: 'male' | 'female'): string {
  return gender === 'female'
    ? 'https://images.unsplash.com/photo-1618243329711-359c196ffb38?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaXhlbCUyMGFydCUyMGNoYXJhY3RlciUyMGNoaWJpJTIwY3V0ZXxlbnwxfHx8fDE3NTY2OTc1MzZ8MA&ixlib=rb-4.1.0&q=80&w=1080'
    : 'https://images.unsplash.com/photo-1635110002600-d4bc5138dfa8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaXhlbCUyMGFydCUyMGNoYXJhY3RlciUyMGF2YXRhcnxlbnwxfHx8fDE3NTY1NjEyOTR8MA&ixlib=rb-4.1.0&q=80&w=1080';
}

// 학생 기본 정보 조회 (임시)
function getStudentData(studentId: string): StudentAvatarData | null {
  try {
    const savedData = localStorage.getItem(`student_${studentId}_basic_data`);
    if (savedData) {
      return JSON.parse(savedData);
    }
    
    // 기본값 반환
    return {
      id: studentId,
      name: '학생',
      gender: 'female',
      ownedItems: []
    };
  } catch (error) {
    console.error('학생 데이터 조회 오류:', error);
    return null;
  }
}

// 아바타 조합 결과를 메인 시스템에 전송
export function sendAvatarToMainSystem(avatarData: ComposedAvatarData): void {
  try {
    // 부모 창(메인 시스템)으로 메시지 전송
    if (window.opener) {
      window.opener.postMessage({
        type: 'AVATAR_UPDATED',
        data: avatarData
      }, '*');
    }
    
    // 브로드캐스트 채널을 통한 탭 간 통신
    const channel = new BroadcastChannel('avatar_updates');
    channel.postMessage({
      type: 'AVATAR_UPDATED',
      data: avatarData
    });
    channel.close();
  } catch (error) {
    console.error('아바타 데이터 전송 오류:', error);
  }
}

// 메인 시스템에서 아바타 업데이트 수신 리스너 설정
export function setupAvatarUpdateListener(callback: (avatarData: ComposedAvatarData) => void): () => void {
  // 윈도우 메시지 리스너
  const handleMessage = (event: MessageEvent) => {
    if (event.data.type === 'AVATAR_UPDATED') {
      callback(event.data.data);
    }
  };
  
  // 브로드캐스트 채널 리스너
  const channel = new BroadcastChannel('avatar_updates');
  const handleBroadcast = (event: MessageEvent) => {
    if (event.data.type === 'AVATAR_UPDATED') {
      callback(event.data.data);
    }
  };
  
  window.addEventListener('message', handleMessage);
  channel.addEventListener('message', handleBroadcast);
  
  // 클린업 함수 반환
  return () => {
    window.removeEventListener('message', handleMessage);
    channel.removeEventListener('message', handleBroadcast);
    channel.close();
  };
}

// 아바타 조합기 창 열기 헬퍼 함수
export function openAvatarComposer(studentData: StudentAvatarData): Window | null {
  try {
    const composerUrl = `/AvatarComposer.tsx?student=${encodeURIComponent(JSON.stringify(studentData))}`;
    
    const popup = window.open(
      composerUrl,
      'avatarComposer',
      'width=1200,height=800,scrollbars=yes,resizable=yes,menubar=no,toolbar=no,location=no,status=no'
    );
    
    return popup;
  } catch (error) {
    console.error('아바타 조합기 창 열기 오류:', error);
    return null;
  }
}