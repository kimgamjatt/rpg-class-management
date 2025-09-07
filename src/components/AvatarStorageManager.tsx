import { toast } from 'sonner@2.0.3';

// 아바타 조합 데이터 인터페이스
export interface AvatarComposition {
  id: string;
  name: string;
  timestamp: number;
  layers: any[];
  preview: string;
}

// 학생 아바타 데이터 인터페이스
export interface StudentAvatarData {
  studentId: string;
  studentName: string;
  savedAvatars: AvatarComposition[];
  currentAvatar: AvatarComposition | null;
  lastUpdated: string;
}

/**
 * 학생의 아바타 데이터를 로컬 스토리지에서 로드
 */
export const loadStudentAvatarData = (studentId: string, studentName: string): StudentAvatarData => {
  try {
    const storageKey = `student_avatars_${studentId}`;
    const savedData = localStorage.getItem(storageKey);
    
    if (savedData) {
      const parsedData = JSON.parse(savedData);
      console.log(`${studentName} 아바타 데이터 로드됨:`, parsedData.savedAvatars?.length || 0, '개');
      return parsedData;
    }
    
    // 기본 데이터 반환
    const defaultData: StudentAvatarData = {
      studentId,
      studentName,
      savedAvatars: [],
      currentAvatar: null,
      lastUpdated: new Date().toISOString()
    };
    
    console.log(`${studentName} 새로운 아바타 데이터 생성`);
    return defaultData;
  } catch (error) {
    console.error('아바타 데이터 로드 실패:', error);
    return {
      studentId,
      studentName,
      savedAvatars: [],
      currentAvatar: null,
      lastUpdated: new Date().toISOString()
    };
  }
};

/**
 * 학생의 아바타 데이터를 로컬 스토리지에 저장
 */
export const saveStudentAvatarData = (avatarData: StudentAvatarData): boolean => {
  try {
    const storageKey = `student_avatars_${avatarData.studentId}`;
    const dataToSave = {
      ...avatarData,
      lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem(storageKey, JSON.stringify(dataToSave));
    console.log(`${avatarData.studentName} 아바타 데이터 저장됨:`, avatarData.savedAvatars.length, '개');
    return true;
  } catch (error) {
    console.error('아바타 데이터 저장 실패:', error);
    return false;
  }
};

/**
 * 새로운 아바타 조합을 저장
 */
export const saveNewAvatar = (
  studentId: string, 
  studentName: string, 
  avatarName: string, 
  layers: any[], 
  previewImage: string
): AvatarComposition | null => {
  try {
    // 현재 데이터 로드
    const currentData = loadStudentAvatarData(studentId, studentName);
    
    // 새 아바타 생성
    const newAvatar: AvatarComposition = {
      id: Date.now().toString(),
      name: avatarName,
      timestamp: Date.now(),
      layers: [...layers],
      preview: previewImage
    };
    
    // 최대 10개까지만 저장 (최신순)
    const updatedAvatars = [newAvatar, ...currentData.savedAvatars.slice(0, 9)];
    
    // 업데이트된 데이터 저장
    const updatedData: StudentAvatarData = {
      ...currentData,
      savedAvatars: updatedAvatars,
      // 첫 번째 아바타면 현재 아바타로 설정
      currentAvatar: currentData.savedAvatars.length === 0 ? newAvatar : currentData.currentAvatar
    };
    
    const success = saveStudentAvatarData(updatedData);
    if (success) {
      console.log(`${studentName} 새 아바타 저장됨:`, avatarName);
      return newAvatar;
    }
    return null;
  } catch (error) {
    console.error('새 아바타 저장 실패:', error);
    return null;
  }
};

/**
 * 아바타를 현재 캐릭터로 적용
 */
export const applyAvatarAsCharacter = (studentId: string, studentName: string, avatarId: string): boolean => {
  try {
    const currentData = loadStudentAvatarData(studentId, studentName);
    const avatar = currentData.savedAvatars.find(a => a.id === avatarId);
    
    if (!avatar) {
      console.error('적용할 아바타를 찾을 수 없습니다:', avatarId);
      return false;
    }
    
    const updatedData: StudentAvatarData = {
      ...currentData,
      currentAvatar: avatar
    };
    
    const success = saveStudentAvatarData(updatedData);
    if (success) {
      console.log(`${studentName} 아바타 적용됨:`, avatar.name);
    }
    return success;
  } catch (error) {
    console.error('아바타 적용 실패:', error);
    return false;
  }
};

/**
 * 아바타 삭제
 */
export const deleteAvatar = (studentId: string, studentName: string, avatarId: string): boolean => {
  try {
    const currentData = loadStudentAvatarData(studentId, studentName);
    const updatedAvatars = currentData.savedAvatars.filter(a => a.id !== avatarId);
    
    const updatedData: StudentAvatarData = {
      ...currentData,
      savedAvatars: updatedAvatars,
      // 현재 아바타가 삭제된 경우 초기화
      currentAvatar: currentData.currentAvatar?.id === avatarId ? null : currentData.currentAvatar
    };
    
    const success = saveStudentAvatarData(updatedData);
    if (success) {
      console.log(`${studentName} 아바타 삭제됨:`, avatarId);
    }
    return success;
  } catch (error) {
    console.error('아바타 삭제 실패:', error);
    return false;
  }
};

/**
 * 모든 학생 아바타 데이터 백업
 */
export const backupAllAvatarData = (): string => {
  try {
    const allData: { [key: string]: StudentAvatarData } = {};
    
    // 로컬 스토리지에서 모든 학생 아바타 데이터 수집
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('student_avatars_')) {
        const data = localStorage.getItem(key);
        if (data) {
          const studentId = key.replace('student_avatars_', '');
          allData[studentId] = JSON.parse(data);
        }
      }
    }
    
    const backupData = {
      type: 'avatar_backup',
      version: '1.0',
      timestamp: new Date().toISOString(),
      data: allData
    };
    
    return JSON.stringify(backupData, null, 2);
  } catch (error) {
    console.error('아바타 데이터 백업 실패:', error);
    return '';
  }
};

/**
 * 아바타 데이터 복원
 */
export const restoreAvatarData = (backupJson: string): boolean => {
  try {
    const backupData = JSON.parse(backupJson);
    
    if (backupData.type !== 'avatar_backup') {
      throw new Error('잘못된 백업 파일 형식입니다.');
    }
    
    const studentData = backupData.data;
    let restoredCount = 0;
    
    for (const studentId in studentData) {
      const avatarData = studentData[studentId];
      if (saveStudentAvatarData(avatarData)) {
        restoredCount++;
      }
    }
    
    console.log(`${restoredCount}명의 아바타 데이터가 복원되었습니다.`);
    toast.success(`${restoredCount}명의 아바타 데이터가 복원되었습니다.`);
    return true;
  } catch (error) {
    console.error('아바타 데이터 복원 실패:', error);
    toast.error('아바타 데이터 복원에 실패했습니다.');
    return false;
  }
};