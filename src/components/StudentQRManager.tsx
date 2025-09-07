import { useState, useEffect } from 'react';
import { QRCodeImage } from './QRCodeGenerator';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Copy, ExternalLink, Eye, QrCode, TestTube, Smartphone, Monitor, CheckCircle, AlertCircle, Globe, ExternalLinkIcon } from 'lucide-react';
import { copyToClipboard, getClipboardSupportLevel } from '../utils/clipboard';
import { useClass } from './ClassContextFixed';
import { toast } from 'sonner@2.0.3';

interface StudentQRManagerProps {
  student: any;
  onClose?: () => void;
}

export function StudentQRManager({ student, onClose }: StudentQRManagerProps) {
  const { students } = useClass();
  const [selectedStudent, setSelectedStudent] = useState(student);
  const [testResults, setTestResults] = useState<{[key: string]: 'success' | 'error' | 'pending'}>({});
  const [clipboardSupport, setClipboardSupport] = useState(getClipboardSupportLevel());
  
  // 현재 도메인 정보 가져오기
  const currentOrigin = window.location.origin;
  const currentHost = window.location.host;
  
  // 학생별 개별 URL 생성 (단순화 - 로그인 기능 제거됨)
  const generateStudentURL = (studentData: any, includeAuth: boolean = true) => {
    if (!studentData) return '';
    
    // 깔끔한 경로 생성: /student/학생ID (파라미터 제거)
    const studentPath = `/student/${encodeURIComponent(studentData.id)}`;
    return `${currentOrigin}${studentPath}`;
  };

  // QR 코드용 URL (모바일 최적화) - 로그인 기능 제거
  const generateQRURL = (studentData: any) => {
    if (!studentData) return '';
    
    // 단순한 경로만 사용 (QR 코드 접근시 자동 로그인)
    const studentPath = `/student/${encodeURIComponent(studentData.id)}`;
    return `${currentOrigin}${studentPath}`;
  };

  // 클립보드 복사 (개선된 버전)
  const handleCopyToClipboard = async (text: string, label: string) => {
    const success = await copyToClipboard(text, label, {
      showToast: true,
      fallbackDialog: true,
      onSuccess: () => {
        console.log(`✅ ${label} 복사 성공`);
      },
      onError: (error) => {
        console.error(`❌ ${label} 복사 실패:`, error);
        // 추가 에러 처리가 필요한 경우 여기서
      }
    });

    // 복사 결과에 따라 추가 처리
    if (success) {
      // 성공 시 추가 로직
    }
  };

  // 클립보드 지원 상태 업데이트
  useEffect(() => {
    const updateClipboardSupport = () => {
      setClipboardSupport(getClipboardSupportLevel());
    };

    // 페이지 포커스 시 상태 업데이트
    window.addEventListener('focus', updateClipboardSupport);
    document.addEventListener('visibilitychange', updateClipboardSupport);

    return () => {
      window.removeEventListener('focus', updateClipboardSupport);
      document.removeEventListener('visibilitychange', updateClipboardSupport);
    };
  }, []);

  // URL 테스트
  const testURL = async (url: string, testType: string) => {
    setTestResults(prev => ({ ...prev, [testType]: 'pending' }));
    
    try {
      // 새 탭에서 URL 열기
      const newWindow = window.open(url, '_blank');
      
      if (newWindow) {
        setTestResults(prev => ({ ...prev, [testType]: 'success' }));
        toast.success(`${testType} 테스트 새 탭에서 실행됨`);
      } else {
        setTestResults(prev => ({ ...prev, [testType]: 'error' }));
        toast.error('팝업이 차단되었습니다. 팝업 차단을 해제해주세요.');
      }
    } catch (error) {
      setTestResults(prev => ({ ...prev, [testType]: 'error' }));
      toast.error(`${testType} 테스트 실패`);
    }
  };

  // 학생 전용 사이트 생성 (별도 창)
  const createStudentSite = (studentData: any) => {
    const studentUrl = generateQRURL(studentData);
    const studentName = studentData.name || '학생';
    
    // 새 창 특성 설정 (학생 전용 사이트처럼 보이게)
    const windowFeatures = [
      'width=1024',
      'height=768',
      'scrollbars=yes',
      'resizable=yes',
      'status=no',
      'toolbar=no',
      'menubar=no',
      'location=yes', // URL 표시
      'directories=no'
    ].join(',');
    
    try {
      const newWindow = window.open(studentUrl, `student-${studentData.id}`, windowFeatures);
      
      if (newWindow) {
        // 새 창이 로드되면 제목 변경
        newWindow.onload = () => {
          try {
            if (newWindow.document) {
              newWindow.document.title = `${studentName}의 학급 페이지`;
            }
          } catch (e) {
            // 동일 출처 정책으로 접근할 수 없는 경우 무시
          }
        };
        
        toast.success(`${studentName}의 전용 사이트가 새 창에서 열렸습니다!`);
        
        // 10초 후에 새 창이 아직 열려있는지 확인
        setTimeout(() => {
          if (newWindow && !newWindow.closed) {
            console.log(`🌟 ${studentName}의 전용 사이트가 성공적으로 실행 중입니다.`);
          }
        }, 10000);
        
      } else {
        toast.error('팝업이 차단되었습니다. 브라우저 설정에서 팝업을 허용해주세요.');
      }
    } catch (error) {
      console.error('학생 사이트 생성 실패:', error);
      toast.error('학생 사이트 생성에 실패했습니다.');
    }
  };

  // 모든 학생의 전용 사이트 생성
  const createAllStudentSites = () => {
    if (students.length === 0) {
      toast.error('등록된 학생이 없습니다.');
      return;
    }
    
    const confirm = window.confirm(`${students.length}명의 학생 전용 사이트를 모두 생성하시겠습니까?\n\n각 학생마다 새 창이 열립니다.`);
    
    if (!confirm) return;
    
    let successCount = 0;
    let failCount = 0;
    
    students.forEach((student: any, index: number) => {
      setTimeout(() => {
        try {
          createStudentSite(student);
          successCount++;
        } catch (error) {
          failCount++;
        }
        
        // 마지막 학생 처리 후 결과 알림
        if (index === students.length - 1) {
          setTimeout(() => {
            toast.success(`학생 사이트 생성 완료!\n성공: ${successCount}개, 실패: ${failCount}개`);
          }, 1000);
        }
      }, index * 500); // 0.5초 간격으로 순차 생성
    });
  };

  // URL 유효성 검증 (단순화 - 로그인 기능 제거)
  const validateStudentAccess = (studentData: any) => {
    const issues = [];
    
    if (!studentData.id) issues.push('학생 ID 없음');
    if (!studentData.name) issues.push('학생 이름 없음');
    
    return {
      isValid: issues.length === 0,
      issues
    };
  };

  const studentUrl = generateStudentURL(selectedStudent);
  const qrUrl = generateQRURL(selectedStudent);
  const validation = validateStudentAccess(selectedStudent);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-purple-600" />
            학생 개별 페이지 및 QR 코드 관리
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="current" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="current">현재 학생</TabsTrigger>
            <TabsTrigger value="all">전체 학생</TabsTrigger>
            <TabsTrigger value="test">테스트 도구</TabsTrigger>
          </TabsList>

          {/* 현재 학생 탭 */}
          <TabsContent value="current" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {selectedStudent?.name?.charAt(0) || '?'}
                  </div>
                  {selectedStudent?.name || '선택된 학생 없음'}
                  {validation.isValid ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-500" />
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* 유효성 검증 결과 */}
                {!validation.isValid && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-red-700 font-medium mb-2">⚠️ 설정 문제 발견:</p>
                    <ul className="text-red-600 text-sm space-y-1">
                      {validation.issues.map((issue, index) => (
                        <li key={index}>• {issue}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 학생 정보 */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">학생 ID</p>
                    <p className="font-mono bg-gray-100 p-1 rounded">{selectedStudent?.id || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">레벨</p>
                    <p className="font-mono bg-gray-100 p-1 rounded">Lv.{selectedStudent?.level || 1}</p>
                  </div>
                </div>

                {/* 개별 페이지 URL */}
                <div className="space-y-3">
                  <h4 className="font-medium">🔗 개별 페이지 URL</h4>
                  <div className="flex gap-2">
                    <Input 
                      value={studentUrl} 
                      readOnly 
                      className="font-mono text-xs clipboard-text"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyToClipboard(studentUrl, '개별 페이지 URL')}
                      className={`
                        ${clipboardSupport === 'full' ? 'clipboard-btn-full' : ''}
                        ${clipboardSupport === 'partial' ? 'clipboard-btn-partial' : ''}
                        ${clipboardSupport === 'none' ? 'clipboard-btn-blocked' : ''}
                      `}
                      title={
                        clipboardSupport === 'full' ? '클립보드 복사 지원' :
                        clipboardSupport === 'partial' ? '제한적 클립보드 지원' :
                        '클립보드 복사 차단됨 - 클릭하여 수동 복사'
                      }
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => testURL(studentUrl, '개별페이지')}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* QR 코드 */}
                <div className="space-y-3">
                  <h4 className="font-medium">📱 모바일 QR 코드</h4>
                  <div className="flex gap-4">
                    <div className="bg-white p-4 rounded-lg border shadow-sm">
                      <QRCodeImage 
                        value={qrUrl}
                        size={120}
                        alt={`${selectedStudent?.name} QR 코드`}
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex gap-2">
                        <Input 
                          value={qrUrl} 
                          readOnly 
                          className="font-mono text-xs clipboard-text"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopyToClipboard(qrUrl, 'QR URL')}
                          className={`
                            ${clipboardSupport === 'full' ? 'clipboard-btn-full' : ''}
                            ${clipboardSupport === 'partial' ? 'clipboard-btn-partial' : ''}
                            ${clipboardSupport === 'none' ? 'clipboard-btn-blocked' : ''}
                          `}
                          title={
                            clipboardSupport === 'full' ? '클립보드 복사 지원' :
                            clipboardSupport === 'partial' ? '제한적 클립보드 지원' :
                            '클립보드 복사 차단됨 - 클릭하여 수동 복사'
                          }
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => testURL(qrUrl, 'QR-모바일')}
                          className="flex-1"
                        >
                          <Smartphone className="w-4 h-4 mr-1" />
                          모바일 테스트
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => testURL(qrUrl, 'QR-데스크톱')}
                          className="flex-1"
                        >
                          <Monitor className="w-4 h-4 mr-1" />
                          데스크톱 테스트
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 학생 전용 사이트 생성 */}
                <div className="space-y-3">
                  <h4 className="font-medium">🌟 학생 전용 사이트 생성</h4>
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border">
                    <p className="text-sm text-gray-600 mb-3">
                      학생만을 위한 별도의 사이트를 새 창에서 생성합니다. 아이들은 이 창을 통해 개별적으로 접근할 수 있습니다.
                    </p>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => createStudentSite(selectedStudent)}
                        className="bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600"
                        disabled={!validation.isValid}
                      >
                        <Globe className="w-4 h-4 mr-1" />
                        {selectedStudent?.name}의 전용 사이트 생성
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          const url = generateQRURL(selectedStudent);
                          window.open(url, '_blank', 'width=400,height=600,scrollbars=yes');
                        }}
                        disabled={!validation.isValid}
                      >
                        <ExternalLinkIcon className="w-4 h-4 mr-1" />
                        미리보기
                      </Button>
                    </div>
                    {!validation.isValid && (
                      <p className="text-red-500 text-sm mt-2">
                        ⚠️ 학생 설정을 먼저 완료해주세요.
                      </p>
                    )}
                  </div>
                </div>

                {/* 클립보드 지원 상태 */}
                <div className="space-y-2">
                  <h4 className="font-medium">📋 클립보드 지원 상태</h4>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      {clipboardSupport === 'full' && (
                        <>
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-green-700 font-medium">완전 지원</span>
                        </>
                      )}
                      {clipboardSupport === 'partial' && (
                        <>
                          <AlertCircle className="w-4 h-4 text-yellow-500" />
                          <span className="text-yellow-700 font-medium">부분 지원</span>
                        </>
                      )}
                      {clipboardSupport === 'none' && (
                        <>
                          <AlertCircle className="w-4 h-4 text-red-500" />
                          <span className="text-red-700 font-medium">지원 안됨</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">
                      {clipboardSupport === 'full' && '자동 클립보드 복사가 완전히 지원됩니다.'}
                      {clipboardSupport === 'partial' && '일부 제한이 있을 수 있으나 복사 기능을 사용할 수 있습니다.'}
                      {clipboardSupport === 'none' && '브라우저 정책으로 자동 복사가 차단되어 수동 복사가 필요합니다.'}
                    </p>
                  </div>
                </div>

                {/* 테스트 결과 */}
                {Object.keys(testResults).length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium">🧪 테스트 결과</h4>
                    <div className="space-y-1">
                      {Object.entries(testResults).map(([test, result]) => (
                        <div key={test} className="flex items-center gap-2 text-sm">
                          <span className="w-20">{test}:</span>
                          <Badge 
                            variant={result === 'success' ? 'default' : result === 'error' ? 'destructive' : 'secondary'}
                          >
                            {result === 'success' ? '✅ 성공' : result === 'error' ? '❌ 실패' : '⏳ 진행중'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 전체 학생 탭 */}
          <TabsContent value="all" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  전체 학생 개별 페이지 현황
                  <Button
                    onClick={createAllStudentSites}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600"
                    disabled={students.length === 0}
                  >
                    <Globe className="w-4 h-4 mr-1" />
                    모든 학생 사이트 생성
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {students.map((student: any) => {
                    const validation = validateStudentAccess(student);
                    const url = generateStudentURL(student);
                    
                    return (
                      <div key={student.id} className="flex items-center gap-3 p-3 border rounded-lg">
                        <div className="w-8 h-8 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center text-white text-sm font-bold">
                          {student.name?.charAt(0) || '?'}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{student.name}</p>
                          <p className="text-xs text-gray-500 font-mono clipboard-text">{url}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {validation.isValid ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-red-500" />
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedStudent(student)}
                            title="상세 보기"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => createStudentSite(student)}
                            disabled={!validation.isValid}
                            title="전용 사이트 생성"
                            className="bg-gradient-to-r from-purple-100 to-pink-100 hover:from-purple-200 hover:to-pink-200"
                          >
                            <Globe className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCopyToClipboard(url, `${student.name} URL`)}
                            className={`
                              ${clipboardSupport === 'full' ? 'clipboard-btn-full' : ''}
                              ${clipboardSupport === 'partial' ? 'clipboard-btn-partial' : ''}
                              ${clipboardSupport === 'none' ? 'clipboard-btn-blocked' : ''}
                            `}
                            title="URL 복사"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => testURL(url, student.name)}
                            title="새 탭에서 테스트"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 테스트 도구 탭 */}
          <TabsContent value="test" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TestTube className="w-5 h-5" />
                  라우팅 테스트 도구
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">🌐 현재 환경 정보</h4>
                    <div className="bg-gray-50 p-3 rounded text-sm space-y-1">
                      <p><strong>Host:</strong> {currentHost}</p>
                      <p><strong>Origin:</strong> {currentOrigin}</p>
                      <p><strong>Protocol:</strong> {window.location.protocol}</p>
                      <p><strong>Path:</strong> {window.location.pathname}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">🔧 라우팅 상태</h4>
                    <div className="bg-gray-50 p-3 rounded text-sm space-y-1">
                      <p><strong>SPA 모드:</strong> ✅ 활성</p>
                      <p><strong>History API:</strong> {window.history ? '✅' : '❌'}</p>
                      <p><strong>푸시 상태:</strong> {window.history.pushState ? '✅' : '❌'}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">📋 클립보드 상태</h4>
                    <div className="bg-gray-50 p-3 rounded text-sm space-y-1">
                      <p><strong>지원 수준:</strong> {
                        clipboardSupport === 'full' ? '✅ 완전' :
                        clipboardSupport === 'partial' ? '⚠️ 부분' : '❌ 없음'
                      }</p>
                      <p><strong>Clipboard API:</strong> {navigator.clipboard ? '✅' : '❌'}</p>
                      <p><strong>보안 컨텍스트:</strong> {window.isSecureContext ? '✅' : '❌'}</p>
                      <p><strong>execCommand:</strong> {
                        document.queryCommandSupported && document.queryCommandSupported('copy') ? '✅' : '❌'
                      }</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">🧪 테스트 시나리오</h4>
                  <div className="grid gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        const testUrl = `${currentOrigin}/student/test-student-123?token=test&pin=1234`;
                        testURL(testUrl, '가상학생테스트');
                      }}
                    >
                      가상 학생 URL 테스트
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const testUrl = `${currentOrigin}/not-exist-path`;
                        testURL(testUrl, '404테스트');
                      }}
                    >
                      404 에러 페이지 테스트
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        window.location.reload();
                      }}
                    >
                      현재 페이지 새로고침
                    </Button>
                  </div>
                </div>

                {/* 라우팅 디버그 정보 */}
                <div className="space-y-2">
                  <h4 className="font-medium">🐛 디버그 정보</h4>
                  <div className="bg-gray-50 p-3 rounded text-xs font-mono space-y-1">
                    <p>현재 모드: {window.location.search.includes('mode=student') ? 'STUDENT' : 'TEACHER'}</p>
                    <p>QR 파라미터: {window.location.search.includes('token=') ? 'YES' : 'NO'}</p>
                    <p>학생 경로: {window.location.pathname.includes('/student/') ? 'YES' : 'NO'}</p>
                    <p>유저 에이전트: {navigator.userAgent.substring(0, 50)}...</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            닫기
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default StudentQRManager;