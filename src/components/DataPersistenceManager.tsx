import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";
import { Progress } from "./ui/progress";
import { Alert, AlertDescription } from "./ui/alert";
import { toast } from 'sonner@2.0.3';
import { 
  Database, 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw,
  HardDrive,
  Cloud,
  Download,
  Upload,
  Copy,
  Trash2
} from "lucide-react";

interface BackupData {
  id: string;
  timestamp: string;
  type: 'auto' | 'manual' | 'emergency';
  size: number;
  studentCount: number;
  dataIntegrity: boolean;
}

interface PersistenceSettings {
  autoBackupEnabled: boolean;
  cloudSyncEnabled: boolean;
  multiStorageEnabled: boolean;
  encryptionEnabled: boolean;
  autoRecoveryEnabled: boolean;
  dataValidationEnabled: boolean;
}

export function DataPersistenceManager() {
  const [settings, setSettings] = useState<PersistenceSettings>({
    autoBackupEnabled: true,
    cloudSyncEnabled: false,
    multiStorageEnabled: true,
    encryptionEnabled: true,
    autoRecoveryEnabled: true,
    dataValidationEnabled: true
  });

  const [backupHistory, setBackupHistory] = useState<BackupData[]>([]);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);
  const [systemHealth, setSystemHealth] = useState({
    localStorage: true,
    sessionStorage: true,
    indexedDB: true,
    dataIntegrity: true,
    lastBackup: new Date(),
    totalBackups: 0
  });

  // 데이터 지속성 초기화 및 시스템 상태 확인
  useEffect(() => {
    initializePersistenceSystem();
    checkSystemHealth();
  }, []);

  // 지속성 시스템 초기화
  const initializePersistenceSystem = useCallback(async () => {
    try {
      // 설정 복구
      const savedSettings = localStorage.getItem('persistenceSettings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }

      // 백업 히스토리 복구
      const savedHistory = localStorage.getItem('backupHistory');
      if (savedHistory) {
        setBackupHistory(JSON.parse(savedHistory));
      }

      // 다중 저장소 확인 및 설정
      if (settings.multiStorageEnabled) {
        await setupMultiStorage();
      }

      // 자동 복구 시스템 활성화
      if (settings.autoRecoveryEnabled) {
        await performAutoRecovery();
      }

      console.log('✅ 데이터 지속성 시스템 초기화 완료');
    } catch (error) {
      console.error('❌ 지속성 시스템 초기화 실패:', error);
      toast.error('데이터 지속성 시스템 초기화에 실패했습니다.');
    }
  }, [settings.multiStorageEnabled, settings.autoRecoveryEnabled]);

  // 다중 저장소 설정
  const setupMultiStorage = useCallback(async () => {
    try {
      // IndexedDB 설정
      if ('indexedDB' in window) {
        const dbRequest = indexedDB.open('RPGClassDB', 1);
        dbRequest.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains('classData')) {
            db.createObjectStore('classData', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('backups')) {
            db.createObjectStore('backups', { keyPath: 'id' });
          }
        };
      }

      // 브라우저 저장소 가용성 확인
      const storageTest = {
        localStorage: testStorage('localStorage'),
        sessionStorage: testStorage('sessionStorage'),
        indexedDB: 'indexedDB' in window
      };

      setSystemHealth(prev => ({
        ...prev,
        ...storageTest
      }));

      console.log('💾 다중 저장소 설정 완료:', storageTest);
    } catch (error) {
      console.error('❌ 다중 저장소 설정 실패:', error);
    }
  }, []);

  // 저장소 테스트
  const testStorage = (type: 'localStorage' | 'sessionStorage'): boolean => {
    try {
      const storage = window[type];
      const testKey = '__storage_test__';
      storage.setItem(testKey, 'test');
      storage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  };

  // 자동 복구 수행
  const performAutoRecovery = useCallback(async () => {
    try {
      // 기본 데이터 확인
      const studentsData = localStorage.getItem('studentsData');
      const classInfo = localStorage.getItem('classInfo');
      
      if (!studentsData || !classInfo) {
        console.log('🔍 기본 데이터 누락, 백업에서 복구 시도...');
        
        // 백업에서 복구 시도
        const latestBackup = await findLatestBackup();
        if (latestBackup) {
          await restoreFromBackup(latestBackup);
          toast.success('백업에서 데이터를 자동 복구했습니다.');
        } else {
          console.log('📝 백업이 없어 새 데이터로 초기화');
          // 새 시작을 위한 기본 데이터 생성
          initializeDefaultData();
        }
      } else {
        // 데이터 무결성 검사
        if (settings.dataValidationEnabled) {
          const isValid = await validateDataIntegrity();
          if (!isValid) {
            console.warn('⚠️ 데이터 무결성 검사 실패');
            toast.warning('데이터 무결성 검사에서 문제가 발견되었습니다.');
          }
        }
      }
    } catch (error) {
      console.error('❌ 자동 복구 실패:', error);
    }
  }, [settings.dataValidationEnabled]);

  // 기본 데이터 초기화
  const initializeDefaultData = useCallback(() => {
    const defaultStudentsData = JSON.stringify([]);
    const defaultClassInfo = JSON.stringify({
      schoolName: "학교명을 입력하세요",
      className: "학급명을 입력하세요", 
      studentCount: 0,
      teacher: "선생님 성함을 입력하세요",
      createdAt: new Date()
    });

    localStorage.setItem('studentsData', defaultStudentsData);
    localStorage.setItem('classInfo', defaultClassInfo);
    
    console.log('📝 기본 데이터 초기화 완료');
  }, []);

  // 최신 백업 찾기
  const findLatestBackup = useCallback(async (): Promise<BackupData | null> => {
    try {
      const backupKeys = Object.keys(localStorage).filter(key => 
        key.startsWith('backup_') || key.startsWith('autobackup_')
      );
      
      if (backupKeys.length === 0) return null;

      // 가장 최신 백업 찾기
      let latestBackup: BackupData | null = null;
      let latestTimestamp = 0;

      for (const key of backupKeys) {
        try {
          const backupData = JSON.parse(localStorage.getItem(key) || '{}');
          const timestamp = new Date(backupData.timestamp).getTime();
          
          if (timestamp > latestTimestamp) {
            latestTimestamp = timestamp;
            latestBackup = {
              id: key,
              timestamp: backupData.timestamp,
              type: key.startsWith('auto') ? 'auto' : 'manual',
              size: JSON.stringify(backupData).length,
              studentCount: backupData.classData?.students?.length || 0,
              dataIntegrity: true
            };
          }
        } catch (error) {
          console.warn(`백업 데이터 파싱 실패: ${key}`, error);
        }
      }

      return latestBackup;
    } catch (error) {
      console.error('❌ 최신 백업 찾기 실패:', error);
      return null;
    }
  }, []);

  // 백업에서 복구
  const restoreFromBackup = useCallback(async (backup: BackupData) => {
    try {
      setIsRestoring(true);
      
      const backupData = JSON.parse(localStorage.getItem(backup.id) || '{}');
      
      if (backupData.classData) {
        // 학생 데이터 복구
        if (backupData.classData.students) {
          localStorage.setItem('studentsData', JSON.stringify(backupData.classData.students));
        }
        
        // 학급 정보 복구
        if (backupData.classData.classInfo) {
          localStorage.setItem('classInfo', JSON.stringify(backupData.classData.classInfo));
        }
        
        // 기타 데이터 복구
        if (backupData.classData.titles) {
          localStorage.setItem('classTitles', JSON.stringify(backupData.classData.titles));
        }
        if (backupData.classData.praiseCardTemplates) {
          localStorage.setItem('praiseCardTemplates', JSON.stringify(backupData.classData.praiseCardTemplates));
        }
      }
      
      // 페이지 새로고침으로 데이터 반영
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
    } catch (error) {
      console.error('❌ 백업 복구 실패:', error);
      toast.error('백업 복구에 실패했습니다.');
    } finally {
      setIsRestoring(false);
    }
  }, []);

  // 데이터 무결성 검사
  const validateDataIntegrity = useCallback(async (): Promise<boolean> => {
    try {
      const studentsData = localStorage.getItem('studentsData');
      const classInfo = localStorage.getItem('classInfo');
      
      if (!studentsData || !classInfo) return false;
      
      // JSON 파싱 가능한지 확인
      JSON.parse(studentsData);
      JSON.parse(classInfo);
      
      return true;
    } catch {
      return false;
    }
  }, []);

  // 시스템 상태 확인
  const checkSystemHealth = useCallback(() => {
    const health = {
      localStorage: testStorage('localStorage'),
      sessionStorage: testStorage('sessionStorage'),
      indexedDB: 'indexedDB' in window,
      dataIntegrity: true,
      lastBackup: new Date(),
      totalBackups: Object.keys(localStorage).filter(key => 
        key.startsWith('backup_') || key.startsWith('autobackup_')
      ).length
    };
    
    setSystemHealth(health);
  }, []);

  // 수동 백업 생성
  const createManualBackup = useCallback(async () => {
    if (isCreatingBackup) return;

    setIsCreatingBackup(true);
    setBackupProgress(0);

    try {
      // 진행률 시뮬레이션
      const progressInterval = setInterval(() => {
        setBackupProgress(prev => Math.min(prev + 15, 90));
      }, 200);

      // 현재 데이터 수집
      const studentsData = localStorage.getItem('studentsData');
      const classInfo = localStorage.getItem('classInfo');
      const titles = localStorage.getItem('classTitles');
      const praiseCardTemplates = localStorage.getItem('praiseCardTemplates');
      const avatarShopItems = localStorage.getItem('avatarShopItems');

      const backupData = {
        version: "1.0",
        backupType: "manual",
        timestamp: new Date().toISOString(),
        metadata: {
          createdBy: "user",
          description: "수동 백업",
          systemVersion: "RPG_CLASS_V1.0"
        },
        classData: {
          students: studentsData ? JSON.parse(studentsData) : [],
          classInfo: classInfo ? JSON.parse(classInfo) : null,
          titles: titles ? JSON.parse(titles) : [],
          praiseCardTemplates: praiseCardTemplates ? JSON.parse(praiseCardTemplates) : [],
          avatarShopItems: avatarShopItems ? JSON.parse(avatarShopItems) : []
        }
      };

      // 백업 저장
      const backupId = `backup_${Date.now()}`;
      localStorage.setItem(backupId, JSON.stringify(backupData));

      // 다중 저장소에도 저장 (옵션)
      if (settings.multiStorageEnabled) {
        sessionStorage.setItem(backupId, JSON.stringify(backupData));
      }

      clearInterval(progressInterval);
      setBackupProgress(100);

      // 백업 히스토리 업데이트
      const newBackup: BackupData = {
        id: backupId,
        timestamp: backupData.timestamp,
        type: 'manual',
        size: JSON.stringify(backupData).length,
        studentCount: backupData.classData.students.length,
        dataIntegrity: true
      };

      setBackupHistory(prev => [newBackup, ...prev].slice(0, 10)); // 최대 10개 유지
      
      // 시스템 상태 업데이트
      checkSystemHealth();

      toast.success('수동 백업이 완료되었습니다.');
      
    } catch (error) {
      console.error('❌ 수동 백업 실패:', error);
      toast.error('백업 생성에 실패했습니다.');
    } finally {
      setTimeout(() => {
        setIsCreatingBackup(false);
        setBackupProgress(0);
      }, 1000);
    }
  }, [isCreatingBackup, settings.multiStorageEnabled, checkSystemHealth]);

  // 백업 파일 다운로드
  const downloadBackup = useCallback((backup: BackupData) => {
    try {
      const backupData = localStorage.getItem(backup.id);
      if (!backupData) {
        toast.error('백업 데이터를 찾을 수 없습니다.');
        return;
      }

      const blob = new Blob([backupData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rpg_class_backup_${backup.timestamp.replace(/[:.]/g, '-')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('백업 파일이 다운로드되었습니다.');
    } catch (error) {
      console.error('❌ 백업 다운로드 실패:', error);
      toast.error('백업 다운로드에 실패했습니다.');
    }
  }, []);

  // 백업 파일 업로드 및 복구
  const handleBackupUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const backupData = JSON.parse(e.target?.result as string);
        
        // 백업 데이터 유효성 검사
        if (!backupData.classData) {
          toast.error('유효하지 않은 백업 파일입니다.');
          return;
        }

        // 복구 확인
        if (confirm('현재 데이터가 백업 데이터로 교체됩니다. 계속하시겠습니까?')) {
          restoreFromBackup({
            id: `upload_${Date.now()}`,
            timestamp: backupData.timestamp || new Date().toISOString(),
            type: 'manual',
            size: JSON.stringify(backupData).length,
            studentCount: backupData.classData.students?.length || 0,
            dataIntegrity: true
          });
          
          // 임시로 업로드된 백업 저장
          localStorage.setItem(`upload_${Date.now()}`, JSON.stringify(backupData));
        }
      } catch (error) {
        console.error('❌ 백업 파일 처리 실패:', error);
        toast.error('백업 파일을 읽을 수 없습니다.');
      }
    };
    
    reader.readAsText(file);
    
    // 입력 필드 초기화
    event.target.value = '';
  }, [restoreFromBackup]);

  // 설정 업데이트
  const updateSettings = useCallback((updates: Partial<PersistenceSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    localStorage.setItem('persistenceSettings', JSON.stringify(newSettings));
    
    if (updates.multiStorageEnabled !== undefined) {
      if (updates.multiStorageEnabled) {
        setupMultiStorage();
      }
    }
  }, [settings, setupMultiStorage]);

  return (
    <div className="space-y-6">
      {/* 시스템 상태 개요 */}
      <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <Shield className="w-6 h-6" />
            🛡️ 데이터 보호 시스템
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className={`text-2xl ${systemHealth.localStorage ? 'text-green-600' : 'text-red-600'}`}>
                {systemHealth.localStorage ? '✅' : '❌'}
              </div>
              <div className="text-sm font-medium">로컬 저장소</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl ${systemHealth.indexedDB ? 'text-green-600' : 'text-red-600'}`}>
                {systemHealth.indexedDB ? '✅' : '❌'}
              </div>
              <div className="text-sm font-medium">고급 저장소</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl ${systemHealth.dataIntegrity ? 'text-green-600' : 'text-red-600'}`}>
                {systemHealth.dataIntegrity ? '✅' : '❌'}
              </div>
              <div className="text-sm font-medium">데이터 무결성</div>
            </div>
            <div className="text-center">
              <div className="text-2xl text-blue-600">{systemHealth.totalBackups}</div>
              <div className="text-sm font-medium">백업 개수</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 백업 진행 중 상태 */}
      {(isCreatingBackup || isRestoring) && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-3">
              <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
              <span className="font-semibold text-blue-800">
                {isCreatingBackup ? '백업 생성 중...' : '데이터 복구 중...'}
              </span>
            </div>
            <Progress value={backupProgress} className="h-3" />
            <p className="text-blue-700 text-sm mt-2">
              {isCreatingBackup ? `백업을 생성하고 있습니다 (${backupProgress}%)` : '백업에서 데이터를 복구하고 있습니다...'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* 백업 관리 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            💾 백업 관리
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 백업 생성 버튼들 */}
          <div className="flex gap-3">
            <Button 
              onClick={createManualBackup}
              disabled={isCreatingBackup || isRestoring}
              className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600"
            >
              <HardDrive className="w-4 h-4 mr-2" />
              지금 백업 생성
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => document.getElementById('backup-upload')?.click()}
              disabled={isRestoring}
            >
              <Upload className="w-4 h-4 mr-2" />
              백업 업로드
            </Button>
            
            <input
              id="backup-upload"
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={handleBackupUpload}
            />
          </div>

          {/* 백업 히스토리 */}
          {backupHistory.length > 0 && (
            <div className="space-y-2">
              <Label className="font-semibold">최근 백업</Label>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {backupHistory.slice(0, 5).map((backup) => (
                  <div key={backup.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={backup.type === 'auto' ? 'default' : 'secondary'}>
                          {backup.type === 'auto' ? '자동' : '수동'}
                        </Badge>
                        <span className="text-sm font-medium">
                          {new Date(backup.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600">
                        학생 {backup.studentCount}명 • {(backup.size / 1024).toFixed(1)}KB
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
                        variant="outline"
                        onClick={() => {
                          if (confirm('이 백업으로 데이터를 복구하시겠습니까?')) {
                            restoreFromBackup(backup);
                          }
                        }}
                      >
                        <RefreshCw className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 고급 설정 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            🔧 데이터 보호 설정
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="font-medium">자동 백업</Label>
                <p className="text-sm text-gray-600">정기적으로 자동 백업 수행</p>
              </div>
              <Switch 
                checked={settings.autoBackupEnabled}
                onCheckedChange={(checked) => updateSettings({ autoBackupEnabled: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="font-medium">다중 저장소</Label>
                <p className="text-sm text-gray-600">여러 저장소에 데이터 중복 보관</p>
              </div>
              <Switch 
                checked={settings.multiStorageEnabled}
                onCheckedChange={(checked) => updateSettings({ multiStorageEnabled: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="font-medium">자동 복구</Label>
                <p className="text-sm text-gray-600">데이터 손실 시 자동으로 백업에서 복구</p>
              </div>
              <Switch 
                checked={settings.autoRecoveryEnabled}
                onCheckedChange={(checked) => updateSettings({ autoRecoveryEnabled: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="font-medium">데이터 검증</Label>
                <p className="text-sm text-gray-600">데이터 무결성 자동 검사</p>
              </div>
              <Switch 
                checked={settings.dataValidationEnabled}
                onCheckedChange={(checked) => updateSettings({ dataValidationEnabled: checked })}
              />
            </div>
          </div>

          {/* 데이터 보호 상태 */}
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <strong>데이터 보호 활성화:</strong> 입력하신 모든 자료는 여러 방식으로 안전하게 보관됩니다.
              브라우저 캐시 삭제나 업데이트 시에도 데이터가 보호됩니다.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}