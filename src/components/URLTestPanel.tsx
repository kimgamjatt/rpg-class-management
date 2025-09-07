import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  ExternalLink, 
  Copy, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw,
  Globe,
  Smartphone,
  Monitor
} from 'lucide-react';
import { copyToClipboard, getClipboardSupportLevel } from '../utils/clipboard';
import { toast } from 'sonner';
import { useClass } from './ClassContextFixed';
import { 
  validateStudentUrl, 
  generateStudentUrl, 
  getBrowserCompatibility,
  getAccessType 
} from './RouteHandler';

export function URLTestPanel() {
  const { students } = useClass();
  const [testUrl, setTestUrl] = useState('');
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isTestingAll, setIsTestingAll] = useState(false);
  const [compatibility, setCompatibility] = useState(getBrowserCompatibility());
  const [clipboardSupport, setClipboardSupport] = useState(getClipboardSupportLevel());

  // 현재 환경 정보
  const currentInfo = {
    origin: window.location.origin,
    pathname: window.location.pathname,
    search: window.location.search,
    userAgent: navigator.userAgent.substring(0, 80) + '...',
    accessType: getAccessType()
  };

  // 브라우저 호환성 새로고침
  const refreshCompatibility = () => {
    setCompatibility(getBrowserCompatibility());
    setClipboardSupport(getClipboardSupportLevel());
    toast.success('브라우저 호환성 정보 새로고침됨');
  };

  // 단일 URL 테스트
  const testSingleUrl = async (url: string, label: string = '테스트 URL') => {
    const validation = validateStudentUrl(url);
    const testResult = {
      id: Date.now(),
      url,
      label,
      validation,
      timestamp: new Date().toLocaleTimeString(),
      tested: false
    };

    // 새 탭에서 열어보기
    try {
      const newWindow = window.open(url, '_blank');
      if (newWindow) {
        testResult.tested = true;
        toast.success(`${label} 새 탭에서 열림`);
      } else {
        toast.error('팝업이 차단되었습니다.');
      }
    } catch (error) {
      toast.error(`테스트 실패: ${error}`);
    }

    setTestResults(prev => [testResult, ...prev.slice(0, 9)]); // 최근 10개만 유지
    return testResult;
  };

  // 모든 학생 URL 테스트
  const testAllStudents = async () => {
    if (students.length === 0) {
      toast.error('등록된 학생이 없습니다.');
      return;
    }

    setIsTestingAll(true);
    const results = [];

    for (const student of students.slice(0, 5)) { // 처음 5명만 테스트
      const urlWithAuth = generateStudentUrl(student.id, {
        token: student.qrToken || 'default-token',
        pin: student.password || '1234',
        includeQRParams: true
      });

      const result = await testSingleUrl(urlWithAuth, `${student.name} (QR)`);
      results.push(result);

      // 0.5초 간격으로 테스트
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setIsTestingAll(false);
    toast.success(`${results.length}명의 학생 URL 테스트 완료`);
  };

  // 클립보드 복사 (개선된 버전)
  const handleCopyToClipboard = async (text: string, label: string) => {
    const success = await copyToClipboard(text, label, {
      showToast: true,
      fallbackDialog: true
    });
    return success;
  };

  // 클립보드 지원 상태 업데이트
  useEffect(() => {
    const updateClipboardSupport = () => {
      setClipboardSupport(getClipboardSupportLevel());
    };

    window.addEventListener('focus', updateClipboardSupport);
    document.addEventListener('visibilitychange', updateClipboardSupport);

    return () => {
      window.removeEventListener('focus', updateClipboardSupport);
      document.removeEventListener('visibilitychange', updateClipboardSupport);
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* 현재 환경 정보 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            현재 환경 정보
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">도메인</p>
              <p className="font-mono bg-gray-100 p-1 rounded">{currentInfo.origin}</p>
            </div>
            <div>
              <p className="text-gray-500">접근 방식</p>
              <Badge variant={currentInfo.accessType === 'path' ? 'default' : 'secondary'}>
                {currentInfo.accessType === 'path' ? '경로 기반' : 
                 currentInfo.accessType === 'params' ? '파라미터 기반' : '직접 접근'}
              </Badge>
            </div>
            <div>
              <p className="text-gray-500">현재 경로</p>
              <p className="font-mono text-xs bg-gray-100 p-1 rounded">{currentInfo.pathname}</p>
            </div>
            <div>
              <p className="text-gray-500">쿼리 파라미터</p>
              <p className="font-mono text-xs bg-gray-100 p-1 rounded">
                {currentInfo.search || '없음'}
              </p>
            </div>
          </div>
          
          <div>
            <p className="text-gray-500 mb-1">유저 에이전트</p>
            <p className="font-mono text-xs bg-gray-100 p-2 rounded">{currentInfo.userAgent}</p>
          </div>
        </CardContent>
      </Card>

      {/* 브라우저 호환성 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="w-5 h-5" />
            브라우저 호환성
            <Button variant="outline" size="sm" onClick={refreshCompatibility}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(compatibility).map(([feature, supported]) => (
              <div key={feature} className="flex items-center gap-2">
                {supported ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>

          {/* 클립보드 지원 상태 */}
          <div className="border-t pt-4">
            <h4 className="font-medium mb-2">📋 클립보드 지원 상태</h4>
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
        </CardContent>
      </Card>

      {/* URL 테스트 도구 */}
      <Card>
        <CardHeader>
          <CardTitle>URL 테스트 도구</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 수동 URL 테스트 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">테스트할 URL 입력</label>
            <div className="flex gap-2">
              <Input 
                value={testUrl}
                onChange={(e) => setTestUrl(e.target.value)}
                placeholder="예: /student/김민수?token=abc&pin=1234"
                className="font-mono text-sm"
              />
              <Button 
                variant="outline"
                onClick={() => testSingleUrl(testUrl)}
                disabled={!testUrl.trim()}
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* 빠른 테스트 버튼들 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">빠른 테스트</label>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => testSingleUrl(window.location.origin, '홈페이지')}
              >
                홈페이지
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => testSingleUrl(`${window.location.origin}/student/test-student`, '가상 학생')}
              >
                가상 학생
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => testSingleUrl(`${window.location.origin}/not-found`, '404 테스트')}
              >
                404 테스트
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={testAllStudents}
                disabled={isTestingAll || students.length === 0}
              >
                {isTestingAll ? '테스트 중...' : '전체 학생'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 학생별 URL 목록 */}
      <Card>
        <CardHeader>
          <CardTitle>학생 개별 페이지 URL</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {students.slice(0, 10).map((student: any) => {
              const plainUrl = generateStudentUrl(student.id);
              const qrUrl = generateStudentUrl(student.id, {
                token: student.qrToken || 'default-token',
                pin: student.password || '1234',
                includeQRParams: true
              });
              const validation = validateStudentUrl(qrUrl);

              return (
                <div key={student.id} className="border rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {student.name?.charAt(0) || '?'}
                    </div>
                    <span className="font-medium">{student.name}</span>
                    {validation.isValid ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500 w-16">일반:</span>
                      <code className="flex-1 bg-gray-100 p-1 rounded text-xs">{plainUrl}</code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyToClipboard(plainUrl, '일반 URL')}
                        className={`
                          ${clipboardSupport === 'full' ? 'clipboard-btn-full' : ''}
                          ${clipboardSupport === 'partial' ? 'clipboard-btn-partial' : ''}
                          ${clipboardSupport === 'none' ? 'clipboard-btn-blocked' : ''}
                        `}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => testSingleUrl(plainUrl, `${student.name} 일반`)}
                      >
                        <ExternalLink className="w-3 h-3" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500 w-16">QR:</span>
                      <code className="flex-1 bg-gray-100 p-1 rounded text-xs">{qrUrl}</code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyToClipboard(qrUrl, 'QR URL')}
                        className={`
                          ${clipboardSupport === 'full' ? 'clipboard-btn-full' : ''}
                          ${clipboardSupport === 'partial' ? 'clipboard-btn-partial' : ''}
                          ${clipboardSupport === 'none' ? 'clipboard-btn-blocked' : ''}
                        `}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => testSingleUrl(qrUrl, `${student.name} QR`)}
                      >
                        <Smartphone className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>

                  {!validation.isValid && (
                    <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                      문제: {validation.errors.join(', ')}
                    </div>
                  )}
                </div>
              );
            })}
            
            {students.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                등록된 학생이 없습니다.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 테스트 결과 */}
      {testResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>최근 테스트 결과</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {testResults.map((result) => (
                <div key={result.id} className="flex items-center gap-3 p-2 border rounded text-sm">
                  <span className="text-gray-500 text-xs">{result.timestamp}</span>
                  <span className="font-medium">{result.label}</span>
                  {result.validation.isValid ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-500" />
                  )}
                  {result.tested && (
                    <Badge variant="secondary" className="text-xs">테스트됨</Badge>
                  )}
                  <code className="flex-1 text-xs bg-gray-100 p-1 rounded truncate">
                    {result.url}
                  </code>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default URLTestPanel;