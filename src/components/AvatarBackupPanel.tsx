import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  History,
  Download,
  Trash2,
  RefreshCw,
  Archive,
  Clock,
  User,
  Info,
  AlertTriangle
} from 'lucide-react';
import { AvatarBackupManager } from './AvatarBackupManager';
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

export function AvatarBackupPanel() {
  const [showBackupDialog, setShowBackupDialog] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<AvatarBackupData | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  // 백업 매니저 인스턴스
  const backupManager = AvatarBackupManager({
    onBackupCreated: (backupId) => {
      console.log('새 백업 생성됨:', backupId);
      // 백업 목록 새로고침 트리거
      refreshBackups();
    },
    maxBackups: 100
  });

  const { 
    backups, 
    isCreatingBackup,
    deleteBackup,
    clearAllBackups,
    getBackupStats,
    loadBackups
  } = backupManager;

  // 백업 목록 새로고침
  const refreshBackups = () => {
    loadBackups();
  };

  // 컴포넌트 마운트 시 백업 로드
  useEffect(() => {
    refreshBackups();
  }, []);

  // 백업 타입별 설정
  const getBackupTypeConfig = (type: string) => {
    switch (type) {
      case 'avatar_save':
        return {
          label: '아바타 저장',
          color: 'bg-blue-100 text-blue-800',
          icon: Archive
        };
      case 'avatar_apply':
        return {
          label: '아바타 적용',
          color: 'bg-green-100 text-green-800',
          icon: RefreshCw
        };
      case 'avatar_delete':
        return {
          label: '아바타 삭제',
          color: 'bg-red-100 text-red-800',
          icon: Trash2
        };
      default:
        return {
          label: '알 수 없음',
          color: 'bg-gray-100 text-gray-800',
          icon: Info
        };
    }
  };

  // 백업 삭제 핸들러
  const handleDeleteBackup = async (backupId: string) => {
    if (!confirm('이 백업을 삭제하시겠습니까?')) {
      return;
    }

    const success = await deleteBackup(backupId);
    if (success) {
      refreshBackups();
    }
  };

  // 전체 백업 삭제 핸들러
  const handleClearAllBackups = async () => {
    if (!confirm('모든 백업을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      return;
    }

    const success = await clearAllBackups();
    if (success) {
      refreshBackups();
    }
  };

  // 백업 상세 정보 보기
  const handleViewBackupDetail = (backup: AvatarBackupData) => {
    setSelectedBackup(backup);
    setShowDetailDialog(true);
  };

  // 백업 내보내기
  const handleExportBackup = (backup: AvatarBackupData) => {
    try {
      const dataStr = JSON.stringify(backup, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `avatar_backup_${backup.studentName}_${new Date(backup.timestamp).toLocaleDateString()}.json`;
      link.click();
      
      URL.revokeObjectURL(url);
      toast.success('백업이 내보내기되었습니다.');
    } catch (error) {
      console.error('백업 내보내기 실패:', error);
      toast.error('백업 내보내기 중 오류가 발생했습니다.');
    }
  };

  // 시간 포맷팅
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('ko-KR');
  };

  // 백업 통계
  const backupStats = getBackupStats();

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <History className="w-5 h-5" />
            아바타 백업 관리
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* 백업 통계 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="text-sm text-blue-600">전체 백업</div>
                <div className="text-lg font-semibold text-blue-800">{backupStats.total}</div>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <div className="text-sm text-green-600">저장 백업</div>
                <div className="text-lg font-semibold text-green-800">{backupStats.byType['avatar_save'] || 0}</div>
              </div>
              <div className="bg-orange-50 p-3 rounded-lg">
                <div className="text-sm text-orange-600">적용 백업</div>
                <div className="text-lg font-semibold text-orange-800">{backupStats.byType['avatar_apply'] || 0}</div>
              </div>
              <div className="bg-red-50 p-3 rounded-lg">
                <div className="text-sm text-red-600">삭제 백업</div>
                <div className="text-lg font-semibold text-red-800">{backupStats.byType['avatar_delete'] || 0}</div>
              </div>
            </div>

            {/* 백업 관리 버튼들 */}
            <div className="flex gap-2 flex-wrap">
              <Button
                onClick={() => setShowBackupDialog(true)}
                className="flex items-center gap-2"
              >
                <History className="w-4 h-4" />
                백업 목록 보기
              </Button>
              
              <Button
                variant="outline"
                onClick={refreshBackups}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                새로고침
              </Button>

              {backups.length > 0 && (
                <Button
                  variant="destructive"
                  onClick={handleClearAllBackups}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  전체 삭제
                </Button>
              )}
            </div>

            {/* 최근 백업 미리보기 */}
            {backups.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-800 mb-2">최근 백업 ({Math.min(3, backups.length)}개)</h4>
                <div className="space-y-2">
                  {backups.slice(0, 3).map((backup) => {
                    const typeConfig = getBackupTypeConfig(backup.type);
                    const TypeIcon = typeConfig.icon;
                    
                    return (
                      <div key={backup.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <TypeIcon className="w-4 h-4 text-gray-600" />
                          <span className="text-sm font-medium">{backup.studentName}</span>
                          <Badge className={`text-xs ${typeConfig.color}`}>
                            {typeConfig.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {formatTime(backup.timestamp)}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleViewBackupDetail(backup)}
                            className="h-6 w-6 p-0"
                          >
                            <Info className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 백업 없음 표시 */}
            {backups.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Archive className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p>아직 생성된 백업이 없습니다</p>
                <p className="text-sm">아바타를 저장하거나 적용하면 자동으로 백업이 생성됩니다</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 백업 목록 다이얼로그 */}
      <Dialog open={showBackupDialog} onOpenChange={setShowBackupDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>아바타 백업 목록</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            {backups.map((backup) => {
              const typeConfig = getBackupTypeConfig(backup.type);
              const TypeIcon = typeConfig.icon;
              
              return (
                <div key={backup.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <TypeIcon className="w-5 h-5 text-gray-600" />
                      <div>
                        <div className="font-medium">{backup.studentName}</div>
                        <div className="text-sm text-gray-500">{backup.id}</div>
                      </div>
                      <Badge className={typeConfig.color}>
                        {typeConfig.label}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">
                        {formatTime(backup.timestamp)}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewBackupDetail(backup)}
                      >
                        <Info className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleExportBackup(backup)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteBackup(backup.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* 백업 미리보기 정보 */}
                  <div className="text-sm text-gray-600">
                    {backup.type === 'avatar_save' && backup.avatarData && (
                      <span>아바타: {backup.avatarData.name}</span>
                    )}
                    {backup.type === 'avatar_apply' && backup.avatarData && (
                      <span>적용된 아바타: {backup.avatarData.name}</span>
                    )}
                    {backup.type === 'avatar_delete' && backup.previousData?.deletedAvatar && (
                      <span>삭제된 아바타: {backup.previousData.deletedAvatar.name}</span>
                    )}
                  </div>
                </div>
              );
            })}
            
            {backups.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                생성된 백업이 없습니다.
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* 백업 상세 다이얼로그 */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>백업 상세 정보</DialogTitle>
          </DialogHeader>
          
          {selectedBackup && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">백업 ID</label>
                  <div className="text-sm font-mono">{selectedBackup.id}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">학생</label>
                  <div className="text-sm">{selectedBackup.studentName}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">타입</label>
                  <div className="text-sm">{getBackupTypeConfig(selectedBackup.type).label}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">생성 시간</label>
                  <div className="text-sm">{formatTime(selectedBackup.timestamp)}</div>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">메타데이터</label>
                <div className="text-xs bg-gray-50 p-2 rounded mt-1">
                  <div>액션: {selectedBackup.metadata.action}</div>
                  <div>URL: {selectedBackup.metadata.url}</div>
                </div>
              </div>
              
              {selectedBackup.avatarData && (
                <div>
                  <label className="text-sm font-medium text-gray-600">아바타 데이터</label>
                  <div className="text-xs bg-gray-50 p-2 rounded mt-1 max-h-32 overflow-y-auto">
                    <pre>{JSON.stringify(selectedBackup.avatarData, null, 2)}</pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}