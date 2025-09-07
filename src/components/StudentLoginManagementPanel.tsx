import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  QrCode, 
  Copy, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  User, 
  Key, 
  Link, 
  Download,
  Settings,
  CheckCircle,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';
import { useClass } from './ClassContextFixed';
import { toast } from 'sonner@2.0.3';
import QRCode from 'qrcode';
import { useClipboard } from '../utils/useClipboard';

interface StudentLoginInfo {
  studentId: string;
  studentName: string;
  studentNumber?: number;
  loginUrl: string;
  password: string;
  qrCodeDataUrl: string;
  isActive: boolean;
  lastLoginDate?: Date;
  loginCount: number;
}

export function StudentLoginManagementPanel() {
  const { students, updateStudentData } = useClass();
  const [studentLogins, setStudentLogins] = useState<StudentLoginInfo[]>([]);
  const [showPasswords, setShowPasswords] = useState<{[key: string]: boolean}>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentLoginInfo | null>(null);
  const [manualCopyDialog, setManualCopyDialog] = useState<{text: string, label: string} | null>(null);
  const { 
    copy: copyToClipboard, 
    copied, 
    isCopying, 
    isSupported: isClipboardSupported,
    supportLevel 
  } = useClipboard();

  // 비밀번호 생성 함수 - 숫자만 사용 (StudentLogin.tsx와 동일)
  const generatePassword = (studentName: string, studentNumber?: number) => {
    // 1000 + 학생번호로 4자리 숫자 비밀번호 생성
    return studentNumber ? (1000 + studentNumber).toString() : '1001';
  };

  // QR 코드 생성 함수
  const generateQRCode = async (url: string): Promise<string> => {
    try {
      console.log('QR 코드 생성 URL:', url);
      const result = await QRCode.toDataURL(url, {
        width: 200,
        margin: 2,
        color: {
          dark: '#4a4658',
          light: '#ffffff'
        }
      });
      console.log('QR 코드 생성 성공, 크기:', result.length);
      return result;
    } catch (error) {
      console.error('QR 코드 생성 실패:', error);
      return '';
    }
  };

  // 안전한 Base64 인코딩 함수 (UTF-8 지원)
  const safeBase64Encode = (str: string): string => {
    try {
      // UTF-8 문자열을 바이트 배열로 변환 후 Base64 인코딩
      return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => {
        return String.fromCharCode(parseInt(p1, 16));
      }));
    } catch (error) {
      // 에러 발생 시 간단한 해시 생성
      console.warn('Base64 encoding failed, using simple hash:', error);
      return encodeURIComponent(str).replace(/[^a-zA-Z0-9]/g, '');
    }
  };

  // 실제 배포 URL 가져오기
  const getBaseUrl = () => {
    // 실제 배포된 사이트의 URL을 사용
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      // 개발 환경에서는 현재 URL 사용하되 경고 표시
      console.warn('개발 환경에서는 QR 코드가 외부에서 접근되지 않습니다.');
      return `${window.location.protocol}//${window.location.host}`;
    }
    
    // 배포 환경에서는 현재 URL 사용
    return `${window.location.protocol}//${window.location.host}`;
  };

  // 학생별 로그인 정보 생성 (개별 학생 경로 방식)
  const generateStudentLogin = async (student: any): Promise<StudentLoginInfo> => {
    const studentId = student.id;
    const password = generatePassword(student.name, student.number);
    
    const baseUrl = getBaseUrl();
    
    // 간단한 토큰 생성 (디버깅을 위해 더 단순하게)
    const token = btoa(`${studentId}:${password}`).replace(/[+/=]/g, (match) => {
      return { '+': '-', '/': '_', '=': '' }[match] || match;
    });
    
    // 🆕 개별 학생 경로 URL 생성 (새로운 방식)
    const loginUrl = `${baseUrl}/student/${encodeURIComponent(studentId)}?token=${token}`;
    
    console.log(`🆕 개별 학생 페이지 QR 생성:`, {
      학생: student.name,
      baseUrl,
      studentId,
      password,
      token,
      새로운URL: loginUrl,
      기존URL: `${baseUrl}/?mode=student&id=${encodeURIComponent(studentId)}&token=${token}`,
      현재환경: window.location.hostname === 'localhost' ? '개발' : '배포'
    });
    
    const qrCodeDataUrl = await generateQRCode(loginUrl);
    
    return {
      studentId: student.id,
      studentName: student.name,
      studentNumber: student.number,
      loginUrl,
      password,
      qrCodeDataUrl,
      isActive: true,
      lastLoginDate: student.personalData?.personalStats?.lastActiveDate || undefined,
      loginCount: student.personalData?.personalStats?.loginCount || 0
    };
  };

  // 모든 학생의 로그인 정보 생성
  const generateAllLoginInfo = async () => {
    setIsGenerating(true);
    try {
      const loginInfoPromises = students.map(async (student) => {
        try {
          return await generateStudentLogin(student);
        } catch (error) {
          console.error(`학생 ${student.name}의 로그인 정보 생성 실패:`, error);
          // 개별 학생 생성 실패 시 기본값 반환
          // 에러 발생 시에도 개별 경로 방식으로 URL 생성
          const baseUrl = getBaseUrl();
          const fallbackPassword = generatePassword(student.name, student.number);
          
          return {
            studentId: student.id,
            studentName: student.name,
            studentNumber: student.number,
            loginUrl: `${baseUrl}/student/${encodeURIComponent(student.id)}?pin=${fallbackPassword}`,
            password: fallbackPassword,
            qrCodeDataUrl: '',
            isActive: false,
            lastLoginDate: undefined,
            loginCount: 0
          };
        }
      });
      
      const loginInfos = await Promise.all(loginInfoPromises);
      setStudentLogins(loginInfos);
      
      const failedCount = loginInfos.filter(info => !info.qrCodeDataUrl).length;
      if (failedCount > 0) {
        toast.warning(`${students.length - failedCount}개 생성 완료, ${failedCount}개 QR 코드 생성 실패`);
      } else {
        toast.success('모든 학생의 로그인 정보가 생성되었습니다.');
      }
    } catch (error) {
      console.error('로그인 정보 생성 실패:', error);
      toast.error('로그인 정보 생성 중 심각한 오류가 발생했습니다.');
    } finally {
      setIsGenerating(false);
    }
  };

  // 특정 학생의 로그인 정보 재생성
  const regenerateStudentLogin = async (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    try {
      const newLoginInfo = await generateStudentLogin(student);
      setStudentLogins(prev => 
        prev.map(login => 
          login.studentId === studentId ? newLoginInfo : login
        )
      );
      toast.success(`${student.name} 학생의 로그인 정보가 재생성되었습니다.`);
    } catch (error) {
      console.error('로그인 정보 재생성 실패:', error);
      toast.error('로그인 정보 재생성 중 오류가 발생했습니다.');
    }
  };

  // 클립보드 복사 함수 (에러 처리 개선)
  const handleCopyToClipboard = async (text: string, label: string) => {
    try {
      const success = await copyToClipboard(text, label, {
        onError: (error, text, label) => {
          console.log('클립보드 복사 실패, 수동 복사 다이얼로그 표시:', error.message);
          showManualCopyDialog(text, label);
        },
        fallbackDialog: false, // 우리만의 다이얼로그 사용
        showToast: true
      });
      
      // 모든 방법이 실패한 경우 수동 복사 다이얼로그 표시
      if (!success) {
        console.log('모든 클립보드 복사 방법 실패, 수동 복사 다이얼로그 표시');
        showManualCopyDialog(text, label);
      }
    } catch (error) {
      console.error('클립보드 복사 중 예상치 못한 오류:', error);
      showManualCopyDialog(text, label);
    }
  };

  // 수동 복사 다이얼로그 표시
  const showManualCopyDialog = (text: string, label: string) => {
    setManualCopyDialog({ text, label });
  };

  // QR 코드 다운로드
  const downloadQRCode = (student: StudentLoginInfo) => {
    const link = document.createElement('a');
    link.href = student.qrCodeDataUrl;
    link.download = `${student.studentName}_QR코드.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`${student.studentName} 학생의 QR 코드가 다운로드되었습니다.`);
  };

  // 로그인 정보 일괄 다운로드 (텍스트 파일)
  const downloadAllLoginInfo = () => {
    const loginData = studentLogins.map(student => 
      `학생명: ${student.studentName}\n` +
      `번호: ${student.studentNumber || '미설정'}\n` +
      `로그인 URL: ${student.loginUrl}\n` +
      `비밀번호: ${student.password}\n` +
      `마지막 로그인: ${student.lastLoginDate ? student.lastLoginDate.toLocaleDateString() : '없음'}\n` +
      `로그인 횟수: ${student.loginCount}회\n` +
      `${'='.repeat(50)}\n`
    ).join('\n');

    const blob = new Blob([loginData], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '학생_로그인_정보.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('모든 학생의 로그인 정보가 다운로드되었습니다.');
  };

  // 비밀번호 토글
  const togglePasswordVisibility = (studentId: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [studentId]: !prev[studentId]
    }));
  };

  // 초기 로드 시 로그인 정보 생성
  useEffect(() => {
    if (students.length > 0 && studentLogins.length === 0) {
      generateAllLoginInfo();
    }
  }, [students]);

  // 학생 목록 변경 시 로그인 정보 업데이트
  useEffect(() => {
    if (students.length !== studentLogins.length) {
      generateAllLoginInfo();
    }
  }, [students.length]);

  // 컴포넌트 마운트 시 클립보드 상태 진단 (개발 모드에서만)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      import('../utils/clipboard').then(({ diagnoseClipboardSupport }) => {
        diagnoseClipboardSupport().catch(console.error);
      });
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <Card className="bg-white shadow-sm border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-purple-800">
            <QrCode className="w-6 h-6" />
            학생 로그인 관리
            <Badge variant="outline" className="ml-auto">
              {studentLogins.length}명
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              각 학생별로 고유한 개별 페이지 (/student/[학생ID])와 QR 코드, 4자리 숫자 PIN을 통해 안전하게 로그인할 수 있습니다.
            </p>
            <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded-lg border border-blue-200">
              🆕 이제 각 학생마다 개별 페이지가 생성됩니다! (예: /student/student-1)
            </div>
            
            {/* 개발 환경 경고 */}
            {(window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm font-medium text-yellow-800">개발 환경 알림</span>
                </div>
                <p className="text-xs text-yellow-700 mt-1">
                  현재 개발 환경({window.location.host})에서 실행 중입니다. 
                  QR 코드는 같은 네트워크의 다른 기기에서만 접근 가능합니다.
                </p>
                <p className="text-xs text-yellow-600 mt-2">
                  💡 모바일 테스트를 위해서는 사이트를 배포(호스팅)하거나, 같은 WiFi 네트워크에서 컴퓨터의 IP 주소로 접근하세요.
                </p>
              </div>
            )}
            
            {/* 배포 환경 정보 */}
            {!(window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && (
              <div className="space-y-3">
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">배포 환경 확인</span>
                  </div>
                  <p className="text-xs text-green-700 mt-1">
                    현재 배포된 사이트({window.location.host})에서 실행 중입니다. 
                    QR 코드를 모바일에서 스캔하여 접근할 수 있습니다.
                  </p>
                </div>
                
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-800">모바일 접근 문제 해결 팁</span>
                  </div>
                  <div className="text-xs text-blue-700 mt-2 space-y-1">
                    <p>• QR 코드 스캔 시 "not found" 오류가 발생한다면:</p>
                    <p className="ml-2">1. 브라우저에서 직접 URL을 입력해보세요</p>
                    <p className="ml-2">2. 모바일 데이터 대신 WiFi를 사용해보세요</p>
                    <p className="ml-2">3. 다른 QR 코드 스캐너 앱을 사용해보세요</p>
                    <p className="ml-2">4. URL을 복사하여 메모장에 저장 후 수동 접근</p>
                    <p className="mt-2">• 사이트가 SPA(Single Page Application)로 구성되어 있어 호스팅 설정에 따라 직접 URL 접근이 제한될 수 있습니다.</p>
                  </div>
                </div>
                
                {/* 클립보드 지원 상태 안내 */}
                <div className={`p-3 rounded-lg border ${
                  supportLevel === 'full' 
                    ? 'bg-green-50 border-green-200' 
                    : supportLevel === 'partial'
                    ? 'bg-yellow-50 border-yellow-200'
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-center gap-2">
                    {supportLevel === 'full' ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : supportLevel === 'partial' ? (
                      <AlertTriangle className="w-4 h-4 text-yellow-600" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                    )}
                    <span className={`text-sm font-medium ${
                      supportLevel === 'full' 
                        ? 'text-green-800' 
                        : supportLevel === 'partial'
                        ? 'text-yellow-800'
                        : 'text-red-800'
                    }`}>
                      클립보드 {supportLevel === 'full' ? '완전 지원' : supportLevel === 'partial' ? '부분 지원' : '지원 안됨'}
                    </span>
                  </div>
                  <div className={`text-xs mt-2 ${
                    supportLevel === 'full' 
                      ? 'text-green-700' 
                      : supportLevel === 'partial'
                      ? 'text-yellow-700'
                      : 'text-red-700'
                  }`}>
                    {supportLevel === 'full' ? (
                      <p>✅ 자동 클립보드 복사가 정상적으로 작동합니다.</p>
                    ) : supportLevel === 'partial' ? (
                      <div>
                        <p>⚠️ 제한된 클립보드 기능을 사용합니다. 일부 상황에서 수동 복사가 필요할 수 있습니다.</p>
                        <p className="mt-1">💡 HTTPS 환경에서 접속하면 완전한 기능을 사용할 수 있습니다.</p>
                      </div>
                    ) : (
                      <div>
                        <p>❌ 자동 클립보드 복사가 지원되지 않습니다. URL 복사 시 수동 복사 다이얼로그가 표시됩니다.</p>
                        <p className="mt-1">💡 최신 브라우저의 HTTPS 환경에서 접속해주세요.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Button 
              onClick={generateAllLoginInfo}
              disabled={isGenerating}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              모든 로그인 정보 재생성
            </Button>
            
            <Button 
              variant="outline"
              onClick={downloadAllLoginInfo}
              disabled={studentLogins.length === 0}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              정보 일괄 다운로드
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 학생별 로그인 정보 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {studentLogins.map((student) => (
          <Card key={student.studentId} className="bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-500" />
                  <span className="font-semibold">{student.studentName}</span>
                  {student.studentNumber && (
                    <Badge variant="secondary" className="text-xs">
                      {student.studentNumber}번
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {student.isActive ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-orange-500" />
                  )}
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* QR 코드 */}
              <div className="text-center">
                {student.qrCodeDataUrl ? (
                  <div className="inline-block p-2 bg-white rounded-lg border border-gray-200">
                    <img 
                      src={student.qrCodeDataUrl} 
                      alt={`${student.studentName} QR 코드`}
                      className="w-24 h-24"
                    />
                  </div>
                ) : (
                  <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center mx-auto">
                    <QrCode className="w-8 h-8 text-gray-400" />
                  </div>
                )}
              </div>

              {/* 비밀번호 */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                  <Key className="w-3 h-3" />
                  PIN 번호 (4자리)
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type={showPasswords[student.studentId] ? "text" : "password"}
                    value={student.password}
                    readOnly
                    className="text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => togglePasswordVisibility(student.studentId)}
                    className="p-2"
                  >
                    {showPasswords[student.studentId] ? (
                      <EyeOff className="w-3 h-3" />
                    ) : (
                      <Eye className="w-3 h-3" />
                    )}
                  </Button>
                </div>
              </div>

              {/* 로그인 URL */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                  <Link className="w-3 h-3" />
                  로그인 URL
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    value={student.loginUrl}
                    readOnly
                    className="text-xs"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopyToClipboard(student.loginUrl, '로그인 URL')}
                    className={`p-2 transition-all duration-200 ${
                      copied ? 'clipboard-success bg-green-100 border-green-300 text-green-700' : ''
                    } ${
                      supportLevel === 'none' ? 'clipboard-unsupported' : ''
                    }`}
                    disabled={isCopying}
                    title={
                      supportLevel === 'full' 
                        ? '클립보드에 자동 복사' 
                        : supportLevel === 'partial'
                        ? '클립보드 복사 (제한적 지원)'
                        : '수동 복사 다이얼로그 열기'
                    }
                  >
                    {isCopying ? (
                      <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" />
                    ) : copied ? (
                      <CheckCircle className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </Button>
                </div>
              </div>

              {/* 통계 정보 */}
              <div className="text-xs text-gray-600 space-y-1">
                <div className="flex justify-between">
                  <span>로그인 횟수:</span>
                  <span className="font-medium">{student.loginCount}회</span>
                </div>
                <div className="flex justify-between">
                  <span>마지막 로그인:</span>
                  <span className="font-medium">
                    {student.lastLoginDate 
                      ? student.lastLoginDate.toLocaleDateString() 
                      : '없음'
                    }
                  </span>
                </div>
              </div>

              {/* 액션 버튼들 */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadQRCode(student)}
                  className="flex-1 text-xs"
                >
                  <Download className="w-3 h-3 mr-1" />
                  QR 다운로드
                </Button>
                
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedStudent(student)}
                      className="flex-1 text-xs"
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      미리보기
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>{selectedStudent?.studentName} 로그인 정보</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      {selectedStudent && (
                        <>
                          <div className="text-center">
                            <img 
                              src={selectedStudent.qrCodeDataUrl} 
                              alt="QR 코드"
                              className="w-48 h-48 mx-auto border border-gray-200 rounded-lg"
                            />
                          </div>
                          
                          <div className="text-center space-y-2">
                            <p className="text-sm text-gray-600">
                              QR 코드를 스캔하거나 아래 정보를 사용하세요
                            </p>
                            <div className="p-3 bg-gray-50 rounded-lg text-sm">
                              <div className="mb-2">
                                <strong>PIN 번호:</strong> {selectedStudent.password}
                              </div>
                              <div className="text-xs text-gray-600 break-all">
                                <strong>URL:</strong> {selectedStudent.loginUrl}
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => regenerateStudentLogin(student.studentId)}
                className="w-full text-xs text-orange-600 hover:text-orange-700 hover:bg-orange-50"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                로그인 정보 재생성
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {studentLogins.length === 0 && !isGenerating && (
        <Card className="bg-gray-50">
          <CardContent className="text-center py-8">
            <QrCode className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">등록된 학생이 없습니다.</p>
            <p className="text-sm text-gray-500">
              먼저 학생을 등록한 후 로그인 정보를 생성하세요.
            </p>
          </CardContent>
        </Card>
      )}

      {/* 수동 복사 다이얼로그 */}
      {manualCopyDialog && (
        <Dialog open={!!manualCopyDialog} onOpenChange={() => setManualCopyDialog(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Copy className="w-5 h-5" />
                수동 복사
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                클립보드 자동 복사가 지원되지 않습니다. 아래 텍스트를 선택하여 복사해주세요.
              </p>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {manualCopyDialog.label}
                </label>
                <textarea
                  value={manualCopyDialog.text}
                  readOnly
                  className="w-full h-24 p-3 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
                  onFocus={(e) => e.target.select()}
                  autoFocus
                />
              </div>

              <div className="text-xs text-gray-500 bg-blue-50 p-3 rounded-lg">
                <div className="font-medium mb-1">💡 복사 방법:</div>
                <div className="space-y-1">
                  <div>• 텍스트를 선택 후 Ctrl+C (Windows) 또는 Cmd+C (Mac)</div>
                  <div>• 모바일: 텍스트를 길게 눌러 복사 메뉴 선택</div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setManualCopyDialog(null)}
                  className="flex-1"
                >
                  닫기
                </Button>
                <Button
                  onClick={() => {
                    handleCopyToClipboard(manualCopyDialog.text, manualCopyDialog.label);
                    setManualCopyDialog(null);
                  }}
                  className="flex-1"
                  disabled={isCopying}
                >
                  {isCopying ? '복사 중...' : '다시 시도'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}