import { useState, useEffect, useMemo, useCallback } from "react";
import { useClass } from "./ClassContext";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ErrorBoundary } from "./ErrorBoundary";
import { OverviewTab } from "./PersonalDashboard/OverviewTab";
import { AbilitiesTab } from "./PersonalDashboard/AbilitiesTab";
import { AchievementsTab } from "./PersonalDashboard/AchievementsTab";
import { StatisticsTab } from "./PersonalDashboard/StatisticsTab";
import { StudentHeader } from "./PersonalDashboard/StudentHeader";
import { 
  User, 
  ChevronLeft,
  ChevronRight,
  ArrowLeft
} from "lucide-react";

// 에러 바운더리로 감싸진 PersonalDashboardPanel
function PersonalDashboardPanelContent() {
  const { students, selectedStudentForDashboard, setSelectedStudentForDashboard, setCurrentTab, updateStudent } = useClass();
  const [selectedStudentIndex, setSelectedStudentIndex] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedTitle1, setSelectedTitle1] = useState<string>("");
  const [selectedTitle2, setSelectedTitle2] = useState<string>("");
  const [activeTab, setActiveTab] = useState("overview");

  // 선택된 학생이 있으면 해당 학생의 인덱스를 찾기
  useEffect(() => {
    if (selectedStudentForDashboard) {
      const index = students.findIndex(s => s.id === selectedStudentForDashboard);
      if (index !== -1) {
        setSelectedStudentIndex(index);
      }
    }
  }, [selectedStudentForDashboard, students]);

  // 실시간 데이터 업데이트를 위한 useEffect (5초로 줄여서 성능 개선)
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // 학생 데이터가 변경될 때마다 대시보드 갱신
  useEffect(() => {
    setRefreshKey(prev => prev + 1);
  }, [students]);

  // 선택된 학생이 변경될 때 칭호 상태 업데이트 및 탭 리셋
  useEffect(() => {
    const selectedStudent = students[selectedStudentIndex];
    if (selectedStudent) {
      const equippedTitles = selectedStudent.personalData.titles.filter(t => t.isEquipped);
      setSelectedTitle1(equippedTitles[0]?.titleId || "");
      setSelectedTitle2(equippedTitles[1]?.titleId || "");
      setActiveTab("overview"); // 학생이 변경될 때마다 개요 탭으로 리셋
    }
  }, [selectedStudentIndex, students]);

  // 안전한 날짜 포맷팅 함수 (메모이제이션)
  const formatDate = useCallback((dateValue: any): string => {
    try {
      if (!dateValue) return new Date().toLocaleDateString('ko-KR');
      if (dateValue instanceof Date) return dateValue.toLocaleDateString('ko-KR');
      if (typeof dateValue === 'string' || typeof dateValue === 'number') {
        const date = new Date(dateValue);
        return isNaN(date.getTime()) ? new Date().toLocaleDateString('ko-KR') : date.toLocaleDateString('ko-KR');
      }
      return new Date().toLocaleDateString('ko-KR');
    } catch (error) {
      return new Date().toLocaleDateString('ko-KR');
    }
  }, []);

  // 학급으로 돌아가기 함수 (메모이제이션)
  const goBackToStudents = useCallback(() => {
    setSelectedStudentForDashboard(null);
    setCurrentTab("students");
  }, [setSelectedStudentForDashboard, setCurrentTab]);

  // 다중 칭호 장착 처리 함수 (메모이제이션)
  const equipMultipleTitle = useCallback((studentId: string, titleId: string, slot: 1 | 2) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;
    
    const updatedTitles = student.personalData.titles.map(titleData => ({
      ...titleData,
      isEquipped: titleData.titleId === titleId || 
                 (slot === 1 ? titleData.titleId === selectedTitle2 : titleData.titleId === selectedTitle1)
    }));
    
    updateStudent(studentId, {
      personalData: {
        ...student.personalData,
        titles: updatedTitles
      }
    });
  }, [students, selectedTitle1, selectedTitle2, updateStudent]);

  // 칭호 선택 처리 (메모이제이션)
  const handleTitleSelect = useCallback((titleId: string, slotNumber: 1 | 2) => {
    const actualTitleId = titleId === "none" ? "" : titleId;
    
    if (slotNumber === 1) {
      setSelectedTitle1(actualTitleId);
    } else {
      setSelectedTitle2(actualTitleId);
    }
    
    if (actualTitleId && selectedStudent) {
      equipMultipleTitle(selectedStudent.id, actualTitleId, slotNumber);
    }
  }, [equipMultipleTitle]);

  const nextStudent = useCallback(() => {
    const newIndex = (selectedStudentIndex + 1) % students.length;
    setSelectedStudentIndex(newIndex);
    setSelectedStudentForDashboard(students[newIndex].id);
  }, [selectedStudentIndex, students.length, students, setSelectedStudentForDashboard]);

  const prevStudent = useCallback(() => {
    const newIndex = (selectedStudentIndex - 1 + students.length) % students.length;
    setSelectedStudentIndex(newIndex);
    setSelectedStudentForDashboard(students[newIndex].id);
  }, [selectedStudentIndex, students.length, students, setSelectedStudentForDashboard]);

  // 현재 선택된 학생
  const selectedStudent = useMemo(() => {
    return students[selectedStudentIndex];
  }, [students, selectedStudentIndex]);

  // 실시간 개인 통계 계산 (메모이제이션)
  const stats = useMemo(() => {
    if (!selectedStudent) return null;
    
    const totalExp = selectedStudent.personalData.personalStats.totalExpEarned;
    const totalMeso = selectedStudent.personalData.personalStats.totalMesoEarned;
    const totalDiamond = selectedStudent.personalData.personalStats.totalDiamondEarned;
    const completedMissions = selectedStudent.personalData.personalStats.totalMissionsCompleted;
    const praiseCards = selectedStudent.personalData.praiseCards.length;
    
    return {
      totalExp,
      totalMeso,
      totalDiamond,
      completedMissions,
      praiseCards,
      currentExp: selectedStudent.experience,
      currentMeso: selectedStudent.meso,
      currentDiamond: selectedStudent.diamond,
      level: selectedStudent.level
    };
  }, [selectedStudent]);

  if (students.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">학생이 없습니다.</p>
          <Button 
            variant="outline" 
            onClick={goBackToStudents}
            className="mt-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            학급으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  // 선택된 학생이 없거나 해당 학생이 존재하지 않는 경우
  if (!selectedStudentForDashboard || !students.find(s => s.id === selectedStudentForDashboard)) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <User className="w-16 h-16 text-purple-400 mx-auto mb-4" />
          <h2 className="text-purple-800 font-semibold text-xl mb-2">개인 대시보드</h2>
          <p className="text-purple-600 mb-4">먼저 학생을 선택해주세요.</p>
          <Button 
            onClick={goBackToStudents}
            className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            학생 선택하러 가기
          </Button>
        </div>
      </div>
    );
  }

  // 안전한 통계가 있는지 확인
  if (!stats || !selectedStudent) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div key={refreshKey} className="space-y-6">
      {/* 헤더 - 학생 선택 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={goBackToStudents}
              className="rounded-xl flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              학급으로 돌아가기
            </Button>
            <User className="w-6 h-6 text-purple-600" />
            <h1 className="text-purple-800 font-semibold text-xl">
              👤 {selectedStudent.name}의 개인 대시보드
            </h1>
            <User className="w-6 h-6 text-purple-600" />
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={prevStudent}
              className="rounded-xl"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-purple-700 font-medium px-4">
              {selectedStudentIndex + 1} / {students.length}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={nextStudent}
              className="rounded-xl"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* 학생 헤더 컴포넌트 */}
        <StudentHeader
          student={selectedStudent}
          stats={stats}
          selectedTitle1={selectedTitle1}
          selectedTitle2={selectedTitle2}
          onTitleSelect={handleTitleSelect}
          formatDate={formatDate}
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-purple-100">
          <TabsTrigger value="overview" className="data-[state=active]:bg-purple-200">개요</TabsTrigger>
          <TabsTrigger value="abilities" className="data-[state=active]:bg-purple-200">능력치</TabsTrigger>
          <TabsTrigger value="achievements" className="data-[state=active]:bg-purple-200">성취</TabsTrigger>
          <TabsTrigger value="statistics" className="data-[state=active]:bg-purple-200">통계</TabsTrigger>
        </TabsList>

        {/* 개요 탭 */}
        <TabsContent value="overview">
          <OverviewTab
            stats={stats}
            missionHistory={selectedStudent.personalData.missionHistory}
            inventoryLength={selectedStudent.personalData.inventory.length}
            formatDate={formatDate}
          />
        </TabsContent>

        {/* 능력치 탭 */}
        <TabsContent value="abilities">
          <AbilitiesTab abilities={selectedStudent.abilities} />
        </TabsContent>

        {/* 성취 탭 */}
        <TabsContent value="achievements">
          <AchievementsTab
            missions={selectedStudent.missions}
            praiseCards={selectedStudent.personalData.praiseCards}
            titles={selectedStudent.personalData.titles}
            studentLevel={selectedStudent.level}
          />
        </TabsContent>

        {/* 통계 탭 */}
        <TabsContent value="statistics">
          <StatisticsTab
            student={selectedStudent}
            formatDate={formatDate}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// 에러 바운더리로 감싸진 메인 컴포넌트
export function PersonalDashboardPanel() {
  return (
    <ErrorBoundary>
      <PersonalDashboardPanelContent />
    </ErrorBoundary>
  );
}