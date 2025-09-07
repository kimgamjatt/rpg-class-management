import { useState, useEffect } from "react";
import { useClass } from "./ClassContextFixed";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { QrCode, User, GraduationCap, ArrowLeft } from "lucide-react";
import { QRDiagnosticCard } from "./studentLogin/QRDiagnosticCard";
import { QuickLoginCard } from "./studentLogin/QuickLoginCard";
import { useAutoLogin } from "./studentLogin/useAutoLogin";
import { generatePin, generateQRUrl, isMobileDevice, isQRAccess, getURLParams } from "./studentLogin/helpers";
import { usePageMetadata, generateLoginMetadata } from "../utils/usePageMetadata";

interface StudentLoginProps {
  onLoginSuccess: (student: any) => void;
  onSwitchToTeacher: () => void;
}

export function StudentLogin({ onLoginSuccess, onSwitchToTeacher }: StudentLoginProps) {
  const { students } = useClass();
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<string>('');

  // 선택된 학생 정보 가져오기
  const currentSelectedStudentData = selectedStudent ? students.find(s => s.id === selectedStudent) : null;
  
  // 페이지 메타데이터 설정
  usePageMetadata(generateLoginMetadata(currentSelectedStudentData?.name));

  console.log('StudentLogin component rendered, students:', students.length);

  // QR 코드 접근 감지
  useEffect(() => {
    const urlParams = getURLParams();
    
    if (isQRAccess(urlParams)) {
      console.log('📱 QR 코드로 모바일 접근 감지됨');
      console.log('User Agent:', navigator.userAgent);
      console.log('Screen size:', window.screen.width, 'x', window.screen.height);
      console.log('Viewport size:', window.innerWidth, 'x', window.innerHeight);
    }
  }, []);

  // 자동 로그인 훅 사용
  const { 
    autoLoginAttempted, 
    isAutoLogging, 
    autoLoginFailed, 
    debugInfo,
    setAutoLoginFailed 
  } = useAutoLogin({ 
    students, 
    onLoginSuccess: (student) => {
      console.log('🎉 자동 로그인 성공, 학생 앱으로 즉시 전환:', student.name);
      // 자동 로그인 성공 시 해당 학생 선택
      setSelectedStudent(student.id);
      onLoginSuccess(student);
    }
  });

  // 자동 로그인 실패 시 학생 자동 선택
  useEffect(() => {
    if (autoLoginFailed) {
      const urlParams = getURLParams();
      if (urlParams.studentId) {
        setSelectedStudent(urlParams.studentId);
      }
    }
  }, [autoLoginFailed]);

  // 로그인 처리
  const handleLogin = () => {
    if (!selectedStudent) {
      setError('학생을 선택해주세요.');
      return;
    }

    const student = students.find(s => s.id === selectedStudent);
    if (!student) {
      setError('존재하지 않는 학생입니다.');
      return;
    }

    const correctPin = generatePin(student.number);
    if (pin !== correctPin) {
      setError('PIN 번호가 올바르지 않습니다.');
      return;
    }

    setError('');
    onLoginSuccess(student);
  };

  // 자동 로그인 중일 때는 로딩 화면 표시
  if (isAutoLogging) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-lg mb-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
          <h2 className="text-xl font-semibold text-purple-900 mb-2">자동 로그인 중...</h2>
          <p className="text-purple-600">잠시만 기다려주세요</p>
          {debugInfo && (
            <div className="mt-4 text-xs bg-white/60 p-2 rounded">
              {debugInfo}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4 mobile-compact">
      <div className="w-full max-w-md mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-lg mb-4">
            <GraduationCap className="w-10 h-10 text-purple-600" />
          </div>
          <h1 className="text-3xl font-bold text-purple-900 mb-2">학생 로그인</h1>
          <p className="text-purple-600">우리 반 RPG 시스템에 오신 것을 환영합니다!</p>
        </div>

        {/* 로그인 카드 */}
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-4">
            <CardTitle className="flex items-center justify-center gap-2 text-purple-800">
              <User className="w-5 h-5" />
              학생 인증
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 학생 선택 */}
            <div>
              <label className="block text-sm font-medium text-purple-700 mb-2">
                학생 선택
              </label>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">학생을 선택하세요</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.number}번 {student.name}
                  </option>
                ))}
              </select>
            </div>

            {/* PIN 입력 */}
            <div>
              <label className="block text-sm font-medium text-purple-700 mb-2">
                PIN 번호 (4자리)
              </label>
              <Input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="PIN 번호를 입력하세요"
                maxLength={4}
                className="text-center text-lg tracking-widest"
              />
            </div>

            {/* 에러 메시지 */}
            {error && (
              <div className="text-red-600 text-sm text-center bg-red-50 p-2 rounded-lg">
                {error}
              </div>
            )}
            
            {/* 자동 로그인 실패 메시지 */}
            {autoLoginFailed && (
              <div className="text-orange-600 text-sm text-center bg-orange-50 p-3 rounded-lg border border-orange-200">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <QrCode className="w-4 h-4" />
                  <strong>QR 코드 인식됨</strong>
                </div>
                <p>{autoLoginFailed}</p>
                
                {/* QR 코드 접근 시 간편한 안내 */}
                {selectedStudent && (
                  <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded">
                    <div className="text-blue-700 text-xs">
                      <div className="font-medium mb-1">💡 빠른 로그인:</div>
                      <div>해당 학생이 자동 선택되었습니다.</div>
                      <div>PIN 번호만 입력하고 로그인하세요!</div>
                    </div>
                  </div>
                )}
                
                {debugInfo && (
                  <div className="mt-2 text-xs bg-white p-2 rounded border">
                    <strong>디버그:</strong> {debugInfo}
                  </div>
                )}
              </div>
            )}

            {/* PIN 힌트 */}
            {selectedStudent && (
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-700 text-center">
                  💡 힌트: PIN은 1000 + 번호입니다
                </p>
                <p className="text-xs text-blue-600 text-center mt-1">
                  (예: 1번 학생의 PIN은 1001)
                </p>
              </div>
            )}

            {/* 로그인 버튼 */}
            <Button 
              onClick={handleLogin}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3"
              disabled={!selectedStudent || pin.length !== 4}
            >
              로그인
            </Button>

            {/* QR 코드 정보 */}
            {selectedStudent && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <QrCode className="w-4 h-4" />
                  개별 학생 페이지 URL (NEW!)
                </div>
                <div className="text-xs text-gray-500 break-all bg-white p-2 rounded border">
                  {(() => {
                    try {
                      const student = students.find(s => s.id === selectedStudent);
                      if (student) {
                        const newUrl = generateQRUrl(selectedStudent, generatePin(student.number));
                        return newUrl;
                      }
                      return '학생 정보를 찾을 수 없습니다.';
                    } catch (error) {
                      console.error('QR URL 생성 실패:', error);
                      return 'URL 생성 중 오류가 발생했습니다.';
                    }
                  })()}
                </div>
                <div className="mt-2 text-xs text-blue-600">
                  💡 이제 각 학생마다 고유한 개별 페이지가 생성됩니다!
                </div>
                <div className="mt-1 text-xs text-green-600">
                  🎯 /student/{selectedStudent} 경로로 직접 접근 가능
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 선생님 모드로 돌아가기 */}
        <div className="text-center mt-6">
          <Button
            variant="ghost"
            onClick={onSwitchToTeacher}
            className="text-purple-600 hover:text-purple-800"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            선생님 모드로 돌아가기
          </Button>
        </div>

        {/* QR 진단 카드 */}
        <QRDiagnosticCard 
          studentsLength={students.length}
          autoLoginAttempted={autoLoginAttempted}
          autoLoginFailed={autoLoginFailed}
          debugInfo={debugInfo}
        />

        {/* 빠른 로그인 카드 */}
        <QuickLoginCard 
          students={students}
          onQuickLogin={onLoginSuccess}
          onSetSelectedStudent={setSelectedStudent}
          onSetPin={setPin}
          maxStudents={3}
        />
      </div>
    </div>
  );
}