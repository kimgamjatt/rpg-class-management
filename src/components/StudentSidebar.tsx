import { useState } from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { 
  Users, 
  Calendar, 
  Trophy, 
  ShoppingBag, 
  LogOut,
  User,
  ChevronRight,
  Home,
  Target,
  Coins,
  FileText,
  Settings,
  Palette,
  Bell
} from "lucide-react";
import { Separator } from "./ui/separator";

interface StudentSidebarProps {
  student: any;
  activePanel: string;
  onPanelChange: (panel: string) => void;
  onLogout: () => void;
}

export function StudentSidebar({ student, activePanel, onPanelChange, onLogout }: StudentSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Handle null student case
  if (!student) {
    return (
      <div className="w-80 bg-white border-r border-purple-100 flex flex-col h-screen">
        <div className="p-4 border-b border-purple-100">
          <div className="text-center text-purple-600">
            학생 정보를 불러오는 중...
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-purple-400">데이터를 로딩 중입니다.</div>
        </div>
      </div>
    );
  }

  const menuItems = [
    {
      id: 'overview',
      label: '내 정보',
      icon: User,
      description: '내 캐릭터와 성장 현황'
    },
    {
      id: 'character',
      label: '내 캐릭터',
      icon: Palette,
      description: '캐릭터 꾸미기와 아이템'
    },
    {
      id: 'class-info',
      label: '학급 정보',
      icon: Users,
      description: '우리 반 현황과 친구들',
      subItems: [
        { id: 'class-status', label: '우리반 친구들', icon: Home },
        { id: 'class-announcements', label: '학급 알림', icon: Bell },
        { id: 'class-schedule', label: '일정', icon: Calendar }
      ]
    },
    {
      id: 'growth-quest',
      label: '성장퀘스트',
      icon: Trophy,
      description: '미션과 도전과제',
      subItems: [
        { id: 'my-missions', label: '내 미션', icon: Target },
        { id: 'my-portfolio', label: '나의 포트폴리오', icon: FileText },
        { id: 'achievements', label: '업적', icon: Trophy }
      ]
    },
    {
      id: 'shop',
      label: '상점',
      icon: ShoppingBag,
      description: '아이템과 보상 구매',
      subItems: [
        { id: 'item-shop', label: '아이템 상점', icon: ShoppingBag },
        { id: 'my-wallet', label: '내 지갑', icon: Coins }
      ]
    },
    {
      id: 'settings',
      label: '개인 설정',
      icon: Settings,
      description: '프로필과 취향 설정'
    }
  ];

  const getExperiencePercent = (exp: number, level: number) => {
    // 현재 레벨에서의 경험치 (0-99)
    const currentLevelExp = exp % 100;
    return (currentLevelExp / 100) * 100;
  };

  return (
    <div className={`bg-white border-r border-purple-100 transition-all duration-300 ${
      isCollapsed ? 'w-12 md:w-16' : 'w-64 md:w-80'
    } flex flex-col h-screen relative`}>
      
      {/* 헤더 - 학생 정보 (모바일 최적화) */}
      <div className="p-2 md:p-4 border-b border-purple-100">
        {!isCollapsed ? (
          <div className="space-y-2 md:space-y-3">
            {/* 학생 기본 정보 */}
            <div className="flex items-center gap-2 md:gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-sm md:text-lg">
                {student.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1 md:gap-2">
                  <h2 className="font-semibold text-purple-900 text-sm md:text-base truncate">{student.name}</h2>
                  <Badge className="bg-purple-200 text-purple-800 text-xs">
                    {student.number}번
                  </Badge>
                </div>
                <p className="text-xs md:text-sm text-purple-600">Level {student.level}</p>
              </div>
            </div>

            {/* 경험치 바 */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs text-purple-600">경험치</span>
                <span className="text-xs text-purple-600">
                  {student.experience % 100} / 100
                </span>
              </div>
              <div className="w-full bg-purple-100 rounded-full h-1.5 md:h-2">
                <div 
                  className="bg-gradient-to-r from-purple-400 to-pink-400 h-1.5 md:h-2 rounded-full transition-all duration-300"
                  style={{ width: `${getExperiencePercent(student.experience, student.level)}%` }}
                />
              </div>
            </div>

            {/* 화폐 정보 */}
            <div className="grid grid-cols-3 gap-1 md:gap-2">
              <div className="bg-yellow-50 p-1.5 md:p-2 rounded-lg text-center">
                <div className="text-sm md:text-lg">💰</div>
                <div className="text-xs text-yellow-800">{student.personalData?.wallet?.meso || 0}</div>
              </div>
              <div className="bg-blue-50 p-1.5 md:p-2 rounded-lg text-center">
                <div className="text-sm md:text-lg">💎</div>
                <div className="text-xs text-blue-800">{student.personalData?.wallet?.diamond || 0}</div>
              </div>
              <div className="bg-green-50 p-1.5 md:p-2 rounded-lg text-center">
                <div className="text-sm md:text-lg">⭐</div>
                <div className="text-xs text-green-800">{student.experience % 100}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-6 h-6 md:w-8 md:h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-xs md:text-sm">
              {student.name.charAt(0)}
            </div>
            <Badge className="bg-purple-200 text-purple-800 text-xs mt-1">
              {student.number}
            </Badge>
          </div>
        )}
      </div>

      {/* 메뉴 항목들 */}
      <div className="flex-1 overflow-y-auto p-2">
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <div key={item.id}>
              <Button
                variant={activePanel === item.id || item.subItems?.some(sub => activePanel === sub.id) ? "default" : "ghost"}
                className={`w-full justify-start h-auto p-2 md:p-3 ${
                  isCollapsed ? 'px-1 md:px-2' : 'px-2 md:px-3'
                } ${
                  activePanel === item.id || item.subItems?.some(sub => activePanel === sub.id)
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600'
                    : 'text-purple-700 hover:bg-purple-50'
                }`}
                onClick={() => {
                  if (item.subItems) {
                    onPanelChange(item.subItems[0].id);
                  } else {
                    onPanelChange(item.id);
                  }
                }}
              >
                <item.icon className={`${isCollapsed ? 'w-4 h-4 md:w-5 md:h-5' : 'w-4 h-4 md:w-5 md:h-5 mr-2 md:mr-3'} flex-shrink-0`} />
                {!isCollapsed && (
                  <div className="flex-1 text-left">
                    <div className="font-medium text-sm md:text-base">{item.label}</div>
                    <div className="text-xs opacity-80 mt-1 hidden md:block">{item.description}</div>
                  </div>
                )}
                {!isCollapsed && item.subItems && (
                  <ChevronRight className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0" />
                )}
              </Button>

              {/* 서브 메뉴 */}
              {!isCollapsed && item.subItems && (
                <div className="ml-4 mt-1 space-y-1">
                  {item.subItems.map((subItem) => (
                    <Button
                      key={subItem.id}
                      variant={activePanel === subItem.id ? "secondary" : "ghost"}
                      className={`w-full justify-start h-8 text-sm ${
                        activePanel === subItem.id
                          ? 'bg-purple-100 text-purple-800'
                          : 'text-purple-600 hover:bg-purple-50'
                      }`}
                      onClick={() => onPanelChange(subItem.id)}
                    >
                      <subItem.icon className="w-4 h-4 mr-2" />
                      {subItem.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      {/* 하단 - 로그아웃 */}
      <div className="p-4 border-t border-purple-100">
        <Button
          variant="outline"
          onClick={onLogout}
          className={`w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 ${
            isCollapsed ? 'px-2' : 'px-3'
          }`}
        >
          <LogOut className={`w-4 h-4 ${isCollapsed ? '' : 'mr-2'}`} />
          {!isCollapsed && '로그아웃'}
        </Button>
      </div>

      {/* 사이드바 토글 버튼 */}
      <Button
        variant="outline"
        size="sm"
        className="absolute -right-3 top-4 w-6 h-6 rounded-full bg-white border-purple-200 text-purple-600 hover:bg-purple-50 p-0"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <ChevronRight className={`w-3 h-3 transition-transform ${isCollapsed ? '' : 'rotate-180'}`} />
      </Button>
    </div>
  );
}