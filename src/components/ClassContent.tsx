import { useState, useEffect } from "react";
import { useClass } from "./ClassContext";
import { StudentCard } from "./StudentCard";
import { VirtualizedStudentGrid } from "./VirtualizedStudentGrid";
import { VirtualizationInfo } from "./VirtualizationInfo";
import { ClassMissionPanel } from "./ClassMissionPanel";
import { MissionPanel } from "./MissionPanel";
import { SubmissionMissionPanel } from "./SubmissionMissionPanel";
import { SubmissionStatusPanel } from "./SubmissionStatusPanel";
import { ChallengeMissionPanel } from "./ChallengeMissionPanel";
import { PraiseCardPanel } from "./PraiseCardPanel";
import { TitlePanel } from "./TitlePanel";
import { GrowthReportPanel } from "./GrowthReportPanel";
import { NotificationPanel } from "./NotificationPanel";

import { SchedulePanel } from "./SchedulePanel";
import { PersonalDashboardPanel } from "./PersonalDashboardPanel";
import { CustomRewardPanel } from "./CustomRewardPanel";
import { PortfolioPanel } from "./PortfolioPanel";
import { DataBackupPanel } from "./DataBackupPanel";
import { DataPersistenceManager } from "./DataPersistenceManager";
import { usePageMetadata, generateTeacherMetadata } from "../utils/usePageMetadata";
import { useClassMetadata } from "../utils/useAdvancedMetadata";

import { ClassCouponShop } from "./ClassCouponShop";
import { AvatarShop } from "./AvatarShop";
import { SpecialEventItemManager } from "./SpecialEventItemManager";
import { ClassBoardPanel } from "./ClassBoardPanel";
import { AssignmentTrackingPanel } from "./AssignmentTrackingPanel";
import { StudentPortfolioGenerator } from "./StudentPortfolioGenerator";
import { StudentLoginManagementPanel } from "./StudentLoginManagementPanel";
import { StudentPageTester } from "./StudentPageTester";
import { StudentDataResetDialog } from "./StudentDataResetDialog";

import { AddStudentDialog } from "./AddStudentDialog";
import { Switch } from "./ui/switch";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Users, Star, Bell, Plus, Trash2, Heart, Sparkles, Gift, Calendar, X } from "lucide-react";

