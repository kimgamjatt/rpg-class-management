import { useState, useRef } from "react";
import { useClass } from "./ClassContextFixed";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ScrollArea } from "./ui/scroll-area";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  Database, 
  Download, 
  Upload, 
  Shield, 
  Clock, 
  Users,
  User,
  FileText,
  CheckCircle,
  AlertTriangle,
  Trash2,
  RefreshCw,
  Save,
  FolderOpen,
  History,
  Calendar,
  Settings,
  Archive,
  HardDrive
} from "lucide-react";
import { AutoBackupScheduler } from "./AutoBackupScheduler";
import { copyToClipboard } from '../utils/clipboard';

interface BackupRecord {
  id: string;
  type: "individual" | "class" | "auto";
  studentId?: string;
  studentName?: string;
  filename: string;
  timestamp: Date;
  size: number;
  description: string;
  status: "success" | "error" | "pending";
}

export function DataBackupPanel() {
  const { 
    students, 
    addNotification, 
    exportData, 
    importData, 
    saveToStorage, 
    loadFromStorage,
    isLoading,
    error,
    clearError
  } = useClass();
  const [selectedStudent, setSelectedStudent] = useState("");
  const [backupHistory, setBackupHistory] = useState<BackupRecord[]>([
    {
      id: "backup-001",
      type: "class",
      filename: "class_backup_20241219_103000.json",
      timestamp: new Date("2024-12-19T10:30:00"),
      size: 234567,
      description: "전체 학급 데이터 수동 백업",
      status: "success"
    },
    {
      id: "backup-002",
      type: "individual",
      studentId: "student-1",
      studentName: "김민수",
      filename: "student_1_backup_20241219_092000.json",
      timestamp: new Date("2024-12-19T09:20:00"),
      size: 45678,
      description: "김민수 개별 데이터 백업",
      status: "success"
    },
    {
      id: "backup-003",
      type: "auto",
      filename: "auto_backup_20241218_180000.json",
      timestamp: new Date("2024-12-18T18:00:00"),
      size: 189234,
      description: "일일 자동 백업",
      status: "success"
    }
  ]);
  const [isBackupInProgress, setIsBackupInProgress] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<BackupRecord | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 개별 학생 데이터 백업
  const backupStudentData = async (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    setIsBackupInProgress(true);
    setBackupProgress(0);

    try {
      // 백업 진행률 시뮬레이션
      const progressInterval = setInterval(() => {
        setBackupProgress(prev => Math.min(prev + 10, 90));
      }, 100);

      // 학생 데이터 수집
      const backupData = {
        version: "1.0",
        backupType: "individual",
        timestamp: new Date().toISOString(),
        studentData: {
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
          personalData: student.personalData
        }
      };

      // JSON 파일로 다운로드
      const dataStr = JSON.stringify(backupData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${student.name}_backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      clearInterval(progressInterval);
      setBackupProgress(100);

      // 백업 히스토리 추가
      const newBackup: BackupRecord = {
        id: `backup-${Date.now()}`,
        type: "individual",
        studentId: student.id,
        studentName: student.name,
        filename: `${student.name}_backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`,
        timestamp: new Date(),
        size: dataBlob.size,
        description: `${student.name} 개별 데이터 백업`,
        status: "success"
      };

      setBackupHistory(prev => [newBackup, ...prev]);

      addNotification({
        type: "success",
        title: "백업 완료",
        message: `${student.name} 학생의 데이터가 성공적으로 백업되었습니다.`
      });

    } catch (error) {
      addNotification({
        type: "error",
        title: "백업 실패",
        message: "데이터 백업 중 오류가 발생했습니다."
      });
    } finally {
      setTimeout(() => {
        setIsBackupInProgress(false);
        setBackupProgress(0);
      }, 500);
    }
  };

  // 전체 학급 데이터 백업 (새로운 시스템 사용)
  const backupClassData = async () => {
    setIsBackupInProgress(true);
    setBackupProgress(0);

    try {
      const progressInterval = setInterval(() => {
        setBackupProgress(prev => Math.min(prev + 5, 90));
      }, 150);

      // Context의 exportData 함수 사용
      const dataStr = exportData();
      if (!dataStr) {
        throw new Error("데이터 내보내기 실패");
      }

      // JSON 파일로 다운로드
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `class_backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      clearInterval(progressInterval);
      setBackupProgress(100);

      // 백업 히스토리 추가
      const newBackup: BackupRecord = {
        id: `backup-${Date.now()}`,
        type: "class",
        filename: `class_backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`,
        timestamp: new Date(),
        size: dataBlob.size,
        description: `전체 학급 데이터 백업 (${students.length}명)`,
        status: "success"
      };

      setBackupHistory(prev => [newBackup, ...prev]);

      addNotification({
        type: "success",
        title: "전체 백업 완료",
        message: `전체 학급 데이터가 성공적으로 백업되었습니다. (${students.length}명)`
      });

    } catch (error) {
      addNotification({
        type: "error",
        title: "백업 실패",
        message: "전체 데이터 백업 중 오류가 발생했습니다."
      });
    } finally {
      setTimeout(() => {
        setIsBackupInProgress(false);
        setBackupProgress(0);
      }, 500);
    }
  };

  // 파일 내용을 저장하기 위한 state
  const [fileContent, setFileContent] = useState<string>("");

  // 파일에서 데이터 복원 (개선된 버전)
  const handleFileRestore = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsBackupInProgress(true);
    clearError();

    try {
      const text = await file.text();
      setFileContent(text); // 파일 내용 저장
      
      // 기본 유효성 검사
      const backupData = JSON.parse(text);
      
      // 복원 확인 다이얼로그용으로 데이터 설정
      setSelectedBackup({
        id: "file-restore",
        type: backupData.backupType || "class",
        filename: file.name,
        timestamp: new Date(backupData.exportDate || backupData.timestamp || Date.now()),
        size: file.size,
        description: `파일에서 복원: ${file.name}`,
        status: "pending"
      });

      setRestoreDialogOpen(true);

      addNotification({
        type: "info",
        title: "복원 파일 준비됨",
        message: `${file.name} 파일이 로드되었습니다. 복원을 진행하시겠습니까?`
      });

    } catch (error) {
      addNotification({
        type: "error",
        title: "파일 로드 실패",
        message: "백업 파일을 읽는 중 오류가 발생했습니다. 올바른 JSON 파일인지 확인해주세요."
      });
    } finally {
      setIsBackupInProgress(false);
      // 파일 입력 초기화
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // 데이터 복원 실행 (개선된 버전)
  const executeRestore = async () => {
    if (!selectedBackup || !fileContent) return;

    setIsBackupInProgress(true);
    
    try {
      // Context의 importData 함수 사용
      const success = await importData(fileContent);
      
      if (success) {
        addNotification({
          type: "success",
          title: "복원 완료",
          message: "데이터가 성공적으로 복원되었습니다."
        });
        
        // 백업 히스토리에 복원 기록 추가
        const restoreRecord: BackupRecord = {
          id: `restore-${Date.now()}`,
          type: selectedBackup.type,
          filename: `복원됨: ${selectedBackup.filename}`,
          timestamp: new Date(),
          size: selectedBackup.size,
          description: `파일 복원: ${selectedBackup.filename}`,
          status: "success"
        };
        
        setBackupHistory(prev => [restoreRecord, ...prev]);
      }
    } catch (error) {
      addNotification({
        type: "error",
        title: "복원 실패",
        message: "데이터 복원 중 오류가 발생했습니다."
      });
    } finally {
      setIsBackupInProgress(false);
      setRestoreDialogOpen(false);
      setSelectedBackup(null);
      setFileContent("");
    }
  };

  // 로컬 스토리지 저장 기능
  const handleManualSave = async () => {
    setIsBackupInProgress(true);
    try {
      const success = await saveToStorage();
      if (success) {
        addNotification({
          type: "success",
          title: "저장 완료",
          message: "데이터가 브라우저 저장소에 저장되었습니다."
        });
      }
    } catch (error) {
      addNotification({
        type: "error",
        title: "저장 실패",
        message: "데이터 저장 중 오류가 발생했습니다."
      });
    } finally {
      setIsBackupInProgress(false);
    }
  };

  // 로컬 스토리지 로드 기능
  const handleManualLoad = async () => {
    setIsBackupInProgress(true);
    try {
      const success = await loadFromStorage();
      if (success) {
        addNotification({
          type: "success",
          title: "로드 완료",
          message: "브라우저 저장소에서 데이터를 불러왔습니다."
        });
      }
    } catch (error) {
      addNotification({
        type: "error",
        title: "로드 실패",
        message: "데이터 로드 중 오류가 발생했습니다."
      });
    } finally {
      setIsBackupInProgress(false);
    }
  };

  // 파일 크기 포맷팅
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  // 백업 유형별 아이콘
  const getBackupTypeIcon = (type: BackupRecord['type']) => {
    switch (type) {
      case 'individual': return <User className="w-4 h-4" />;
      case 'class': return <Users className="w-4 h-4" />;
      case 'auto': return <RefreshCw className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  // 백업 유형별 색상
  const getBackupTypeColor = (type: BackupRecord['type']) => {
    switch (type) {
      case 'individual': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'class': return 'bg-green-100 text-green-800 border-green-200';
      case 'auto': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Database className="w-6 h-6 text-indigo-600" />
          <h1 className="text-indigo-800 font-semibold text-xl">
            💾 데이터 백업 & 복원
          </h1>
          <Database className="w-6 h-6 text-indigo-600" />
        </div>
        
        <div className="flex items-center gap-2">
          <Badge className="bg-green-100 text-green-800 border-green-200">
            {students.length}명 등록
          </Badge>
          <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200">
            {backupHistory.length}개 백업
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="backup" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-indigo-100">
          <TabsTrigger value="backup" className="data-[state=active]:bg-indigo-200">백업 생성</TabsTrigger>
          <TabsTrigger value="restore" className="data-[state=active]:bg-indigo-200">데이터 복원</TabsTrigger>
          <TabsTrigger value="auto" className="data-[state=active]:bg-indigo-200">자동 백업</TabsTrigger>
          <TabsTrigger value="history" className="data-[state=active]:bg-indigo-200">백업 히스토리</TabsTrigger>
        </TabsList>

        {/* 백업 생성 탭 */}
        <TabsContent value="backup" className="space-y-4">
          {/* 백업 진행 상태 */}
          {isBackupInProgress && (
            <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Archive className="w-6 h-6 text-indigo-600 animate-pulse" />
                  <h3 className="text-indigo-800 font-semibold">백업 진행 중...</h3>
                </div>
                <Progress value={backupProgress} className="h-3 mb-3" />
                <p className="text-indigo-600 text-sm">
                  데이터를 안전하게 백업하고 있습니다. ({backupProgress}%)
                </p>
              </CardContent>
            </Card>
          )}

          {/* 개별 학생 백업 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <User className="w-5 h-5" />
                👤 개별 학생 백업
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>백업할 학생 선택</Label>
                <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                  <SelectTrigger>
                    <SelectValue placeholder="학생을 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map(student => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.name} ({student.number}번) - Lv.{student.level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <Button 
                onClick={() => selectedStudent && backupStudentData(selectedStudent)}
                disabled={!selectedStudent || isBackupInProgress}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
              >
                <Download className="w-4 h-4 mr-2" />
                개별 백업 생성
              </Button>
              
              <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
                선택한 학생의 모든 데이터(레벨, 경험치, 미션, 칭찬카드 등)를 JSON 파일로 백업합니다.
              </div>
            </CardContent>
          </Card>

          {/* 전체 학급 백업 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Users className="w-5 h-5" />
                👥 전체 학급 백업
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 bg-green-50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-700">{students.length}</div>
                  <div className="text-sm text-green-600">등록 학생</div>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-yellow-700">
                    {students.reduce((sum, s) => sum + s.missions.length, 0)}
                  </div>
                  <div className="text-sm text-yellow-600">총 미션</div>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-purple-700">
                    {students.reduce((sum, s) => sum + s.personalData.praiseCards.length, 0)}
                  </div>
                  <div className="text-sm text-purple-600">칭찬카드</div>
                </div>
              </div>
              
              <Button 
                onClick={backupClassData}
                disabled={isBackupInProgress}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
              >
                <Download className="w-4 h-4 mr-2" />
                전체 학급 백업 생성
              </Button>
              
              <div className="p-3 bg-green-50 rounded-lg text-sm text-green-700">
                전체 학급의 모든 학생 데이터를 하나의 JSON 파일로 백업합니다.
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 데이터 복원 탭 */}
        <TabsContent value="restore" className="space-y-4">
          {/* 로컬 스토리지 관리 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Database className="w-5 h-5" />
                💾 브라우저 저장소 관리
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  onClick={handleManualSave}
                  disabled={isBackupInProgress}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                >
                  <Save className="w-4 h-4 mr-2" />
                  브라우저에 저장
                </Button>
                <Button
                  onClick={handleManualLoad}
                  disabled={isBackupInProgress}
                  variant="outline"
                  className="border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                >
                  <Database className="w-4 h-4 mr-2" />
                  브라우저에서 불러오기
                </Button>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
                브라우저 저장소에 데이터를 자동으로 저장하고 불러올 수 있습니다. 
                데이터는 이 브라우저에만 저장되며 다른 기기에서는 접근할 수 없습니다.
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Upload className="w-5 h-5" />
                📤 파일에서 복원
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-indigo-300 rounded-lg p-8 text-center bg-indigo-50">
                <HardDrive className="w-12 h-12 text-indigo-500 mx-auto mb-4" />
                <h3 className="text-indigo-800 font-semibold mb-2">백업 파일 선택</h3>
                <p className="text-indigo-600 text-sm mb-4">
                  이전에 백업한 JSON 파일을 선택하여 데이터를 복원하세요
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileRestore}
                  className="hidden"
                  disabled={isBackupInProgress}
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isBackupInProgress}
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
                >
                  <FolderOpen className="w-4 h-4 mr-2" />
                  {isBackupInProgress ? "처리 중..." : "파일 선택하기"}
                </Button>
              </div>
              
              <Alert>
                <AlertTriangle className="w-4 h-4" />
                <AlertDescription>
                  <strong>주의:</strong> 데이터 복원 시 현재 데이터가 덮어씌워질 수 있습니다. 
                  복원 전에 현재 데이터를 백업하는 것을 권장합니다.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* 빠른 복원 (최근 백업) */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <History className="w-5 h-5" />
                ⚡ 빠른 복원
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {backupHistory.slice(0, 3).map(backup => (
                  <div key={backup.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {getBackupTypeIcon(backup.type)}
                      <div>
                        <div className="font-medium text-gray-800">{backup.filename}</div>
                        <div className="text-sm text-gray-600">
                          {backup.timestamp.toLocaleString()} · {formatFileSize(backup.size)}
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedBackup(backup);
                        setRestoreDialogOpen(true);
                      }}
                    >
                      복원
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 자동 백업 탭 */}
        <TabsContent value="auto" className="space-y-4">
          <AutoBackupScheduler />
        </TabsContent>

        {/* 백업 히스토리 탭 */}
        <TabsContent value="history" className="space-y-4">
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <History className="w-5 h-5" />
                📋 백업 히스토리
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {backupHistory.map(backup => (
                    <div key={backup.id} className="p-4 border rounded-lg bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {getBackupTypeIcon(backup.type)}
                          <Badge className={getBackupTypeColor(backup.type)}>
                            {backup.type === 'individual' ? '개별' :
                             backup.type === 'class' ? '전체' : '자동'}
                          </Badge>
                          {backup.studentName && (
                            <Badge variant="outline">{backup.studentName}</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className="bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            성공
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="font-medium text-gray-800">{backup.filename}</div>
                        <div className="text-sm text-gray-600">{backup.description}</div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {backup.timestamp.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <HardDrive className="w-3 h-3" />
                            {formatFileSize(backup.size)}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedBackup(backup);
                            setRestoreDialogOpen(true);
                          }}
                        >
                          <Upload className="w-3 h-3 mr-1" />
                          복원
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          삭제
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 복원 확인 다이얼로그 */}
      <Dialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-orange-600" />
              데이터 복원 확인
            </DialogTitle>
            <DialogDescription>
              선택한 백업으로 데이터를 복원하시겠습니까? 현재 데이터가 대체됩니다.
            </DialogDescription>
          </DialogHeader>
          
          {selectedBackup && (
            <div className="space-y-4">
              <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-orange-600" />
                  <span className="font-semibold text-orange-800">주의사항</span>
                </div>
                <p className="text-orange-700 text-sm">
                  현재 데이터가 백업 데이터로 덮어씌워집니다. 이 작업은 되돌릴 수 없습니다.
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="font-medium">복원할 백업 정보:</div>
                <div className="p-3 bg-gray-50 rounded text-sm">
                  <div><strong>파일명:</strong> {selectedBackup.filename}</div>
                  <div><strong>생성일시:</strong> {selectedBackup.timestamp.toLocaleString()}</div>
                  <div><strong>크기:</strong> {formatFileSize(selectedBackup.size)}</div>
                  <div><strong>설명:</strong> {selectedBackup.description}</div>
                </div>
              </div>
              
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setRestoreDialogOpen(false)}>
                  취소
                </Button>
                <Button 
                  onClick={executeRestore}
                  className="bg-orange-500 hover:bg-orange-600"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  복원 실행하기
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}