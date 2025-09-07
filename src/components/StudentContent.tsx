import { StudentOverviewPanel } from "./StudentOverviewPanel";
import { StudentClassStatusPanel } from "./StudentClassStatusPanel";
import { StudentClassAnnouncementsPanel } from "./StudentClassAnnouncementsPanel";
import { StudentSchedulePanel } from "./StudentSchedulePanel";
import { StudentMissionPanel } from "./StudentMissionPanel";
import { StudentPortfolioPanel } from "./StudentPortfolioPanel";
import { StudentAchievementPanel } from "./StudentAchievementPanel";
import { StudentShopPanel } from "./StudentShopPanel";
import { StudentWalletPanel } from "./StudentWalletPanel";
import { StudentSettingsPanel } from "./StudentSettingsPanel";
import { StudentCharacterPanel } from "./StudentCharacterPanel";
import { Button } from "./ui/button";
import { ArrowLeft } from "lucide-react";

interface StudentContentProps {
  student: any;
  activePanel: string;
  onSwitchToTeacher: () => void;
  onSwitchToAvatarComposer?: () => void;
}

export function StudentContent({ student, activePanel, onSwitchToTeacher, onSwitchToAvatarComposer }: StudentContentProps) {
  // Handle null student case
  if (!student) {
    return (
      <div className="w-full h-screen overflow-hidden">
        <div className="bg-white border-b border-purple-100 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-purple-900">
                학생 정보 로딩 중...
              </h1>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onSwitchToTeacher}
              className="opacity-20 hover:opacity-100 transition-opacity text-xs text-gray-500"
            >
              <ArrowLeft className="w-3 h-3 mr-1" />
              선생님
            </Button>
          </div>
        </div>
        <div className="flex-1 h-[calc(100vh-73px)] overflow-y-auto p-6">
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-purple-400">
              <div className="text-lg mb-2">🔄</div>
              <p>학생 데이터를 불러오는 중입니다...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activePanel) {
      case 'overview':
        return <StudentOverviewPanel student={student} />;
      case 'character':
        return <StudentCharacterPanel student={student} onSwitchToAvatarComposer={onSwitchToAvatarComposer} />;
      case 'class-status':
        return <StudentClassStatusPanel student={student} />;
      case 'class-announcements':
        return <StudentClassAnnouncementsPanel student={student} />;
      case 'class-schedule':
        return <StudentSchedulePanel student={student} />;
      case 'my-missions':
        return <StudentMissionPanel student={student} />;
      case 'my-portfolio':
        return <StudentPortfolioPanel student={student} />;
      case 'achievements':
        return <StudentAchievementPanel student={student} />;
      case 'item-shop':
        return <StudentShopPanel student={student} />;
      case 'my-wallet':
        return <StudentWalletPanel student={student} />;
      case 'settings':
        return <StudentSettingsPanel student={student} />;
      default:
        return <StudentOverviewPanel student={student} />;
    }
  };

  const getPanelTitle = () => {
    const titles: { [key: string]: string } = {
      'overview': '내 정보',
      'character': '내 캐릭터',
      'class-status': '우리반 친구들',
      'class-announcements': '학급 알림',
      'class-schedule': '우리 반 일정',
      'my-missions': '내 미션',
      'my-portfolio': '나의 포트폴리오',
      'achievements': '내 업적',
      'item-shop': '아이템 상점',
      'my-wallet': '내 지갑',
      'settings': '개인 설정'
    };
    return titles[activePanel] || '내 정보';
  };

  return (
    <div className="w-full h-screen overflow-hidden">
      {/* 헤더 - 모바일 최적화 */}
      <div className="bg-white border-b border-purple-100 p-3 md:p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-3">
            <h1 className="text-lg md:text-2xl font-bold text-purple-900">
              {getPanelTitle()}
            </h1>
            <div className="text-xs md:text-sm text-purple-600">
              안녕하세요, {student.name}님! 🌟
            </div>
          </div>
          
          {/* 선생님 모드 전환 버튼 (숨김 - 개발용) */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onSwitchToTeacher}
            className="opacity-20 hover:opacity-100 transition-opacity text-xs text-gray-500"
          >
            <ArrowLeft className="w-3 h-3 mr-1" />
            선생님
          </Button>
        </div>
      </div>

      {/* 메인 컨텐츠 - 모바일 최적화 */}
      <div className="flex-1 h-[calc(100vh-65px)] md:h-[calc(100vh-73px)] overflow-y-auto p-3 md:p-6">
        {renderContent()}
      </div>
    </div>
  );
}