export function ClassContent() {
  const { students, removeStudent, currentTab, setCurrentTab, submissionMissionGroup, setSubmissionMissionGroup, selectedStudentForDashboard, setSelectedStudentForDashboard } = useClass();

  // 교사용 페이지 메타데이터 설정
  usePageMetadata(generateTeacherMetadata());

  // 학급 전체 통계 메타데이터 설정
  useClassMetadata(students);

  // 아바타 상점 탭으로 전환하는 이벤트 리스너
  useEffect(() => {
    const handleSwitchToAvatarShopTab = () => {
      setCurrentTab('avatar-shop');
    };

    window.addEventListener('switchToAvatarShopTab', handleSwitchToAvatarShopTab);

    return () => {
      window.removeEventListener('switchToAvatarShopTab', handleSwitchToAvatarShopTab);
    };
  }, [setCurrentTab]);

  const handleStudentClick = (studentId: string) => {
    // 학생 클릭 시 개인 대시보드로 이동
    setSelectedStudentForDashboard(studentId);
    setCurrentTab("dashboard");
  };

  const handleDeleteStudent = (studentId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트 방지
    if (confirm('정말로 이 학생을 삭제하시겠습니까?')) {
      removeStudent(studentId);
    }
  };



  const averageLevel = students.length > 0 
    ? (students.reduce((sum, s) => sum + s.level, 0) / students.length).toFixed(1)
    : "0.0";

  const totalMissions = students.reduce((sum, s) => sum + s.missions.length, 0);
  const completedMissions = students.reduce((sum, s) => sum + s.missions.filter(m => m.isCompleted).length, 0);

  return (
    <div className="flex-1 p-6">
      <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">

        {/* 학생 관리 탭 */}
        <TabsContent value="students" className="space-y-6">
          {/* 상단 알림 */}
          <div className="p-6 bg-pink-50 rounded-2xl shadow-sm">
            <div className="flex items-center justify-center gap-3 mb-2">
              <Sparkles className="w-6 h-6 text-yellow-600" />
              <p className="text-yellow-800 text-center font-semibold text-lg">
                🌟 새로운 RPG 학급운영 시스템에 오신 것을 환영합니다! 🌟
              </p>
              <Sparkles className="w-6 h-6 text-yellow-600" />
            </div>
            <p className="text-yellow-700 text-center font-medium">
              학생을 추가하고 미션을 할당하여 재미있는 학급을 운영해보세요 ✨
            </p>
          </div>




          {/* 학급 통계 */}
          <div className="grid grid-cols-4 gap-2">
            <Card className="bg-white shadow-sm p-2">
              <div className="text-center">
                <div className="text-sm mb-1">👥</div>
                <div className="text-xs text-yellow-700 font-semibold mb-1">총 학생 수</div>
                <div className="text-sm font-bold text-yellow-800">{students.length}명</div>
              </div>
            </Card>
            <Card className="bg-white shadow-sm p-2">
              <div className="text-center">
                <div className="text-sm mb-1">⭐</div>
                <div className="text-xs text-yellow-700 font-semibold mb-1">평균 레벨</div>
                <div className="text-sm font-bold text-yellow-800">Lv.{averageLevel}</div>
              </div>
            </Card>
            <Card className="bg-white shadow-sm p-2">
              <div className="text-center">
                <div className="text-sm mb-1">🎯</div>
                <div className="text-xs text-yellow-700 font-semibold mb-1">진행 중인 미션</div>
                <div className="text-sm font-bold text-yellow-800">{totalMissions - completedMissions}개</div>
              </div>
            </Card>
            <Card className="bg-white shadow-sm p-2">
              <div className="text-center">
                <div className="text-sm mb-1">🏆</div>
                <div className="text-xs text-yellow-700 font-semibold mb-1">완료된 미션</div>
                <div className="text-sm font-bold text-yellow-800">{completedMissions}개</div>
              </div>
            </Card>
          </div>

          {/* 학생 추가 버튼과 데이터 초기화 버튼 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {students.length > 0 && (
                <StudentDataResetDialog />
              )}
            </div>
            <AddStudentDialog>
              <Button 
                variant="default" 
                size="sm"
                className="rounded-2xl font-semibold bg-pink-300 hover:bg-pink-400 text-white shadow-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                새 친구 추가 ✨
              </Button>
            </AddStudentDialog>
          </div>

          {/* 학생 카드 그리드 - 가상화 적용 */}
          {students.length === 0 ? (
            <Card className="bg-white shadow-sm">
              <CardHeader className="text-center pb-4">
                <div className="text-6xl mb-4">🌟</div>
                <CardTitle className="text-2xl font-bold text-yellow-800">아직 친구들이 없어요</CardTitle>
                <CardDescription className="text-yellow-700 font-medium text-lg mt-2">
                  새로운 친구를 추가하여 재미있는 RPG 학급운영을 시작해보세요! ✨
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <AddStudentDialog>
                  <Button className="w-full py-4 text-lg font-semibold rounded-2xl bg-pink-300 hover:bg-pink-400 text-white shadow-sm">
                    <Plus className="w-5 h-5 mr-3" />
                    첫 번째 친구 추가하기 🎉
                  </Button>
                </AddStudentDialog>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* 가상화 정보 패널 (학생이 많을 때만 표시) */}
              {students.length >= 10 && (
                <VirtualizationInfo
                  totalItems={students.length}
                  visibleItems={Math.min(25, students.length)} // 5x5 그리드 기준 (한 줄에 5명씩)
                  memoryReduction={Math.round((1 - Math.min(25, students.length) / students.length) * 100)}
                  className="mb-4"
                />
              )}
              
              <VirtualizedStudentGrid
                students={students}
                onStudentClick={handleStudentClick}
                onStudentDelete={(studentId) => {
                  if (confirm('정말로 이 학생을 삭제하시겠습니까?')) {
                    removeStudent(studentId);
                  }
                }}
                showPerformanceStats={true}
                className="min-h-[600px]"
              />
            </>
          )}
        </TabsContent>

        {/* 학급 미션 탭 */}
        <TabsContent value="classmissions">
          <ClassMissionPanel />
        </TabsContent>

        {/* 알림 탭 */}
        <TabsContent value="notifications">
          <NotificationPanel />
        </TabsContent>



        {/* 학습 미션 탭 */}
        <TabsContent value="missions">
          <MissionPanel />
        </TabsContent>

        {/* 일정관리 탭 */}
        <TabsContent value="schedule">
          <SchedulePanel />
        </TabsContent>

        {/* 성장 리포트 탭 */}
        <TabsContent value="growth">
          <GrowthReportPanel />
        </TabsContent>

        {/* 제출 미션 탭 */}
        <TabsContent value="submission">
          {submissionMissionGroup ? (
            <SubmissionStatusPanel 
              missionGroup={submissionMissionGroup}
              onBack={() => setSubmissionMissionGroup(null)}
            />
          ) : (
            <SubmissionMissionPanel />
          )}
        </TabsContent>

        {/* 챌린지 탭 */}
        <TabsContent value="challenge">
          <ChallengeMissionPanel />
        </TabsContent>

        {/* 칭찬카드 탭 */}
        <TabsContent value="praise">
          <PraiseCardPanel />
        </TabsContent>

        {/* 칭호 탭 */}
        <TabsContent value="title">
          <TitlePanel />
        </TabsContent>

        {/* 학급 게시판 탭 */}
        <TabsContent value="board">
          <ClassBoardPanel />
        </TabsContent>

        {/* 포트폴리오 탭 */}
        <TabsContent value="portfolio">
          <PortfolioPanel />
        </TabsContent>

        {/* 개인 대시보드 탭 */}
        <TabsContent value="dashboard">
          <PersonalDashboardPanel />
        </TabsContent>

        {/* 맞춤형 관리 탭 */}
        <TabsContent value="reward">
          <CustomRewardPanel />
        </TabsContent>

        {/* 데이터 백업 탭 */}
        <TabsContent value="backup">
          <div className="space-y-6">
            <DataBackupPanel />
            <DataPersistenceManager />
          </div>
        </TabsContent>

        {/* 학생 로그인 관리 탭 - 제거됨 (QR 코드 직접 접근으로 변경) */}



        {/* 학급 쿠폰 상점 탭 */}
        <TabsContent value="coupon-shop">
          <ClassCouponShop />
        </TabsContent>

        {/* 아바타 상점 탭 */}
        <TabsContent value="avatar-shop">
          <AvatarShop />
        </TabsContent>

        {/* 특별 이벤트 탭 */}
        <TabsContent value="special-events">
          <SpecialEventItemManager />
        </TabsContent>

        {/* 과제 제출 추적 탭 */}
        <TabsContent value="assignment-tracking">
          <AssignmentTrackingPanel />
        </TabsContent>

        {/* 포트폴리오 생성기 탭 */}
        <TabsContent value="portfolio-generator">
          <StudentPortfolioGenerator />
        </TabsContent>

        {/* 학생 페이지 테스터 탭 */}
        <TabsContent value="student-page-tester">
          <StudentPageTester />
        </TabsContent>

      </Tabs>
    </div>
  );
}