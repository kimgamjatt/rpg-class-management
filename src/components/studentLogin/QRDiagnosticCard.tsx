import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { QrCode } from 'lucide-react';
import { getURLParams, isMobileDevice, isLocalhost, isQRAccess } from './helpers';

interface QRDiagnosticCardProps {
  studentsLength: number;
  autoLoginAttempted: boolean;
  autoLoginFailed: string;
  debugInfo: string;
}

export function QRDiagnosticCard({ 
  studentsLength, 
  autoLoginAttempted, 
  autoLoginFailed, 
  debugInfo 
}: QRDiagnosticCardProps) {
  const urlParams = getURLParams();
  const hasQRParams = isQRAccess(urlParams);

  return (
    <Card className="mt-6 bg-blue-50 border-blue-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg text-blue-800">🔍 QR 코드 접속 진단</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-sm space-y-3">
          {/* 기본 정보 */}
          <div className="bg-white/70 p-3 rounded border">
            <div><strong>현재 URL:</strong> <span className="text-xs break-all">{window.location.href}</span></div>
            <div><strong>기기:</strong> {isMobileDevice() ? '📱 모바일' : '💻 데스크톱'}</div>
            <div><strong>호스트:</strong> {window.location.host}</div>
            <div><strong>학생 수:</strong> {studentsLength}명 {studentsLength > 0 ? '✅' : '❌ 로딩 중...'}</div>
            <div><strong>자동 로그인:</strong> {autoLoginAttempted ? '✅ 시도됨' : '❌ 대기 중'}</div>
          </div>

          {/* URL 파라미터 분석 */}
          <div className="bg-white/70 p-3 rounded border">
            <strong>URL 파라미터 분석:</strong>
            <div className="ml-4 text-xs mt-1">
              <div>MODE: {urlParams.mode || '없음'}</div>
              <div>ID: {urlParams.studentId || '없음'}</div>
              <div>TOKEN: {urlParams.token ? `있음(${urlParams.token.length}자)` : '없음'}</div>
              <div>PIN: {urlParams.pin || '없음'}</div>
              <div className={`font-semibold ${hasQRParams ? 'text-green-600' : 'text-gray-500'}`}>
                QR 접근: {hasQRParams ? '✅ 감지됨' : '❌ 일반 접근'}
              </div>
            </div>
          </div>

          {/* QR 코드 스캔 상태 */}
          {hasQRParams ? (
            <div className="bg-purple-100 border border-purple-300 p-3 rounded">
              <div className="flex items-center gap-2 font-semibold text-purple-800 mb-2">
                <QrCode className="w-4 h-4" />
                QR 코드 스캔 감지!
              </div>
              <div className="text-xs space-y-1">
                <div><strong>접속 기기:</strong> {isMobileDevice() ? '📱 모바일' : '💻 데스크톱'}</div>
                <div><strong>처리 상태:</strong> {
                  studentsLength === 0 ? '⏳ 학생 데이터 로딩 대기 중...' :
                  autoLoginAttempted ? (autoLoginFailed ? '❌ 자동 로그인 실패 - 수동 로그인 필요' : '✅ 자동 로그인 성공!') :
                  '🔄 자동 로그인 처리 중...'
                }</div>
                {debugInfo && <div><strong>상세 상태:</strong> {debugInfo}</div>}
              </div>
            </div>
          ) : (
            <div className="bg-gray-100 p-3 rounded text-xs text-gray-600">
              일반 웹 접근입니다. QR 코드 파라미터가 감지되지 않았습니다.
            </div>
          )}

          {/* 환경별 안내 */}
          {isLocalhost() ? (
            <div className="bg-yellow-100 border border-yellow-300 p-3 rounded text-xs">
              <strong>⚠️ 개발 환경 알림:</strong><br/>
              현재 localhost에서 실행 중입니다. QR 코드가 모바일에서 작동하지 않을 수 있습니다.<br/>
              <strong>해결방법:</strong>
              <ul className="mt-1 ml-4 list-disc">
                <li>사이트를 온라인에 배포 (권장)</li>
                <li>같은 WiFi에서 컴퓨터 IP 주소 사용</li>
              </ul>
            </div>
          ) : (
            <div className="bg-green-100 border border-green-300 p-3 rounded text-xs">
              <strong>✅ 배포 환경 확인:</strong><br/>
              현재 온라인 환경에서 실행 중입니다. QR 코드가 정상적으로 작동해야 합니다.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}