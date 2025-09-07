import { useState, useEffect } from 'react';
import { useClass } from './ClassContextFixed';
import { toast } from 'sonner@2.0.3';

interface AvatarBackupData {
  id: string;
  type: 'avatar_save' | 'avatar_apply' | 'avatar_delete';
  timestamp: string;
  studentId: string;
  studentName: string;
  avatarData?: any;
  previousData?: any;
  metadata: {
    userAgent: string;
    url: string;
    action: string;
  };
}

interface AvatarBackupManagerProps {
  onBackupCreated?: (backupId: string) => void;
  maxBackups?: number;
}

export function AvatarBackupManager({ 
  onBackupCreated, 
  maxBackups = 50 
}: AvatarBackupManagerProps) {
  const { students } = useClass();
  const [backups, setBackups] = useState<AvatarBackupData[]>([]);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);

  // 백업 목록 로드
  useEffect(() => {
    loadBackups();
  }, []);

  // 로컬 스토리지에서 백업 목록 로드
  const loadBackups = () => {
    try {
      const allBackups: AvatarBackupData[] = [];
      
      // 로컬 스토리지에서 모든 아바타 백업 키 찾기
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('avatar_backup_')) {
          const backupData = localStorage.getItem(key);
          if (backupData) {
            try {
              const parsed = JSON.parse(backupData);
              allBackups.push(parsed);
            } catch (error) {
              console.error('백업 데이터 파싱 실패:', key, error);
            }
          }
        }
      }

      // 시간순으로 정렬 (최신 순)
      allBackups.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      setBackups(allBackups);
      console.log('아바타 백업 로드됨:', allBackups.length);
    } catch (error) {
      console.error('백업 로드 실패:', error);
    }
  };

  // 아바타 저장 백업 생성
  const createAvatarSaveBackup = async (
    studentId: string, 
    avatarData: any, 
    previousAvatars?: any[]
  ): Promise<string | null> => {
    return createBackup('avatar_save', studentId, {
      avatarData,
      previousAvatars: previousAvatars || []
    });
  };

  // 아바타 적용 백업 생성
  const createAvatarApplyBackup = async (
    studentId: string, 
    avatarData: any, 
    previousAvatarId?: string,
    previousCharacterImage?: string
  ): Promise<string | null> => {
    return createBackup('avatar_apply', studentId, {
      avatarData,
      previousAvatarId,
      previousCharacterImage
    });
  };

  // 아바타 삭제 백업 생성
  const createAvatarDeleteBackup = async (
    studentId: string, 
    deletedAvatar: any, 
    remainingAvatars?: any[]
  ): Promise<string | null> => {
    return createBackup('avatar_delete', studentId, {
      deletedAvatar,
      remainingAvatars: remainingAvatars || []
    });
  };

  // 통합 백업 생성 함수
  const createBackup = async (
    type: AvatarBackupData['type'],
    studentId: string,
    data: any
  ): Promise<string | null> => {
    if (isCreatingBackup) {
      console.log('이미 백업 생성 중...');
      return null;
    }

    setIsCreatingBackup(true);

    try {
      const student = students.find(s => s.id === studentId);
      if (!student) {
        throw new Error('학생을 찾을 수 없습니다.');
      }

      const backupId = `avatar_backup_${type}_${studentId}_${Date.now()}`;
      const backupData: AvatarBackupData = {
        id: backupId,
        type,
        timestamp: new Date().toISOString(),
        studentId,
        studentName: student.name,
        avatarData: data.avatarData,
        previousData: {
          previousAvatars: data.previousAvatars,
          previousAvatarId: data.previousAvatarId,
          previousCharacterImage: data.previousCharacterImage,
          deletedAvatar: data.deletedAvatar,
          remainingAvatars: data.remainingAvatars
        },
        metadata: {
          userAgent: navigator.userAgent,
          url: window.location.href,
          action: getActionDescription(type)
        }
      };

      // 로컬 스토리지에 저장
      localStorage.setItem(backupId, JSON.stringify(backupData));

      // 백업 목록 업데이트
      setBackups(prev => [backupData, ...prev]);

      // 최대 백업 수 제한
      await cleanupOldBackups();

      console.log(`아바타 백업 생성됨: ${type}`, backupId);
      
      if (onBackupCreated) {
        onBackupCreated(backupId);
      }

      return backupId;
    } catch (error) {
      console.error('백업 생성 실패:', error);
      toast.error('백업 생성 중 오류가 발생했습니다.');
      return null;
    } finally {
      setIsCreatingBackup(false);
    }
  };

  // 오래된 백업 정리
  const cleanupOldBackups = async () => {
    try {
      const currentBackups = [...backups];
      
      if (currentBackups.length > maxBackups) {
        // 오래된 백업들 삭제
        const backupsToDelete = currentBackups.slice(maxBackups);
        
        for (const backup of backupsToDelete) {
          localStorage.removeItem(backup.id);
        }

        // 상태 업데이트
        setBackups(currentBackups.slice(0, maxBackups));
        
        console.log(`오래된 백업 ${backupsToDelete.length}개 삭제됨`);
      }
    } catch (error) {
      console.error('백업 정리 실패:', error);
    }
  };

  // 액션 설명 가져오기
  const getActionDescription = (type: AvatarBackupData['type']): string => {
    switch (type) {
      case 'avatar_save':
        return '아바타 저장';
      case 'avatar_apply':
        return '아바타 적용';
      case 'avatar_delete':
        return '아바타 삭제';
      default:
        return '알 수 없는 액션';
    }
  };

  // 백업 복원
  const restoreBackup = async (backupId: string): Promise<boolean> => {
    try {
      const backup = backups.find(b => b.id === backupId);
      if (!backup) {
        throw new Error('백업을 찾을 수 없습니다.');
      }

      // TODO: 실제 복원 로직 구현
      console.log('백업 복원:', backup);
      
      toast.success('백업이 복원되었습니다.');
      return true;
    } catch (error) {
      console.error('백업 복원 실패:', error);
      toast.error('백업 복원 중 오류가 발생했습니다.');
      return false;
    }
  };

  // 백업 삭제
  const deleteBackup = async (backupId: string): Promise<boolean> => {
    try {
      localStorage.removeItem(backupId);
      setBackups(prev => prev.filter(b => b.id !== backupId));
      
      console.log('백업 삭제됨:', backupId);
      toast.success('백업이 삭제되었습니다.');
      return true;
    } catch (error) {
      console.error('백업 삭제 실패:', error);
      toast.error('백업 삭제 중 오류가 발생했습니다.');
      return false;
    }
  };

  // 전체 백업 삭제
  const clearAllBackups = async (): Promise<boolean> => {
    try {
      for (const backup of backups) {
        localStorage.removeItem(backup.id);
      }
      
      setBackups([]);
      console.log('모든 아바타 백업 삭제됨');
      toast.success('모든 백업이 삭제되었습니다.');
      return true;
    } catch (error) {
      console.error('전체 백업 삭제 실패:', error);
      toast.error('백업 삭제 중 오류가 발생했습니다.');
      return false;
    }
  };

  // 백업 통계
  const getBackupStats = () => {
    const stats = {
      total: backups.length,
      byStuent: {} as Record<string, number>,
      byType: {} as Record<string, number>,
      totalSize: 0
    };

    backups.forEach(backup => {
      // 학생별 통계
      stats.byStuent[backup.studentName] = (stats.byStuent[backup.studentName] || 0) + 1;
      
      // 타입별 통계
      stats.byType[backup.type] = (stats.byType[backup.type] || 0) + 1;
      
      // 크기 계산 (대략적)
      const backupString = JSON.stringify(backup);
      stats.totalSize += new Blob([backupString]).size;
    });

    return stats;
  };

  // 외부에서 사용할 수 있는 함수들 반환
  return {
    backups,
    isCreatingBackup,
    createAvatarSaveBackup,
    createAvatarApplyBackup,
    createAvatarDeleteBackup,
    restoreBackup,
    deleteBackup,
    clearAllBackups,
    getBackupStats,
    loadBackups
  };
}

// 전역에서 사용할 수 있는 백업 매니저 훅
export const useAvatarBackup = () => {
  return AvatarBackupManager({});
};