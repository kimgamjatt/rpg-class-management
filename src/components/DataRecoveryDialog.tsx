import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { toast } from 'sonner@2.0.3';
import { 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle, 
  Download,
  Database,
  Clock,
  Users
} from "lucide-react";

interface BackupData {
  id: string;
  timestamp: string;
  type: 'auto' | 'manual' | 'emergency';
  size: number;
  studentCount: number;
  dataIntegrity: boolean;
}

interface DataRecoveryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onDataRecovered?: () => void;
}

export function DataRecoveryDialog({ isOpen, onClose, onDataRecovered }: DataRecoveryDialogProps) {
  const [availableBackups, setAvailableBackups] = useState<BackupData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryProgress, setRecoveryProgress] = useState(0);
  const [hasDataLoss, setHasDataLoss] = useState(false);

  // 백업 검색
  useEffect(() => {
    if (isOpen) {
      searchForBackups();
      checkForDataLoss();
    }
  }, [isOpen]);

  const searchForBackups = async () => {
    setIsLoading(true);
    try {
      const backups: BackupData[] = [];
      
      // localStorage에서 백업 검색
      const localStorageBackups = Object.keys(localStorage)
        .filter(key => key.startsWith('backup_') || key.startsWith('autobackup_'))
        .map(key => {
          try {
            const data = JSON.parse(localStorage.getItem(key) || '{}');
            return {
              id: key,
              timestamp: data.timestamp || new Date().toISOString(),
              type: key.startsWith('auto') ? 'auto' as const : 'manual' as const,
              size: JSON.stringify(data).length,
              studentCount: data.classData?.students?.length || 0,
              dataIntegrity: true
            };
          } catch {
            return null;
          }
        })
        .filter(Boolean) as BackupData[];

      // sessionStorage에서 백업 검색
      const sessionBackup = sessionStorage.getItem('studentsData_backup');
      if (sessionBackup) {
        try {
          const students = JSON.parse(sessionBackup);
          backups.push({
            id: 'session_backup',
            timestamp: new Date().toISOString(),
            type: 'emergency',
            size: sessionBackup.length,
            studentCount: students.length,
            dataIntegrity: true
          });
        } catch {
          // 세션 백업 파싱 실패
        }
      }

      // 타임스탬프 순으로 정렬 (최신순)
      backups.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      setAvailableBackups(backups);
    } catch (error) {
      console.error('백업 검색 실패:', error);
      toast.error('백업 검색 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const checkForDataLoss = () => {
    const studentsData = localStorage.getItem('studentsData');
    const classInfo = localStorage.getItem('classInfo');
    
    if (!studentsData || !classInfo) {
      setHasDataLoss(true);
    } else {
      try {
        const students = JSON.parse(studentsData);
        setHasDataLoss(students.length === 0);
      } catch {
        setHasDataLoss(true);
      }
    }
  };

  const recoverFromBackup = async (backup: BackupData) => {
    if (isRecovering) return;

    const confirmMessage = `
"${new Date(backup.timestamp).toLocaleString()}" 백업으로 복구하시겠습니까?
학생 수: ${backup.studentCount}명
현재 데이터는 모두 교체됩니다.
    `.trim();

    if (!confirm(confirmMessage)) return;

    setIsRecovering(true);
    setRecoveryProgress(0);

    try {
      // 진행률 시뮬레이션
      const progressInterval = setInterval(() => {
        setRecoveryProgress(prev => Math.min(prev + 20, 80));
      }, 300);

      let recovered = false;

      if (backup.id === 'session_backup') {
        // 세션 저장소에서 복구
        const sessionData = sessionStorage.getItem('studentsData_backup');
        if (sessionData) {
          localStorage.setItem('studentsData', sessionData);
          recovered = true;
        }
      } else {
        // 일반 백업에서 복구
        const backupData = localStorage.getItem(backup.id);
        if (backupData) {
          const data = JSON.parse(backupData);
          
          if (data.classData) {
            // 학생 데이터 복구
            if (data.classData.students) {
              localStorage.setItem('studentsData', JSON.stringify(data.classData.students));
            }
            
            // 학급 정보 복구
            if (data.classData.classInfo) {
              localStorage.setItem('classInfo', JSON.stringify(data.classData.classInfo));
            }
            
            // 기타 데이터 복구
            if (data.classData.titles) {
              localStorage.setItem('classTitles', JSON.stringify(data.classData.titles));
            }
            if (data.classData.praiseCardTemplates) {
              localStorage.setItem('praiseCardTemplates', JSON.stringify(data.classData.praiseCardTemplates));
            }
            if (data.classData.avatarShopItems) {
              localStorage.setItem('avatarShopItems', JSON.stringify(data.classData.avatarShopItems));
            }
            
            recovered = true;
          }
        }
      }

      clearInterval(progressInterval);
      setRecoveryProgress(100);

      if (recovered) {
        toast.success('데이터 복구가 완료되었습니다. 페이지를 새로고침합니다.');
        
        // 복구 완료 콜백 호출
        onDataRecovered?.();
        
        // 페이지 새로고침으로 데이터 반영
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        toast.error('백업 데이터를 찾을 수 없습니다.');
        setRecoveryProgress(0);
      }

    } catch (error) {
      console.error('데이터 복구 실패:', error);
      toast.error('데이터 복구에 실패했습니다.');
      setRecoveryProgress(0);
    } finally {
      setTimeout(() => {
        setIsRecovering(false);
      }, 2000);
    }
  };

  const downloadBackup = (backup: BackupData) => {
    try {
      let backupData;
      
      if (backup.id === 'session_backup') {
        const sessionData = sessionStorage.getItem('studentsData_backup');
        if (!sessionData) return;
        
        backupData = JSON.stringify({
          version: "1.0",
          backupType: "emergency",
          timestamp: backup.timestamp,
          classData: {
            students: JSON.parse(sessionData)
          }
        }, null, 2);
      } else {
        backupData = localStorage.getItem(backup.id);
        if (!backupData) return;
        
        // 보기 좋게 포맷팅
        backupData = JSON.stringify(JSON.parse(backupData), null, 2);
      }

      const blob = new Blob([backupData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rpg_class_recovery_${backup.timestamp.replace(/[:.]/g, '-')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('백업 파일이 다운로드되었습니다.');
    } catch (error) {
      console.error('백업 다운로드 실패:', error);
      toast.error('백업 다운로드에 실패했습니다.');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-blue-600" />
            🔄 데이터 복구 센터
          </DialogTitle>
          <DialogDescription>
            백업된 데이터를 찾아 복구합니다.
          </DialogDescription>
        </DialogHeader>

        {/* 데이터 손실 경고 */}
        {hasDataLoss && (
          <Alert className="bg-red-50 border-red-200">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              <strong>데이터 손실 감지:</strong> 현재 학급 데이터가 없거나 손상되었습니다. 
              아래 백업 중 하나를 선택하여 복구하세요.
            </AlertDescription>
          </Alert>
        )}

        {/* 복구 진행 중 */}
        {isRecovering && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-3">
                <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
                <span className="font-semibold text-blue-800">데이터 복구 중...</span>
              </div>
              <Progress value={recoveryProgress} className="h-3 mb-2" />
              <p className="text-blue-700 text-sm">
                백업에서 데이터를 복구하고 있습니다 ({recoveryProgress}%)
              </p>
            </CardContent>
          </Card>
        )}

        {/* 백업 로딩 중 */}
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-center space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-gray-600" />
              <p className="text-gray-600">백업 검색 중...</p>
            </div>
          </div>
        ) : availableBackups.length === 0 ? (
          <Alert className="bg-yellow-50 border-yellow-200">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              사용 가능한 백업을 찾을 수 없습니다. 
              수동으로 백업 파일을 업로드하거나 새로 시작해야 합니다.
            </AlertDescription>
          </Alert>
        ) : (
          /* 백업 목록 */
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <Database className="w-4 h-4" />
              발견된 백업 ({availableBackups.length}개)
            </h3>
            
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {availableBackups.map((backup) => (
                <Card key={backup.id} className="hover:bg-gray-50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={
                            backup.type === 'auto' ? 'default' : 
                            backup.type === 'manual' ? 'secondary' : 'destructive'
                          }>
                            {backup.type === 'auto' ? '자동' : 
                             backup.type === 'manual' ? '수동' : '응급'}
                          </Badge>
                          <span className="text-sm font-medium">
                            {new Date(backup.timestamp).toLocaleString()}
                          </span>
                          {backup.dataIntegrity && (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          )}
                        </div>
                        <div className="text-xs text-gray-600 space-x-4">
                          <span className="flex items-center gap-1 inline-flex">
                            <Users className="w-3 h-3" />
                            학생 {backup.studentCount}명
                          </span>
                          <span className="flex items-center gap-1 inline-flex">
                            <Database className="w-3 h-3" />
                            {(backup.size / 1024).toFixed(1)}KB
                          </span>
                          <span className="flex items-center gap-1 inline-flex">
                            <Clock className="w-3 h-3" />
                            {Math.floor((Date.now() - new Date(backup.timestamp).getTime()) / (1000 * 60 * 60))}시간 전
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadBackup(backup)}
                        >
                          <Download className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => recoverFromBackup(backup)}
                          disabled={isRecovering}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <RefreshCw className="w-3 h-3 mr-1" />
                          복구
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* 작업 버튼 */}
        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={onClose} className="flex-1">
            닫기
          </Button>
          <Button 
            onClick={searchForBackups}
            disabled={isLoading || isRecovering}
            className="flex-1"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            다시 검색
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}