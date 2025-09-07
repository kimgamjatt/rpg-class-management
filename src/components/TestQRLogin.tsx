import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { useClass } from './ClassContextFixed';
import { generatePin, generateQRUrl, getBaseUrl } from './studentLogin/helpers';
import QRCode from 'qrcode';

export function TestQRLogin() {
  const { students } = useClass();
  const [testResults, setTestResults] = useState<string[]>([]);
  const [qrTests, setQrTests] = useState<Array<{
    student: any;
    url: string;
    qrCode: string;
    pin: string;
  }>>([]);

  const addLog = (message: string) => {
    console.log(message);
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testQRGeneration = async () => {
    addLog('=== QR 코드 생성 테스트 시작 ===');
    
    if (students.length === 0) {
      addLog('❌ 테스트할 학생이 없습니다.');
      return;
    }

    const baseUrl = getBaseUrl();
    addLog(`🌐 Base URL: ${baseUrl}`);
    addLog(`📍 현재 위치: ${window.location.href}`);
    addLog(`🖥️ 환경: ${window.location.hostname === 'localhost' ? '개발' : '배포'}`);

    const testResults: Array<{
      student: any;
      url: string;
      qrCode: string;
      pin: string;
    }> = [];

    for (const student of students.slice(0, 3)) { // 처음 3명만 테스트
      addLog(`\n--- ${student.name} (${student.number}번) 테스트 ---`);
      
      const pin = generatePin(student.number || 1);
      addLog(`🔢 생성된 PIN: ${pin}`);
      
      const url = generateQRUrl(student.id, pin);
      addLog(`🔗 생성된 URL: ${url}`);
      
      try {
        const qrDataUrl = await QRCode.toDataURL(url, {
          width: 200,
          margin: 2,
          color: {
            dark: '#4a4658',
            light: '#ffffff'
          }
        });
        
        testResults.push({
          student,
          url,
          qrCode: qrDataUrl,
          pin
        });
        
        addLog(`✅ QR 코드 생성 성공 (크기: ${qrDataUrl.length})`);
        
        // URL 유효성 테스트 (개별 경로 방식 지원)
        try {
          const testUrl = new URL(url);
          const params = new URLSearchParams(testUrl.search);
          const pathMatch = testUrl.pathname.match(/^\/student\/([^\/]+)/);
          const pathStudentId = pathMatch ? decodeURIComponent(pathMatch[1]) : null;
          const paramStudentId = params.get('id');
          const token = params.get('token');
          const pinParam = params.get('pin');
          const mode = params.get('mode');
          
          addLog(`📝 URL 파싱 결과 (개별 경로 지원):`);
          addLog(`   - 경로: ${testUrl.pathname}`);
          addLog(`   - 경로에서 추출한 학생ID: ${pathStudentId}`);
          addLog(`   - 파라미터 mode: ${mode}`);
          addLog(`   - 파라미터 id: ${paramStudentId}`);
          addLog(`   - 최종 학생ID: ${pathStudentId || paramStudentId}`);
          addLog(`   - token: ${token ? '있음' : '없음'}`);
          addLog(`   - pin: ${pinParam ? '있음' : '없음'}`);
          
          if (token) {
            try {
              let paddedToken = token.replace(/[-_]/g, (match) => {
                return { '-': '+', '_': '/' }[match] || match;
              });
              while (paddedToken.length % 4) {
                paddedToken += '=';
              }
              const decoded = atob(paddedToken);
              const finalStudentId = pathStudentId || paramStudentId;
              addLog(`   - 디코딩된 토큰: ${decoded}`);
              addLog(`   - 예상 토큰: ${finalStudentId}:${pin}`);
              addLog(`   - 토큰 매치: ${decoded === `${finalStudentId}:${pin}` ? '✅' : '❌'}`);
            } catch (error) {
              addLog(`   - 토큰 디코딩 실패: ${error}`);
            }
          }
          
        } catch (error) {
          addLog(`❌ URL 파싱 실패: ${error}`);
        }
        
      } catch (error) {
        addLog(`❌ QR 코드 생성 실패: ${error}`);
      }
    }
    
    setQrTests(testResults);
    addLog('\n=== QR 코드 생성 테스트 완료 ===');
  };

  const testCurrentURL = () => {
    addLog('=== 현재 URL 테스트 (개별 경로 지원) ===');
    
    const currentUrl = window.location.href;
    addLog(`현재 URL: ${currentUrl}`);
    addLog(`경로: ${window.location.pathname}`);
    
    // 개별 학생 경로 체크
    const pathMatch = window.location.pathname.match(/^\/student\/([^\/]+)/);
    const pathStudentId = pathMatch ? decodeURIComponent(pathMatch[1]) : null;
    
    // 파라미터 체크
    const urlParams = new URLSearchParams(window.location.search);
    const paramStudentId = urlParams.get('id');
    const token = urlParams.get('token');
    const pin = urlParams.get('pin');
    const mode = urlParams.get('mode');
    
    addLog(`URL 분석:`);
    addLog(`- 경로에서 추출한 학생ID: ${pathStudentId}`);
    addLog(`- 파라미터 mode: ${mode}`);
    addLog(`- 파라미터 id: ${paramStudentId}`);
    addLog(`- token: ${token}`);
    addLog(`- pin: ${pin}`);
    
    const finalStudentId = pathStudentId || paramStudentId;
    addLog(`- 최종 학생ID: ${finalStudentId}`);
    
    if (finalStudentId && (token || pin)) {
      addLog('✅ QR 접근 감지됨 (개별 경로 또는 파라미터)');
      
      const student = students.find(s => s.id === finalStudentId);
      if (student) {
        addLog(`✅ 학생 찾음: ${student.name}`);
        const expectedPin = generatePin(student.number || 1);
        addLog(`예상 PIN: ${expectedPin}`);
        
        if (token) {
          try {
            let paddedToken = token.replace(/[-_]/g, (match) => {
              return { '-': '+', '_': '/' }[match] || match;
            });
            while (paddedToken.length % 4) {
              paddedToken += '=';
            }
            const decoded = atob(paddedToken);
            addLog(`디코딩된 토큰: ${decoded}`);
            addLog(`토큰 매치: ${decoded === `${finalStudentId}:${expectedPin}` ? '✅' : '❌'}`);
          } catch (error) {
            addLog(`토큰 디코딩 실패: ${error}`);
          }
        }
        
        if (pin) {
          addLog(`PIN 매치: ${pin === expectedPin ? '✅' : '❌'}`);
        }
      } else {
        addLog(`❌ 학생을 찾을 수 없음: ${finalStudentId}`);
        addLog(`사용 가능한 학생 ID들: ${students.map(s => s.id).join(', ')}`);
      }
    } else if (pathStudentId) {
      addLog('ℹ️ 개별 학생 경로 접근이지만 토큰/PIN 없음');
      addLog('🔍 이것도 유효한 QR 접근일 수 있습니다 (토큰 없는 접근)');
    } else {
      addLog('ℹ️ QR 접근 파라미터 없음');
    }
  };

  const clearLogs = () => {
    setTestResults([]);
    setQrTests([]);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>🧪 QR 로그인 시스템 테스트</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Button onClick={testQRGeneration}>QR 생성 테스트</Button>
            <Button onClick={testCurrentURL} variant="outline">현재 URL 테스트</Button>
            <Button onClick={clearLogs} variant="secondary">로그 초기화</Button>
          </div>
          
          {testResults.length > 0 && (
            <div className="mt-4">
              <h4 className="font-semibold mb-2">테스트 로그:</h4>
              <div className="bg-gray-100 p-3 rounded-lg max-h-96 overflow-y-auto">
                <pre className="text-xs whitespace-pre-wrap">
                  {testResults.join('\n')}
                </pre>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {qrTests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>생성된 QR 코드들</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {qrTests.map((test, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <h5 className="font-semibold mb-2">{test.student.name} ({test.student.number}번)</h5>
                  <div className="text-center mb-3">
                    <img src={test.qrCode} alt="QR Code" className="w-32 h-32 mx-auto border" />
                  </div>
                  <div className="text-xs space-y-1">
                    <div><strong>PIN:</strong> {test.pin}</div>
                    <div className="break-all"><strong>URL:</strong> {test.url}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full mt-2"
                    onClick={() => {
                      window.open(test.url, '_blank');
                    }}
                  >
                    새 탭에서 열기
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}