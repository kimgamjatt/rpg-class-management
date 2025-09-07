import { useState, useMemo, useEffect } from "react";
import { StudentSidebar } from "./StudentSidebar";
import { StudentContent } from "./StudentContent";
import { ErrorDisplay } from "./ErrorDisplay";
import { LoadingIndicator } from "./LoadingIndicator";
import { StudentWelcomeOverlay } from "./StudentWelcomeOverlay";
import { useClass } from "./ClassContext";
import { usePageMetadata, generateStudentMetadata } from "../utils/usePageMetadata";
import { useAdvancedMetadata, useActivityIndicator } from "../utils/useAdvancedMetadata";

interface StudentAppProps {
  student: any;
  onLogout: () => void;
  onSwitchToTeacher: () => void;
  onSwitchToAvatarComposer?: () => void;
}

export function StudentApp({ student: initialStudent, onLogout, onSwitchToTeacher, onSwitchToAvatarComposer }: StudentAppProps) {
  const [activePanel, setActivePanel] = useState('overview');
  const [showWelcome, setShowWelcome] = useState(false);
  const [isQRAccess, setIsQRAccess] = useState(false);
  const { students } = useClass();

  // 항상 최신 학생 정보를 사용하도록 students에서 찾아서 사용
  const currentStudent = useMemo(() => {
    if (!initialStudent || !students) return initialStudent;
    const foundStudent = students.find(s => s.id === initialStudent.id);
    return foundStudent || initialStudent;
  }, [students, initialStudent]);

  // 학생별 페이지 메타데이터 설정
  usePageMetadata(
    currentStudent ? generateStudentMetadata(currentStudent) : {
      title: '학생 페이지 로딩 중... - RPG 학급관리',
      description: '학생 정보를 불러오고 있습니다.'
    }
  );

  // 고급 메타데이터 기능 (파비콘, 진행률 등)
  const { requestNotificationPermission, sendNotification } = useAdvancedMetadata(currentStudent, {
    enableRealTimeUpdates: true,
    updateInterval: 30000, // 30초마다 업데이트
    enableBrowserNotifications: false, // 기본적으로 비활성화
    enableFavicon: true,
    enableProgressInTitle: true
  });

  // 활동 상태 표시 (학생이 페이지에 활성화되어 있음을 나타냄)
  useActivityIndicator(true, '학습중');

  // QR 코드 접근 감지 및 웰컴 메시지 표시 (페이지 세션당 한 번만 표시)
  useEffect(() => {
    const checkQRAccess = () => {
      if (!currentStudent) return;
      
      const urlParams = new URLSearchParams(window.location.search);
      const hasQRParams = urlParams.get('token') || urlParams.get('pin') || urlParams.get('qr');
      const sessionKey = `welcome_shown_${currentStudent.id}_${Date.now().toString().slice(0, -6)}`; // 시간 기반 고유키
      
      // localStorage에서 오늘 환영 메시지를 이미 봤는지 확인
      const today = new Date().toDateString();
      const lastWelcomeDate = localStorage.getItem(`last_welcome_${currentStudent.id}`);
      const welcomeShownToday = lastWelcomeDate === today;
      
      // QR 파라미터가 있고, 오늘 아직 환영 메시지를 보지 않았을 때만 표시
      if (hasQRParams && !welcomeShownToday) {
        if (import.meta.env?.DEV) {
          console.log('🎯 QR 접근 감지 - 환영 메시지 표시');
        }
        setIsQRAccess(true);
        setShowWelcome(true);
        // 오늘 날짜로 환영 메시지 표시 기록
        localStorage.setItem(`last_welcome_${currentStudent.id}`, today);
      } else {
        if (import.meta.env?.DEV) {
          console.log('❌ QR 접근 아님 또는 이미 오늘 환영 메시지 표시됨:', { 
            hasQRParams, 
            welcomeShownToday,
            lastWelcomeDate,
            today,
            studentId: currentStudent.id 
          });
        }
      }
    };

    // 컴포넌트 마운트 시 체크 (약간의 지연으로 안정성 확보)
    const timeoutId = setTimeout(checkQRAccess, 100);
    
    return () => clearTimeout(timeoutId);
  }, [currentStudent]);

  console.log('StudentApp 렌더링:', {
    initialStudentId: initialStudent?.id,
    currentStudentId: currentStudent?.id,
    walletMeso: currentStudent?.personalData?.wallet?.meso,
    walletDiamond: currentStudent?.personalData?.wallet?.diamond
  });

  // Handle null student case
  if (!currentStudent) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-yellow-50">
        <div className="text-center">
          <div className="text-4xl mb-4">🔄</div>
          <h2 className="text-xl font-semibold text-purple-900 mb-2">학생 정보 로딩 중...</h2>
          <p className="text-purple-600 mb-4">잠시만 기다려주세요.</p>
          <button
            onClick={onSwitchToTeacher}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            선생님 모드로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex relative">
      <StudentSidebar 
        student={currentStudent}
        activePanel={activePanel}
        onPanelChange={setActivePanel}
        onLogout={onLogout}
      />
      <div className="flex-1 bg-yellow-50 overflow-x-hidden">
        <StudentContent 
          student={currentStudent}
          activePanel={activePanel}
          onSwitchToTeacher={onSwitchToTeacher}
          onSwitchToAvatarComposer={onSwitchToAvatarComposer}
        />
      </div>
      
      {/* 전역 에러 및 로딩 표시 */}
      <ErrorDisplay />
      <LoadingIndicator />

      {/* QR 접근 시 웰컴 오버레이 */}
      {showWelcome && currentStudent && (
        <StudentWelcomeOverlay
          student={currentStudent}
          isQRAccess={isQRAccess}
          onClose={() => setShowWelcome(false)}
        />
      )}
    </div>
  );
}