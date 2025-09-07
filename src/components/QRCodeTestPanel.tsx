import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { useClass } from './ClassContextFixed_NEW';
import { generatePin, generateQRUrl, getBaseUrl } from './studentLogin/helpers';
import { Copy, QrCode, ExternalLink, Smartphone } from 'lucide-react';

export function QRCodeTestPanel() {
  const { students } = useClass();
  const [copiedUrl, setCopiedUrl] = useState<string>('');
  const [testResults, setTestResults] = useState<any[]>([]);

  // QR URL 복사
  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(''), 2000);
    } catch (error) {
      console.error('클립보드 복사 실패:', error);
    }
  };

  // QR 코드 테스트
  const testQRCode = async (student: any) => {
    const pin = generatePin(student.number);
    const qrUrl = generateQRUrl(student.id, pin);
    
    const testResult = {
      studentId: student.id,
      studentName: student.name,
      studentNumber: student.number,
      pin,
      qrUrl,
      timestamp: new Date().toISOString(),
      tested: true
    };
    
    console.log('🧪 QR 코드 테스트:', testResult);
    
    setTestResults(prev => [testResult, ...prev.slice(0, 4)]); // 최근 5개만 유지
    
    return testResult;
  };

  // 모든 학생 QR 코드 생성
  const generateAllQRCodes = () => {
    const results = students.map(student => {
      const pin = generatePin(student.number);
      const qrUrl = generateQRUrl(student.id, pin);
      
      return {
        studentId: student.id,
        studentName: student.name,
        studentNumber: student.number,
        pin,
        qrUrl,
        individualUrl: `/student/${encodeURIComponent(student.id)}`,
        paramUrl: `/?mode=student&id=${encodeURIComponent(student.id)}&pin=${pin}`,
        timestamp: new Date().toISOString()
      };
    });
    
    console.log('📋 전체 QR 코드 목록:', results);
    
    // CSV 형태로 다운로드 가능하게 준비
    const csvContent = [
      'StudentName,StudentNumber,StudentId,Pin,IndividualUrl,QRUrl,ParamUrl',
      ...results.map(r => `${r.studentName},${r.studentNumber},${r.studentId},${r.pin},${getBaseUrl()}${r.individualUrl},${r.qrUrl},${getBaseUrl()}${r.paramUrl}`)
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `qr_codes_${new Date().toISOString().slice(0, 10)}.csv`);
    link.click();
    
    setTestResults(results.slice(0, 5));
  };

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="w-5 h-5" />
          QR 코드 테스트 패널
          <Badge variant="outline">개발 모드</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 기본 정보 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-3">
            <div className="text-sm text-gray-600">기본 URL</div>
            <div className="font-mono text-xs break-all">{getBaseUrl()}</div>
          </Card>
          <Card className="p-3">
            <div className="text-sm text-gray-600">등록된 학생</div>
            <div className="text-2xl font-bold">{students.length}명</div>
          </Card>
          <Card className="p-3">
            <div className="text-sm text-gray-600">테스트 결과</div>
            <div className="text-2xl font-bold">{testResults.length}개</div>
          </Card>
        </div>

        {/* 전체 생성 버튼 */}
        <div className="flex justify-center">
          <Button
            onClick={generateAllQRCodes}
            className="flex items-center gap-2"
            disabled={students.length === 0}
          >
            <QrCode className="w-4 h-4" />
            모든 학생 QR 코드 생성 및 다운로드
          </Button>
        </div>

        {/* 학생별 QR 코드 테스트 */}
        <div>
          <h3 className="font-semibold mb-3">개별 학생 QR 코드 테스트</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-60 overflow-y-auto">
            {students.map(student => (
              <Card key={student.id} className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="font-medium text-sm">{student.name}</div>
                    <div className="text-xs text-gray-500">번호: {student.number}</div>
                  </div>
                  <Button
                    onClick={() => testQRCode(student)}
                    size="sm"
                    variant="outline"
                    className="h-8"
                  >
                    <QrCode className="w-3 h-3" />
                  </Button>
                </div>
                
                {/* 테스트된 결과가 있으면 표시 */}
                {testResults.find(r => r.studentId === student.id) && (
                  <div className="text-xs bg-green-50 p-2 rounded border">
                    <div className="text-green-700 font-medium mb-1">✅ 테스트 완료</div>
                    <div className="space-y-1">
                      <div>PIN: {generatePin(student.number)}</div>
                      <div className="flex items-center gap-1">
                        <Button
                          onClick={() => copyToClipboard(generateQRUrl(student.id, generatePin(student.number)))}
                          size="sm"
                          variant="ghost"
                          className="h-6 px-1"
                        >
                          {copiedUrl === generateQRUrl(student.id, generatePin(student.number)) ? (
                            <span className="text-green-600 text-xs">복사됨!</span>
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </Button>
                        <Button
                          onClick={() => window.open(generateQRUrl(student.id, generatePin(student.number)), '_blank')}
                          size="sm"
                          variant="ghost"
                          className="h-6 px-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>

        {/* 최근 테스트 결과 */}
        {testResults.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">최근 테스트 결과</h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {testResults.map((result, index) => (
                <Card key={index} className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">{result.studentName}</div>
                      <div className="text-xs text-gray-500">
                        PIN: {result.pin} | {new Date(result.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        onClick={() => copyToClipboard(result.qrUrl)}
                        size="sm"
                        variant="ghost"
                        className="h-8"
                      >
                        {copiedUrl === result.qrUrl ? (
                          <span className="text-green-600 text-xs">복사됨!</span>
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        onClick={() => window.open(result.qrUrl, '_blank')}
                        size="sm"
                        variant="ghost"
                        className="h-8"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => {
                          // 모바일 뷰 시뮬레이션
                          const mobileUrl = result.qrUrl + '&mobile=true';
                          window.open(mobileUrl, '_blank', 'width=375,height=667');
                        }}
                        size="sm"
                        variant="ghost"
                        className="h-8"
                      >
                        <Smartphone className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-2 text-xs bg-gray-50 p-2 rounded font-mono break-all">
                    {result.qrUrl}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* 도움말 */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h4 className="font-semibold text-blue-800 mb-2">🔍 QR 코드 테스트 방법</h4>
            <div className="text-sm text-blue-700 space-y-1">
              <div>1. 개별 학생의 QR 버튼을 클릭하여 QR URL 생성</div>
              <div>2. 복사 버튼으로 URL을 클립보드에 복사</div>
              <div>3. 외부 링크 버튼으로 새 탭에서 테스트</div>
              <div>4. 모바일 버튼으로 모바일 뷰 시뮬레이션</div>
              <div>5. 전체 생성 버튼으로 모든 학생 QR 코드를 CSV로 다운로드</div>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}