import { 
  Heart, 
  Users, 
  Star, 
  BookOpen, 
  MessageCircle, 
  Sparkles, 
  Gift,
  Smile,
  PieChart,
  TrendingUp,
  Crown,
  UserPlus,
  Target,
  ChevronDown,
  ChevronRight,
  LogIn,
  Upload,
  Award,
  Medal,
  ShoppingCart,
  Store,
  Compass,
  User,
  FileText,
  Zap,
  Database,
  Palette,
  CheckCircle,
  QrCode,
  Smartphone,
  Globe
} from "lucide-react";
import { useState, useEffect } from "react";
import { useClass } from "./ClassContext";
import { ClassEditDialog } from "./ClassEditDialog";
import { StudentQRManager } from "./StudentQRManager";
import { StudentSiteGenerator } from "./StudentSiteGenerator";

interface ClassSidebarProps {
  onSwitchToTeacherAvatarComposer?: () => void;
}

export function ClassSidebar({ onSwitchToTeacherAvatarComposer }: ClassSidebarProps = {}) {
  const { currentTab, setCurrentTab, classInfo, students, error } = useClass();
  const [expandedSections, setExpandedSections] = useState<string[]>(["학급 현황"]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showQRManager, setShowQRManager] = useState(false);
  const [showSiteGenerator, setShowSiteGenerator] = useState(false);

  // 학급 정보 변경 감지 및 애니메이션
  useEffect(() => {
    setIsUpdating(true);
    const timer = setTimeout(() => setIsUpdating(false), 500);
    return () => clearTimeout(timer);
  }, [classInfo]);

  // 실제 학생 수와 설정된 학생 수 비교
  const actualStudentCount = students.length;
  const isStudentCountMismatch = actualStudentCount !== classInfo.studentCount;

  const toggleSection = (sectionTitle: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionTitle) 
        ? prev.filter(s => s !== sectionTitle)
        : [...prev, sectionTitle]
    );
  };

  const handleTabChange = (tabValue: string) => {
    try {
      console.log('🔄 탭 변경 요청:', { 이전탭: currentTab, 새탭: tabValue });
      setCurrentTab(tabValue);
      console.log('✅ 탭 변경 완료:', { 현재탭: tabValue });
    } catch (error) {
      console.error('❌ 탭 변경 중 오류:', error);
    }
  };

  // 개발 모드에서만 QR 코드 테스트 메뉴 추가
  const developmentItems = process.env.NODE_ENV === 'development' ? [
    { icon: LogIn, label: "🧪 QR 코드 테스트", active: currentTab === "qr-test", tabValue: "qr-test" }
  ] : [];

  const menuItems = [
    {
      title: "💖 학급 정보",
      items: [
        { 
          icon: Heart, 
          label: "학급 현황", 
          active: false,
          isExpandable: true,
          subItems: [
            { icon: Users, label: "학생 관리", active: currentTab === "students", tabValue: "students" },

          ]
        },
        { icon: MessageCircle, label: "학급 게시판", active: currentTab === "board", tabValue: "board" },
        { icon: BookOpen, label: "일정관리", active: currentTab === "schedule", tabValue: "schedule" },
        { icon: TrendingUp, label: "성장 리포트", active: currentTab === "growth", tabValue: "growth" }
      ]
    },
    {
      title: "🎮 성장 퀘스트",
      items: [
        { icon: Target, label: "학급 미션", active: currentTab === "classmissions", tabValue: "classmissions" },
        { icon: BookOpen, label: "학습 미션", active: currentTab === "missions", tabValue: "missions" },
        { icon: Upload, label: "제출 미션", active: currentTab === "submission", tabValue: "submission" },
        { icon: Zap, label: "챌린지", active: currentTab === "challenge", tabValue: "challenge" },
        { icon: Award, label: "칭찬카드", active: currentTab === "praise", tabValue: "praise" },
        { icon: Medal, label: "칭호", active: currentTab === "title", tabValue: "title" },
        { icon: FileText, label: "포트폴리오", active: currentTab === "portfolio", tabValue: "portfolio" },
        { icon: FileText, label: "📄 포트폴리오 생성기", active: currentTab === "portfolio-generator", tabValue: "portfolio-generator" }
      ]
    },
    {
      title: "🏪 상점 & 캐릭터",
      items: [
        { icon: ShoppingCart, label: "학급 쿠폰 상점", active: currentTab === "coupon-shop", tabValue: "coupon-shop" },
        { icon: Store, label: "아바타 상점", active: currentTab === "avatar-shop", tabValue: "avatar-shop" },
        { icon: Palette, label: "아바타 조합 사이트", active: false, customAction: "avatar-composer" },
        { icon: Sparkles, label: "특별 이벤트", active: currentTab === "special-events", tabValue: "special-events" },
        { icon: Compass, label: "탐험", active: false }
      ]
    },
    {
      title: "🛠️ 학급 관리",
      items: [
        { icon: CheckCircle, label: "과제 제출 추적", active: currentTab === "assignment-tracking", tabValue: "assignment-tracking" },
        { icon: User, label: "개인 대시보드", active: currentTab === "dashboard", tabValue: "dashboard" },
        { icon: Gift, label: "맞춤형 관리", active: currentTab === "reward", tabValue: "reward" },
        { icon: Database, label: "데이터 백업", active: currentTab === "backup", tabValue: "backup" },
        // 학생 로그인 관리 메뉴 제거됨 (QR 코드 직접 접근으로 변경)
        { icon: QrCode, label: "QR & 개별페이지 관리", active: false, customAction: "qr-manager" },
        { icon: Globe, label: "🌟 학생 사이트 생성기", active: false, customAction: "site-generator" },
        { icon: Smartphone, label: "🧪 학생 페이지 테스터", active: currentTab === "student-page-tester", tabValue: "student-page-tester" }
      ]
    }
  ];

  return (
    <div className="w-64 min-h-screen bg-white text-sidebar-foreground p-4 border-r border-sidebar-border">
      {/* 학급 정보 헤더 */}
      <ClassEditDialog>
        <div className={`mb-6 p-4 bg-pink-50 rounded-2xl cute-hover border border-pink-100 cursor-pointer transition-all duration-500 hover:bg-pink-100/50 ${
          isUpdating 
            ? 'ring-2 ring-pink-200/50 shadow-lg transform scale-[1.02]' 
            : ''
        } ${
          error.hasError && error.type === 'validation' 
            ? 'ring-2 ring-destructive/50 border-destructive/20' 
            : ''
        }`}>
          <div className="flex items-center gap-2 mb-2">
            <Crown className="w-5 h-5 text-sidebar-primary" />
            <h2 className="font-semibold text-sidebar-accent-foreground">우리 학급</h2>
            {isUpdating && (
              <div className="w-2 h-2 bg-sidebar-primary rounded-full animate-pulse" />
            )}
          </div>
          <div className="text-sm text-sidebar-accent-foreground space-y-1">
            <p className="flex items-center gap-2">
              <Heart className="w-3 h-3 text-red-300" />
              <span className={isUpdating ? 'text-sidebar-primary font-medium' : ''}>
                {classInfo.schoolName}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Star className="w-3 h-3 text-yellow-300" />
              <span className={isUpdating ? 'text-sidebar-primary font-medium' : ''}>
                {classInfo.className}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Users className="w-3 h-3 text-blue-300" />
              <span className={isUpdating ? 'text-sidebar-primary font-medium' : ''}>
                학생수: {classInfo.studentCount}명
              </span>
              {isStudentCountMismatch && (
                <span className="text-xs text-orange-600 bg-orange-100 px-1 rounded">
                  (실제: {actualStudentCount}명)
                </span>
              )}
            </p>
          </div>
          
          {/* 에러 표시 */}
          {error.hasError && error.type === 'validation' && (
            <div className="mt-2 text-xs text-destructive bg-destructive/10 px-2 py-1 rounded">
              수정 필요
            </div>
          )}
          
          {/* 업데이트 힌트 */}
          <div className="mt-2 text-xs text-sidebar-accent-foreground/70">
            클릭하여 수정
          </div>
        </div>
      </ClassEditDialog>



      {/* 메뉴 섹션들 */}
      {menuItems.map((section, sectionIndex) => (
        <div key={sectionIndex} className="mb-6">
          <h3 className="text-sm font-semibold mb-3 text-sidebar-foreground pl-2">
            {section.title}
          </h3>
          <div className="space-y-2">
            {section.items.map((item, itemIndex) => (
              <div key={itemIndex}>
                <button
                  className={`
                    w-full flex items-center space-x-3 p-3 rounded-xl text-left transition-all duration-300 cute-hover
                    ${item.active 
                      ? "bg-sky-100 text-sky-800 shadow-lg border border-sky-200" 
                      : "hover:bg-sidebar-accent text-sidebar-foreground hover:text-sidebar-accent-foreground"
                    }
                  `}

                  onClick={() => {
                    if (item.isExpandable) {
                      toggleSection(item.label);
                    } else if (item.customAction === 'avatar-composer') {
                      // 교사용 아바타 조합 사이트로 이동
                      if (onSwitchToTeacherAvatarComposer) {
                        onSwitchToTeacherAvatarComposer();
                      } else {
                        // 폴백: 커스텀 이벤트 발생
                        const event = new CustomEvent('switchToTeacherAvatarComposer');
                        window.dispatchEvent(event);
                      }
                    } else if (item.customAction === 'qr-manager') {
                      // QR 관리자 열기
                      setShowQRManager(true);
                    } else if (item.customAction === 'site-generator') {
                      // 학생 사이트 생성기 열기
                      setShowSiteGenerator(true);
                    } else if (item.tabValue) {
                      handleTabChange(item.tabValue);
                    }
                  }}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="text-sm font-medium flex-1">{item.label}</span>
                  {item.isExpandable && (
                    expandedSections.includes(item.label) 
                      ? <ChevronDown className="w-4 h-4" />
                      : <ChevronRight className="w-4 h-4" />
                  )}
                </button>
                
                {/* 서브 메뉴 */}
                {item.isExpandable && expandedSections.includes(item.label) && item.subItems && (
                  <div className="ml-6 mt-2 space-y-1">
                    {item.subItems.map((subItem, subIndex) => (
                      <button
                        key={subIndex}
                        className={`
                          w-full flex items-center space-x-3 p-2 rounded-lg text-left transition-all duration-300 cute-hover
                          ${subItem.active 
                            ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg" 
                            : "hover:bg-sidebar-accent text-sidebar-foreground hover:text-sidebar-accent-foreground"
                          }
                        `}

                        onClick={() => {
                          if (subItem.tabValue) {
                            handleTabChange(subItem.tabValue);
                          }
                        }}
                      >
                        <subItem.icon className="w-3 h-3" />
                        <span className="text-xs font-medium">{subItem.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
      
      {/* 학생 모드 테스트 버튼 제거됨 - QR 코드로 접근하도록 변경 */}

      {/* 하단 장식 */}
      <div className="mt-8 p-4 bg-sidebar-accent rounded-2xl text-center">
        <div className="text-2xl mb-2">🌈</div>
        <p className="text-xs text-sidebar-accent-foreground">
          즐거운 학급 만들기 ✨
        </p>
      </div>

      {/* QR 관리자 다이얼로그 */}
      {showQRManager && students.length > 0 && (
        <StudentQRManager 
          student={students[0]} 
          onClose={() => setShowQRManager(false)}
        />
      )}

      {/* 학생 사이트 생성기 다이얼로그 */}
      {showSiteGenerator && (
        <StudentSiteGenerator 
          onClose={() => setShowSiteGenerator(false)}
        />
      )}
    </div>
  );
}