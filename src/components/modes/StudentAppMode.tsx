import React from "react";
import { StudentApp } from "../StudentApp";
import { ProductionOptimizer } from "../ProductionOptimizer";
import { SEOOptimizer } from "../SEOOptimizer";
import { StudentRouteDebugger } from "../StudentRouteDebugger";

interface StudentAppModeProps {
  student: any;
  onLogout: () => void;
  onSwitchToTeacher: () => void;
  onSwitchToAvatarComposer: () => void;
}

function StudentAppMode({ 
  student, 
  onLogout, 
  onSwitchToTeacher, 
  onSwitchToAvatarComposer 
}: StudentAppModeProps) {
  return (
    <>
      {/* 프로덕션 최적화 */}
      <ProductionOptimizer 
        enableMemoryOptimization={true}
        enablePerformanceMonitoring={import.meta.env?.DEV || false}
        enableErrorReporting={true}
      />
      
      {/* SEO 최적화 - 학생별 */}
      <SEOOptimizer 
        title={`${student?.name || '학생'} - RPG 학급관리`}
        description={`${student?.name || '학생'}님의 개별 학습 현황과 RPG 캐릭터 성장을 확인하세요! 레벨 ${student?.level || 1}, 경험치 ${student?.experience || 0}`}
        keywords={['학생페이지', 'RPG캐릭터', '개별학습', '성장기록', student?.name || '']}
        student={student}
      />
      
      <StudentApp 
        student={student}
        onLogout={onLogout}
        onSwitchToTeacher={onSwitchToTeacher}
        onSwitchToAvatarComposer={onSwitchToAvatarComposer}
      />
      
      {/* 개발 모드 전용 디버거 */}
      {import.meta.env?.DEV && (
        <StudentRouteDebugger 
          currentMode="student-app"
          authenticatedStudent={student}
        />
      )}
    </>
  );
}

export default React.memo(StudentAppMode);