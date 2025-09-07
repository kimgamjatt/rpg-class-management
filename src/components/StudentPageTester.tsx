import { useState, useEffect } from 'react';
import { useClass } from './ClassContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { QrCode, User, ExternalLink, Copy, CheckCircle, AlertCircle, Smartphone, Globe, Shield, Zap, BookOpen, Users } from 'lucide-react';
import { generateQRUrl, generatePin } from './studentLogin/helpers';
import { StudentAccessGuide } from './StudentAccessGuide';

export function StudentPageTester() {
  const { students } = useClass();
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [testResults, setTestResults] = useState<any>({});
  const [currentUrl, setCurrentUrl] = useState('');
  const [isTestingMode, setIsTestingMode] = useState(false);
  const [clipboardStatus, setClipboardStatus] = useState<any>(null);
  const [showAccessGuide, setShowAccessGuide] = useState(false);

  // 현재 URL 추적
  useEffect(() => {
    const updateCurrentUrl = () => {
      setCurrentUrl(window.location.href);
    };
    
    updateCurrentUrl();
    window.addEventListener('popstate', updateCurrentUrl);
    
    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;
    
    window.history.pushState = function(...args) {
      originalPushState.apply(window.history, args);
      setTimeout(updateCurrentUrl, 0);
    };
    
    window.history.replaceState = function(...args) {
      originalReplaceState.apply(window.history, args);
      setTimeout(updateCurrentUrl, 0);
    };
    
    return () => {
      window.removeEventListener('popstate', updateCurrentUrl);
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
    };
  }, []);

  // 클립보드 상태 체크
  useEffect(() => {
    const checkClipboardStatus = async () => {
      try {
        const { diagnoseClipboardSupport, getClipboardSupportLevel } = await import('../utils/clipboard');
        const diagnosis = await diagnoseClipboardSupport();
        const supportLevel = getClipboardSupportLevel();
        
        setClipboardStatus({
          ...diagnosis,
          supportLevel,
          timestamp: Date.now()
        });
        
        console.log('📋 클립보드 상태 진단 완료:', { supportLevel, diagnosis });
      } catch (error) {
        console.error('클립보드 상태 체크 실패:', error);
        setClipboardStatus({
          supportLevel: 'none',
          error: error.message,
          timestamp: Date.now()
        });
      }
    };

    checkClipboardStatus();

    // 페이지 포커스 시 재체크
    const handleFocus = () => {
      setTimeout(checkClipboardStatus, 500);
    };

    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  // 학생 개별 페이지 URL 생성
  const generateStudentPageUrl = (studentId: string, includeAuth: boolean = true) => {
    const baseUrl = window.location.origin;
    const student = students.find(s => s.id === studentId);
    
    if (!student) return '';
    
    if (includeAuth) {
      // 인증 정보가 포함된 QR 코드 URL
      return generateQRUrl(studentId, generatePin(student.number));
    } else {
      // 단순 개별 페이지 URL
      return `${baseUrl}/student/${encodeURIComponent(studentId)}`;
    }
  };

  // URL 복사 (개선된 클립보드 API 사용)
  const copyToClipboard = async (text: string, type: string) => {
    const { copyToClipboard: copyText } = await import('../utils/clipboard');
    
    console.log(`🔄 ${type} URL 복사 시도:`, text.substring(0, 100) + '...');
    
    const success = await copyText(text, `${type} URL`, {
      showToast: true,
      onSuccess: (copiedText, label) => {
        console.log(`✅ ${label} 복사 성공`);
        setTestResults(prev => ({
          ...prev,
          [`${type}_copied`]: true
        }));
        setTimeout(() => {
          setTestResults(prev => ({
            ...prev,
            [`${type}_copied`]: false
          }));
        }, 2000);
      },
      onError: (error, text, label) => {
        console.error(`❌ ${label} 복사 실패:`, error);
        // 에러 상태 표시
        setTestResults(prev => ({
          ...prev,
          [`${type}_error`]: true
        }));
        setTimeout(() => {
          setTestResults(prev => ({
            ...prev,
            [`${type}_error`]: false
          }));
        }, 3000);
      }
    });
    
    if (!success) {
      console.warn(`⚠️ ${type} URL 복사가 완전히 실패했지만 사용자에게 폴백 제공됨`);
    }
  };

  // 학생 페이지로 직접 이동 (테스트용)
  const navigateToStudentPage = (studentId: string, withAuth: boolean = false) => {
    const student = students.find(s => s.id === studentId);
    if (!student) {
      console.error('❌ 학생을 찾을 수 없음:', studentId);
      return;
    }
    
    console.log('🚀 학생 페이지 이동 시작:', { 
      studentId, 
      studentName: student.name, 
      withAuth,
      currentUrl: window.location.href
    });
    
    if (withAuth) {
      // 인증 정보와 함께 이동
      const qrUrl = generateQRUrl(studentId, generatePin(student.number));
      console.log('🚀 QR URL로 새 탭에서 열기:', qrUrl);
      window.open(qrUrl, '_blank');
    } else {
      // 단순 경로 이동 - 현재 창에서 이동 (QR 접근과 동일한 동작 보장)
      const studentPath = `/student/${encodeURIComponent(studentId)}`;
      console.log('🚀 학생 경로로 현재 탭에서 이동:', { 
        originalId: studentId,
        encodedId: encodeURIComponent(studentId),
        targetPath: studentPath,
        currentPath: window.location.pathname
      });
      
      // 디버깅: 학생 데이터 상태 확인
      const studentsData = localStorage.getItem('studentsData');
      console.log('📊 현재 학생 데이터 상태:', {
        hasStudentsData: !!studentsData,
        studentsCount: studentsData ? JSON.parse(studentsData).length : 0,
        targetStudent: student.name
      });
      
      // URL 변경만 하고 새로고침하지 않음 (React 라우팅 신뢰)
      window.history.pushState({}, '', studentPath);
      
      // App.tsx의 URL 변경 감지를 트리거
      window.dispatchEvent(new PopStateEvent('popstate'));
      
      // 추가적으로 커스텀 이벤트도 발생
      window.dispatchEvent(new CustomEvent('studentPageNavigation', {
        detail: { 
          studentId, 
          studentPath,
          student: {
            id: student.id,
            name: student.name,
            number: student.number
          }
        }
      }));

      // 3초 후 결과 확인
      setTimeout(() => {
        const newUrl = window.location.href;
        console.log('🔍 이동 결과 확인:', {
          targetPath: studentPath,
          currentUrl: newUrl,
          success: newUrl.includes(studentPath),
          timestamp: new Date().toLocaleTimeString()
        });
      }, 3000);
    }
  };

  // URL 유효성 검증
  const validateUrl = (url: string) => {
    try {
      const urlObj = new URL(url);
      const path = urlObj.pathname;
      const params = urlObj.searchParams;
      
      const isStudentPath = path.match(/^\/student\/([^\/\?#]+)/);
      const hasToken = params.get('token');
      const hasPin = params.get('pin');
      const hasStudentId = params.get('id');
      
      return {
        isValid: !!(isStudentPath || hasStudentId),
        isPathBased: !!isStudentPath,
        isParamBased: !!hasStudentId,
        hasAuth: !!(hasToken || hasPin),
        details: {
          path,
          studentId: isStudentPath ? decodeURIComponent(isStudentPath[1]) : hasStudentId,
          hasToken: !!hasToken,
          hasPin: !!hasPin
        }
      };
    } catch (error) {
      return {
        isValid: false,
        error: error.message
      };
    }
  };

  const selectedStudentData = students.find(s => s.id === selectedStudent);

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-purple-900 flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            학생 개별 페이지 테스터
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            학생별 개별 페이지 URL 생성 및 테스트 도구
          </p>
          {/* 환경 감지 표시 */}
          {(currentUrl.includes('figma') || currentUrl.includes('preview_page.html')) && (
            <div className="mt-2 flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                <Globe className="w-3 h-3 mr-1" />
                Figma 미리보기
              </Badge>
              <span className="text-xs text-gray-500">실제 배포 시 모든 기능이 정상 작동합니다</span>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setShowAccessGuide(true)}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            접근 방법 가이드
          </Button>
          <Badge variant={isTestingMode ? "default" : "secondary"}>
            {isTestingMode ? "테스트 모드" : "일반 모드"}
          </Badge>
        </div>
      </div>

      {/* 현재 URL 표시 */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Globe className="w-4 h-4" />
            현재 URL
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs font-mono bg-white p-2 rounded border break-all">
            {currentUrl}
          </div>
          <div className="mt-2 text-xs">
            {(() => {
              const validation = validateUrl(currentUrl);
              if (!validation.isValid) {
                return <span className="text-red-600">❌ 학생 페이지가 아님</span>;
              }
              return (
                <div className="space-y-1">
                  <span className="text-green-600">✅ 학생 페이지 URL 확인됨</span>
                  <div className="text-gray-600">
                    • 방식: {validation.isPathBased ? '경로 기반' : '파라미터 기반'}
                    • 인증: {validation.hasAuth ? '있음' : '없음'}
                    • 학생ID: {validation.details?.studentId}
                  </div>
                </div>
              );
            })()}
          </div>
        </CardContent>
      </Card>

      {/* 학생 선택 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <User className="w-4 h-4" />
            학생 선택
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">학생을 선택하세요</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.number}번 {student.name} (레벨 {student.level || 1})
                </option>
              ))}
            </select>
          </div>

          {selectedStudentData && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 개별 페이지 URL (인증 없음) */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-700">
                  개별 페이지 URL (단순)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={generateStudentPageUrl(selectedStudent, false)}
                    readOnly
                    className="flex-1 text-xs font-mono p-2 border rounded bg-gray-50"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(generateStudentPageUrl(selectedStudent, false), 'simple')}
                    className={`relative ${
                      testResults.simple_copied ? 'bg-green-100 border-green-300 text-green-700' :
                      testResults.simple_error ? 'bg-red-100 border-red-300 text-red-700' :
                      clipboardStatus?.supportLevel === 'none' ? 'opacity-60 cursor-help' : ''
                    }`}
                    title={
                      clipboardStatus?.supportLevel === 'none' ? 
                      '클립보드 API 지원 안됨 - 수동 복사 다이얼로그 제공' :
                      clipboardStatus?.supportLevel === 'partial' ?
                      '제한적 클립보드 지원 - 폴백 제공' : 
                      '클립보드 완전 지원'
                    }
                  >
                    {testResults.simple_copied ? (
                      <CheckCircle className="w-3 h-3" />
                    ) : testResults.simple_error ? (
                      <AlertCircle className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {clipboardStatus?.supportLevel === 'none' && (
                      <Shield className="w-2 h-2 absolute -top-1 -right-1 text-orange-500" />
                    )}
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => navigateToStudentPage(selectedStudent, false)}
                    className="flex-1"
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    현재 탭에서 이동
                  </Button>
                </div>
              </div>

              {/* QR 코드 URL (인증 포함) */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-700">
                  QR 코드 URL (인증 포함)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={generateStudentPageUrl(selectedStudent, true)}
                    readOnly
                    className="flex-1 text-xs font-mono p-2 border rounded bg-gray-50"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(generateStudentPageUrl(selectedStudent, true), 'qr')}
                    className={`relative ${
                      testResults.qr_copied ? 'bg-green-100 border-green-300 text-green-700' :
                      testResults.qr_error ? 'bg-red-100 border-red-300 text-red-700' :
                      clipboardStatus?.supportLevel === 'none' ? 'opacity-60 cursor-help' : ''
                    }`}
                    title={
                      clipboardStatus?.supportLevel === 'none' ? 
                      '클립보드 API 지원 안됨 - 수동 복사 다이얼로그 제공' :
                      clipboardStatus?.supportLevel === 'partial' ?
                      '제한적 클립보드 지원 - 폴백 제공' : 
                      '클립보드 완전 지원'
                    }
                  >
                    {testResults.qr_copied ? (
                      <CheckCircle className="w-3 h-3" />
                    ) : testResults.qr_error ? (
                      <AlertCircle className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {clipboardStatus?.supportLevel === 'none' && (
                      <Shield className="w-2 h-2 absolute -top-1 -right-1 text-orange-500" />
                    )}
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => navigateToStudentPage(selectedStudent, true)}
                    className="flex-1"
                    variant="secondary"
                  >
                    <QrCode className="w-3 h-3 mr-1" />
                    새 탭에서 열기
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 테스트 결과 */}
      {selectedStudentData && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              테스트 정보
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <strong>학생 정보:</strong>
                <div className="mt-1 space-y-1">
                  <div>• ID: {selectedStudentData.id}</div>
                  <div>• 이름: {selectedStudentData.name}</div>
                  <div>• 번호: {selectedStudentData.number}번</div>
                  <div>• PIN: {generatePin(selectedStudentData.number)}</div>
                  <div>• 레벨: {selectedStudentData.level || 1}</div>
                  <div>• 경험치: {selectedStudentData.experience || 0}</div>
                </div>
              </div>
              <div>
                <strong>URL 패턴:</strong>
                <div className="mt-1 space-y-1">
                  <div>✅ /student/{selectedStudentData.id}</div>
                  <div>✅ ?id={selectedStudentData.id}&token=xxx</div>
                  <div>✅ ?id={selectedStudentData.id}&pin={generatePin(selectedStudentData.number)}</div>
                </div>
              </div>
            </div>
            
            <div className="pt-2 border-t border-green-200 space-y-3">
              <div className="text-xs text-green-700">
                💡 <strong>테스트 방법:</strong> 위의 URL을 복사하여 다른 기기/브라우저에서 접근하거나, 
                QR 코드 생성기를 사용하여 모바일에서 테스트해보세요.
              </div>
              
              <div className="bg-green-100 p-3 rounded border border-green-300">
                <div className="text-xs text-green-800 space-y-2">
                  <div className="font-semibold">
                    🎯 <strong>중요: 완전한 동일성 보장</strong>
                  </div>
                  <div>
                    "현재 탭에서 이동" 버튼을 클릭하면 QR 코드로 접근한 것과 
                    <strong className="text-green-900"> 완전히 동일한 학생 개별 페이지</strong>를 볼 수 있습니다!
                  </div>
                  <div className="text-green-700 mt-2">
                    <div className="grid grid-cols-1 gap-1">
                      <div>• 동일한 StudentApp 컴포넌트 사용</div>
                      <div>• 동일한 StudentSidebar와 StudentContent</div>
                      <div>• 동일한 학생 정보 표시 (레벨, 경험치, 화폐 등)</div>
                      <div>• 동일한 메뉴 구조와 모든 기능</div>
                      <div>• 동일한 캐릭터 아바타 및 능력치 분석</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 p-2 rounded border border-blue-200">
                <div className="text-xs text-blue-700">
                  <strong>🔄 차이점:</strong> QR 접근 시에는 StudentWelcomeOverlay가 3초간 표시되지만, 
                  테스트 모드에서는 바로 메인 페이지가 보입니다. 핵심 기능과 UI는 완전히 동일합니다.
                </div>
              </div>
              
              <div className="bg-green-50 p-2 rounded border border-green-200">
                <div className="text-xs text-green-700">
                  <strong>🚀 실제 배포 시:</strong> 생성된 URL은 독립적인 학생 전용 사이트로 작동하며, 
                  북마크하거나 QR 코드로 만들어 학생들에게 공유할 수 있습니다.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 클립보드 상태 */}
      {clipboardStatus && (
        <Card className={`border-2 ${
          clipboardStatus.supportLevel === 'full' ? 'border-green-200 bg-green-50' :
          clipboardStatus.supportLevel === 'partial' ? 'border-yellow-200 bg-yellow-50' :
          'border-red-200 bg-red-50'
        }`}>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              {clipboardStatus.supportLevel === 'full' ? <CheckCircle className="w-4 h-4 text-green-600" /> :
               clipboardStatus.supportLevel === 'partial' ? <Zap className="w-4 h-4 text-yellow-600" /> :
               <Shield className="w-4 h-4 text-red-600" />}
              클립보드 지원 상태
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Figma 환경 감지 및 특별 안내 */}
            {(currentUrl.includes('figma') || currentUrl.includes('preview_page.html')) && (
              <div className="bg-blue-100 border border-blue-300 rounded-lg p-3 mb-3">
                <div className="flex items-center gap-2 text-blue-800 text-sm font-semibold mb-2">
                  <Globe className="w-4 h-4" />
                  Figma 미리보기 환경 감지됨
                </div>
                <div className="text-xs text-blue-700 space-y-1">
                  <div>• 현재 Figma 미리보기 환경에서 실행 중입니다</div>
                  <div>• 보안상 클립보드 자동 복사가 제한됩니다</div>
                  <div>• 복사 버튼 클릭 시 수동 복사 안내가 표시됩니다</div>
                  <div>• 실제 배포된 사이트에서는 정상 작동합니다</div>
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <Badge variant={
                clipboardStatus.supportLevel === 'full' ? 'default' :
                clipboardStatus.supportLevel === 'partial' ? 'secondary' : 'destructive'
              }>
                {clipboardStatus.supportLevel === 'full' ? '✅ 완전 지원' :
                 clipboardStatus.supportLevel === 'partial' ? '⚡ 제한적 지원' : '🚫 지원 안됨'}
              </Badge>
              <span className="text-xs text-gray-600">
                마지막 체크: {new Date(clipboardStatus.timestamp).toLocaleTimeString()}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <strong>API 상태:</strong>
                <div className="mt-1 space-y-1">
                  <div className={clipboardStatus.hasClipboardAPI ? 'text-green-600' : 'text-red-600'}>
                    • Clipboard API: {clipboardStatus.hasClipboardAPI ? '✅' : '❌'}
                  </div>
                  <div className={clipboardStatus.isSecureContext ? 'text-green-600' : 'text-red-600'}>
                    • HTTPS: {clipboardStatus.isSecureContext ? '✅' : '❌'}
                  </div>
                  <div className={clipboardStatus.hasExecCommand ? 'text-green-600' : 'text-red-600'}>
                    • execCommand: {clipboardStatus.hasExecCommand ? '✅' : '❌'}
                  </div>
                </div>
              </div>
              <div>
                <strong>권한 상태:</strong>
                <div className="mt-1 space-y-1">
                  <div>• 권한: {clipboardStatus.clipboardWritePermission || 'unknown'}</div>
                  <div>• 실제 테스트: {clipboardStatus.actualClipboardTest || 'unknown'}</div>
                  {clipboardStatus.actualClipboardError && (
                    <div className="text-red-600 text-xs mt-1">
                      오류: {clipboardStatus.actualClipboardError.substring(0, 50)}...
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 권한 차단 상세 안내 */}
            {clipboardStatus.clipboardWritePermission === 'denied' && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded">
                <div className="text-xs text-red-700">
                  <strong>🚫 클립보드 권한 차단됨</strong>
                  <div className="mt-2 space-y-1">
                    <div><strong>원인:</strong> {clipboardStatus.actualClipboardError}</div>
                    <div><strong>해결방법:</strong></div>
                    <div className="ml-4 space-y-1">
                      <div>• Figma 미리보기가 아닌 실제 HTTPS 사이트에서 접근</div>
                      <div>• 브라우저 설정에서 클립보드 권한 허용</div>
                      <div>• 복사 버튼 클릭 시 수동 복사 다이얼로그 사용</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {clipboardStatus.supportLevel !== 'full' && clipboardStatus.clipboardWritePermission !== 'denied' && (
              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                <div className="text-xs text-blue-700">
                  <strong>💡 복사 방법:</strong>
                  <div className="mt-1">
                    {clipboardStatus.supportLevel === 'partial' 
                      ? '복사 버튼 클릭 시 execCommand 또는 수동 복사 다이얼로그가 제공됩니다.'
                      : '복사 버튼 클릭 시 수동 복사 다이얼로그가 표시됩니다. 텍스트를 직접 선택하여 복사하세요.'
                    }
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 디버그 정보 */}
      {process.env.NODE_ENV === 'development' && (
        <Card className="border-gray-200 bg-gray-50">
          <CardHeader>
            <CardTitle className="text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              개발자 디버그 정보
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs font-mono space-y-2">
              <div>학생 수: {students.length}</div>
              <div>현재 경로: {window.location.pathname}</div>
              <div>현재 검색 파라미터: {window.location.search}</div>
              <div>User Agent: {navigator.userAgent.substring(0, 80)}...</div>
              {clipboardStatus && (
                <details className="mt-2">
                  <summary className="cursor-pointer">클립보드 상세 진단</summary>
                  <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto">
                    {JSON.stringify(clipboardStatus, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 학생 접근 가이드 모달 */}
      <StudentAccessGuide
        students={students}
        isOpen={showAccessGuide}
        onClose={() => setShowAccessGuide(false)}
      />
    </div>
  );
}