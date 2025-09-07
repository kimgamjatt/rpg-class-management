// 🚀 메모리 최적화를 위한 Lazy Loading 컴포넌트들
import { lazy, Suspense, ComponentType } from 'react';
import { LoadingIndicator } from './LoadingIndicator';

// 🔧 고차 컴포넌트로 Suspense 래핑
function withSuspense<T extends {}>(Component: ComponentType<T>) {
  return function SuspenseWrapper(props: T) {
    return (
      <Suspense fallback={
        <div className="flex items-center justify-center p-8">
          <LoadingIndicator />
        </div>
      }>
        <Component {...props} />
      </Suspense>
    );
  };
}

// 🎯 교사 모드 컴포넌트들 (큰 용량)
export const LazyTeacherMode = lazy(() => import('./modes/TeacherMode'));
export const LazyTeacherAvatarComposer = lazy(() => import('./TeacherAvatarComposer'));
export const LazyTeacherAvatarComposerDraggable = lazy(() => import('./TeacherAvatarComposerDraggable'));

// 🎓 학생 모드 컴포넌트들
export const LazyStudentApp = lazy(() => import('./StudentApp'));
export const LazyStudentAvatarComposer = lazy(() => import('./StudentAvatarComposer'));
export const LazyStudentAvatarComposerDraggable = lazy(() => import('./StudentAvatarComposerDraggable'));

// 📊 분석 및 리포트 컴포넌트들
export const LazyGrowthReportPanel = lazy(() => import('./GrowthReportPanel'));
export const LazyStudentPortfolioPanel = lazy(() => import('./StudentPortfolioPanel'));
export const LazyStudentPortfolioGenerator = lazy(() => import('./StudentPortfolioGenerator'));

// 🏪 상점 시스템
export const LazyShopSystem = lazy(() => import('./ShopSystem'));
export const LazyAvatarShop = lazy(() => import('./AvatarShop'));
export const LazyClassCouponShop = lazy(() => import('./ClassCouponShop'));

// 🎨 아바타 관련
export const LazyCharacterItemManager = lazy(() => import('./CharacterItemManager'));
export const LazySpecialEventItemManager = lazy(() => import('./SpecialEventItemManager'));

// 📝 미션 관리
export const LazyMissionPanel = lazy(() => import('./MissionPanel'));
export const LazyChallengeMissionPanel = lazy(() => import('./ChallengeMissionPanel'));
export const LazySubmissionMissionPanel = lazy(() => import('./SubmissionMissionPanel'));

// 📈 성취 및 통계
export const LazyStudentAchievementPanel = lazy(() => import('./StudentAchievementPanel'));
export const LazyPersonalDashboardPanel = lazy(() => import('./PersonalDashboardPanel'));

// 🔧 관리 도구들
export const LazyDataBackupPanel = lazy(() => import('./DataBackupPanel'));
export const LazyDevTools = lazy(() => import('./DevTools'));
export const LazyPerformanceMonitor = lazy(() => import('./PerformanceMonitor'));

// 📱 QR 및 접근성
export const LazyQRCodeGenerator = lazy(() => import('./QRCodeGenerator'));
export const LazyQRCodeTestPanel = lazy(() => import('./QRCodeTestPanel'));

// 🎯 Suspense로 래핑된 컴포넌트들 export
export const TeacherMode = withSuspense(LazyTeacherMode);
export const TeacherAvatarComposer = withSuspense(LazyTeacherAvatarComposer);
export const TeacherAvatarComposerDraggable = withSuspense(LazyTeacherAvatarComposerDraggable);

export const StudentApp = withSuspense(LazyStudentApp);
export const StudentAvatarComposer = withSuspense(LazyStudentAvatarComposer);
export const StudentAvatarComposerDraggable = withSuspense(LazyStudentAvatarComposerDraggable);

export const GrowthReportPanel = withSuspense(LazyGrowthReportPanel);
export const StudentPortfolioPanel = withSuspense(LazyStudentPortfolioPanel);
export const StudentPortfolioGenerator = withSuspense(LazyStudentPortfolioGenerator);

export const ShopSystem = withSuspense(LazyShopSystem);
export const AvatarShop = withSuspense(LazyAvatarShop);
export const ClassCouponShop = withSuspense(LazyClassCouponShop);

export const CharacterItemManager = withSuspense(LazyCharacterItemManager);
export const SpecialEventItemManager = withSuspense(LazySpecialEventItemManager);

export const MissionPanel = withSuspense(LazyMissionPanel);
export const ChallengeMissionPanel = withSuspense(LazyChallengeMissionPanel);
export const SubmissionMissionPanel = withSuspense(LazySubmissionMissionPanel);

export const StudentAchievementPanel = withSuspense(LazyStudentAchievementPanel);
export const PersonalDashboardPanel = withSuspense(LazyPersonalDashboardPanel);

export const DataBackupPanel = withSuspense(LazyDataBackupPanel);
export const DevTools = withSuspense(LazyDevTools);
export const PerformanceMonitor = withSuspense(LazyPerformanceMonitor);

export const QRCodeGenerator = withSuspense(LazyQRCodeGenerator);
export const QRCodeTestPanel = withSuspense(LazyQRCodeTestPanel);

// 🔄 프리로딩 함수들 (중요한 컴포넌트들을 미리 로드)
export const preloadCriticalComponents = () => {
  // 교사 모드에서 자주 사용되는 컴포넌트들
  LazyMissionPanel();
  LazyStudentAchievementPanel();
  
  // 학생 모드에서 자주 사용되는 컴포넌트들
  LazyStudentApp();
};

export const preloadTeacherComponents = () => {
  LazyTeacherMode();
  LazyMissionPanel();
  LazyGrowthReportPanel();
  LazyShopSystem();
};

export const preloadStudentComponents = () => {
  LazyStudentApp();
  LazyStudentAvatarComposer();
  LazyPersonalDashboardPanel();
};

// 📊 메모리 사용량 모니터링
export const getComponentLoadStatus = () => {
  const loadedComponents = [
    'TeacherMode',
    'StudentApp', 
    'MissionPanel',
    'ShopSystem',
    'AvatarComposer'
  ];
  
  return {
    totalComponents: loadedComponents.length,
    loadedCount: loadedComponents.length, // 실제로는 동적으로 계산해야 함
    memoryEstimate: `${loadedComponents.length * 2}MB`
  };
};