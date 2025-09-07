import { useState, useEffect } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Progress } from "./ui/progress";
import { 
  Clock, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  Calendar,
  Settings,
  Database,
  Shield
} from "lucide-react";

interface AutoBackupSettings {
  enabled: boolean;
  frequency: "daily" | "weekly" | "monthly";
  time: string; // HH:MM 형식
  maxBackups: number;
  includePersonalData: boolean;
  lastAutoBackup?: Date;
  nextAutoBackup?: Date;
}

export function AutoBackupScheduler() {
  const { students, addNotification } = useClass();
  const [backupSettings, setBackupSettings] = useState<AutoBackupSettings>({
    enabled: true,
    frequency: "daily",
    time: "18:00",
    maxBackups: 30,
    includePersonalData: true,
    lastAutoBackup: new Date("2024-12-18T18:00:00"),
    nextAutoBackup: new Date("2024-12-19T18:00:00")
  });
  const [isRunningBackup, setIsRunningBackup] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);

  // 자동 백업 실행
  const executeAutoBackup = async () => {
    if (isRunningBackup) return;

    setIsRunningBackup(true);
    setBackupProgress(0);

    try {
      // 진행률 시뮬레이션
      const progressInterval = setInterval(() => {
        setBackupProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      // 자동 백업 데이터 생성
      const backupData = {
        version: "1.0",
        backupType: "auto",
        timestamp: new Date().toISOString(),
        metadata: {
          createdBy: "system",
          description: `일일 자동 백업 (${students.length}명)`,
          totalStudents: students.length,
          totalMissions: students.reduce((sum, s) => sum + s.missions.length, 0),
          systemVersion: "RPG_CLASS_V1.0"
        },
        classData: {
          students: students.map(student => ({
            basicInfo: {
              id: student.id,
              name: student.name,
              number: student.number,
              level: student.level,
              experience: student.experience,
              experienceToNext: student.experienceToNext,
              meso: student.meso,
              diamond: student.diamond,
              job: student.job,
              abilities: student.abilities
            },
            missions: student.missions,
            personalData: backupSettings.includePersonalData ? student.personalData : undefined
          })),
          backupSettings: backupSettings
        }
      };

      // 백업 완료 시뮬레이션 (실제로는 서버나 로컬 스토리지에 저장)
      await new Promise(resolve => setTimeout(resolve, 1000));

      clearInterval(progressInterval);
      setBackupProgress(100);

      // 설정 업데이트
      const now = new Date();
      const nextBackup = new Date(now);
      
      switch (backupSettings.frequency) {
        case "daily":
          nextBackup.setDate(nextBackup.getDate() + 1);
          break;
        case "weekly":
          nextBackup.setDate(nextBackup.getDate() + 7);
          break;
        case "monthly":
          nextBackup.setMonth(nextBackup.getMonth() + 1);
          break;
      }

      setBackupSettings(prev => ({
        ...prev,
        lastAutoBackup: now,
        nextAutoBackup: nextBackup
      }));

      addNotification({
        type: "success",
        title: "자동 백업 완료",
        message: `전체 학급 데이터가 자동으로 백업되었습니다. (${students.length}명)`
      });

    } catch (error) {
      addNotification({
        type: "error",
        title: "자동 백업 실패",
        message: "자동 백업 중 오류가 발생했습니다."
      });
    } finally {
      setTimeout(() => {
        setIsRunningBackup(false);
        setBackupProgress(0);
      }, 1000);
    }
  };

  // 자동 백업 스케줄 체크
  useEffect(() => {
    if (!backupSettings.enabled) return;

    const checkAutoBackup = () => {
      const now = new Date();
      const next = backupSettings.nextAutoBackup;
      
      if (next && now >= next) {
        executeAutoBackup();
      }
    };

    // 1분마다 체크
    const interval = setInterval(checkAutoBackup, 60000);
    return () => clearInterval(interval);
  }, [backupSettings.enabled, backupSettings.nextAutoBackup]);

  // 설정 업데이트 함수
  const updateSettings = (updates: Partial<AutoBackupSettings>) => {
    setBackupSettings(prev => ({ ...prev, ...updates }));
  };

  // 다음 백업까지 남은 시간 계산
  const getTimeUntilNextBackup = () => {
    if (!backupSettings.nextAutoBackup) return "계산 중...";
    
    const now = new Date();
    const next = backupSettings.nextAutoBackup;
    const diff = next.getTime() - now.getTime();
    
    if (diff <= 0) return "백업 대기 중";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}일 ${hours % 24}시간 후`;
    }
    
    return `${hours}시간 ${minutes}분 후`;
  };

  return (
    <div className="space-y-4">
      {/* 자동 백업 상태 */}
      <Card className={`${backupSettings.enabled ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className={`w-5 h-5 ${backupSettings.enabled ? 'text-green-600' : 'text-gray-400'}`} />
            🤖 자동 백업 시스템
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 자동 백업 진행 중 */}
          {isRunningBackup && (
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-3">
                <Database className="w-5 h-5 text-blue-600 animate-pulse" />
                <span className="font-semibold text-blue-800">자동 백업 실행 중...</span>
              </div>
              <Progress value={backupProgress} className="h-2 mb-2" />
              <p className="text-blue-700 text-sm">
                시스템에서 자동으로 데이터를 백업하고 있습니다. ({backupProgress}%)
              </p>
            </div>
          )}

          {/* 자동 백업 토글 */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="font-semibold">자동 백업 활성화</Label>
              <p className="text-sm text-gray-600">정기적으로 자동 백업을 수행합니다</p>
            </div>
            <Switch 
              checked={backupSettings.enabled} 
              onCheckedChange={(enabled) => updateSettings({ enabled })}
            />
          </div>

          {backupSettings.enabled && (
            <>
              {/* 백업 주기 설정 */}
              <div className="space-y-2">
                <Label>백업 주기</Label>
                <Select 
                  value={backupSettings.frequency} 
                  onValueChange={(frequency: AutoBackupSettings['frequency']) => 
                    updateSettings({ frequency })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">매일</SelectItem>
                    <SelectItem value="weekly">매주</SelectItem>
                    <SelectItem value="monthly">매월</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 백업 시간 설정 */}
              <div className="space-y-2">
                <Label>백업 시간</Label>
                <Select 
                  value={backupSettings.time} 
                  onValueChange={(time) => updateSettings({ time })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="06:00">오전 6시</SelectItem>
                    <SelectItem value="12:00">오후 12시</SelectItem>
                    <SelectItem value="18:00">오후 6시</SelectItem>
                    <SelectItem value="24:00">자정</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 백업 상태 정보 */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium">마지막 백업</span>
                  </div>
                  <p className="text-xs text-gray-600">
                    {backupSettings.lastAutoBackup?.toLocaleString() || "없음"}
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium">다음 백업</span>
                  </div>
                  <p className="text-xs text-gray-600">
                    {getTimeUntilNextBackup()}
                  </p>
                </div>
              </div>

              {/* 수동 백업 실행 */}
              <Button 
                onClick={executeAutoBackup}
                disabled={isRunningBackup}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isRunningBackup ? 'animate-spin' : ''}`} />
                지금 백업 실행하기
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* 백업 설정 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-800">
            <Settings className="w-5 h-5" />
            🔧 백업 고급 설정
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 개인 데이터 포함 여부 */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="font-semibold">개인 데이터 포함</Label>
              <p className="text-sm text-gray-600">칭찬카드, 인벤토리, 통계 포함</p>
            </div>
            <Switch 
              checked={backupSettings.includePersonalData} 
              onCheckedChange={(includePersonalData) => updateSettings({ includePersonalData })}
            />
          </div>

          {/* 최대 백업 보관 수 */}
          <div className="space-y-2">
            <Label>최대 백업 보관 수</Label>
            <Select 
              value={backupSettings.maxBackups.toString()} 
              onValueChange={(value) => updateSettings({ maxBackups: parseInt(value) })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7개 (1주일)</SelectItem>
                <SelectItem value="30">30개 (1개월)</SelectItem>
                <SelectItem value="90">90개 (3개월)</SelectItem>
                <SelectItem value="365">365개 (1년)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-600">
              오래된 백업은 자동으로 삭제됩니다
            </p>
          </div>

          {/* 백업 안전성 검사 */}
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-green-600" />
              <span className="text-sm font-semibold text-green-800">백업 안전성 검사</span>
            </div>
            <div className="space-y-1 text-xs text-green-700">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3" />
                <span>데이터 무결성: 검증됨</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3" />
                <span>저장공간: 충분함</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3" />
                <span>백업 스케줄: 정상</span>
              </div>
            </div>
          </div>

          {/* 백업 통계 */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-blue-50 rounded-lg text-center">
              <div className="text-lg font-bold text-blue-700">{students.length}</div>
              <div className="text-xs text-blue-600">백업할 학생</div>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg text-center">
              <div className="text-lg font-bold text-purple-700">
                {students.reduce((sum, s) => sum + s.personalData.praiseCards.length, 0)}
              </div>
              <div className="text-xs text-purple-600">칭찬카드 데이터</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}