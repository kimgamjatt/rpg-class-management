import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { TrendingUp, Target, Users, BarChart3, Plus, Minus } from "lucide-react";

export function GrowthReportPanel() {
  const { students, addExperience, addMeso, addDiamond } = useClass();

  // 1주일 전 날짜 계산
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  // 학생들을 번호순으로 정렬
  const sortedStudents = [...students].sort((a, b) => {
    const aNumber = a.number || 999;
    const bNumber = b.number || 999;
    return aNumber - bNumber;
  });

  // 학생별 데이터 계산
  const studentsWithData = sortedStudents.map(student => {
    const totalMissions = student.missions.length;
    const completedMissions = student.missions.filter(m => m.isCompleted).length;
    
    // 1주일간 완료된 미션들
    const weeklyMissions = student.missions.filter(m => 
      m.isCompleted && m.completedDate && new Date(m.completedDate) >= oneWeekAgo
    );
    
    const weeklyExp = weeklyMissions.reduce((sum, mission) => sum + mission.expReward, 0);
    const weeklyMeso = weeklyMissions.reduce((sum, mission) => sum + (mission.mesoReward || 0), 0);
    const weeklyMissionCount = weeklyMissions.length;
    
    // 반복 미션 완료 횟수도 포함
    const repeatMissionExp = student.missions.reduce((sum, mission) => {
      if (mission.isRepeatable && mission.completionCount) {
        return sum + (mission.expReward * mission.completionCount);
      }
      return sum;
    }, 0);
    
    const repeatMissionMeso = student.missions.reduce((sum, mission) => {
      if (mission.isRepeatable && mission.completionCount) {
        return sum + ((mission.mesoReward || 0) * mission.completionCount);
      }
      return sum;
    }, 0);
    
    // 칭찬 카드는 임시로 랜덤 값 (실제로는 따로 관리될 예정)
    const praisecards = Math.floor(Math.random() * 6);
    
    return {
      ...student,
      totalMissions,
      completedMissions,
      weeklyExp: weeklyExp + repeatMissionExp,
      weeklyMeso: weeklyMeso + repeatMissionMeso,
      weeklyMissionCount,
      praisecards
    };
  });

  // 전체 통계 계산
  const totalStudents = students.length;
  const activeStudents = studentsWithData.filter(s => s.weeklyMissionCount > 0).length;
  const totalWeeklyMissions = studentsWithData.reduce((sum, s) => sum + s.weeklyMissionCount, 0);
  const avgMissionCompletion = totalStudents > 0 ? (totalWeeklyMissions / totalStudents).toFixed(1) : "0.0";

  // 경험치/다이아/메소 감산 함수
  const handleAdjustExp = (studentId: string, amount: number) => {
    addExperience(studentId, amount);
  };

  const handleAdjustDiamond = (studentId: string, amount: number) => {
    addDiamond(studentId, amount);
  };

  const handleAdjustMeso = (studentId: string, amount: number) => {
    addMeso(studentId, amount);
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <TrendingUp className="w-6 h-6 text-yellow-600" />
          <h1 className="text-yellow-800 text-center font-semibold text-xl">
            📈 성장 리포트
          </h1>
          <TrendingUp className="w-6 h-6 text-yellow-600" />
        </div>
        <p className="text-yellow-700 text-center font-medium">
          지난 일주일간 우리 학급의 성장을 확인해보세요! ✨
        </p>
      </div>

      {/* 상단 통계 카드 */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Target className="w-6 h-6 text-blue-600" />
              <div className="text-sm text-blue-600 font-medium">완료된 미션</div>
            </div>
            <div className="text-3xl font-bold text-blue-800 mb-1">{totalWeeklyMissions}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Users className="w-6 h-6 text-green-600" />
              <div className="text-sm text-green-600 font-medium">활동 학생 수</div>
            </div>
            <div className="text-3xl font-bold text-green-800 mb-1">{activeStudents} / {totalStudents}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <BarChart3 className="w-6 h-6 text-purple-600" />
              <div className="text-sm text-purple-600 font-medium">평균 미션 완료</div>
            </div>
            <div className="text-3xl font-bold text-purple-800 mb-1">{avgMissionCompletion}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="text-lg">📅</div>
              <div className="text-sm text-orange-600 font-medium">분석 기간</div>
            </div>
            <div className="text-lg font-bold text-orange-800">최근 1주일</div>
          </CardContent>
        </Card>
      </div>

      {/* 학생별 성장 현황 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800">
            <Users className="w-5 h-5" />
            👥 학생별 성장 현황
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden">
            {/* 테이블 헤더 */}
            <div className="grid gap-4 p-4 bg-gray-50 rounded-t-lg border-b border-gray-200 font-semibold text-xs text-gray-700" style={{ gridTemplateColumns: '1.2fr 0.8fr 1.0fr 0.8fr 0.6fr 0.6fr 2fr' }}>
              <div className="flex items-center justify-center">이름</div>
              <div className="flex items-center justify-center">완료 미션</div>
              <div className="flex items-center justify-center">획득 경험치</div>
              <div className="flex items-center justify-center">획득 메소</div>
              <div className="flex items-center justify-center">칭찬카드</div>
              <div className="flex items-center justify-center">현재 레벨</div>
              <div className="flex items-center justify-center">감산</div>
            </div>
            
            {/* 학생 데이터 */}
            <div className="space-y-2">
              {studentsWithData.map((student, index) => (
                <div key={student.id} className="grid gap-4 p-4 hover:bg-gray-50 border-b border-gray-100 last:border-b-0" style={{ gridTemplateColumns: '1.2fr 0.8fr 1.0fr 0.8fr 0.6fr 0.6fr 2fr' }}>
                  {/* 이름 */}
                  <div className="flex items-center justify-center gap-2">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-800 font-bold text-xs">
                      {student.number || index + 1}
                    </div>
                    <div className="font-medium text-gray-800 text-sm">{student.name}</div>
                  </div>
                  
                  {/* 완료 미션 */}
                  <div className="flex items-center justify-center">
                    <div className="text-base font-bold text-gray-800">{student.weeklyMissionCount}</div>
                  </div>
                  
                  {/* 획득 경험치 */}
                  <div className="flex items-center justify-center">
                    <div className="text-base font-bold text-green-600">+{student.weeklyExp}</div>
                  </div>
                  
                  {/* 획득 메소 */}
                  <div className="flex items-center justify-center">
                    <div className="text-base font-bold text-blue-600">+{student.weeklyMeso}</div>
                  </div>
                  
                  {/* 칭찬카드 */}
                  <div className="flex items-center justify-center">
                    <div className="text-base font-bold text-pink-600">{student.praisecards}</div>
                  </div>
                  
                  {/* 현재 레벨 */}
                  <div className="flex items-center justify-center">
                    <Badge className="bg-purple-100 text-purple-800 font-bold text-xs">
                      Lv.{student.level}
                    </Badge>
                  </div>
                  
                  {/* 감산 버튼들 */}
                  <div className="flex items-center justify-center gap-1">
                    {/* 경험치 -100 */}
                    <Button
                      size="sm"
                      onClick={() => handleAdjustExp(student.id, -100)}
                      className="px-2 py-1 h-auto text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 border-0"
                    >
                      경험치 -100
                    </Button>
                    
                    {/* 메소 -100 */}
                    <Button
                      size="sm"
                      onClick={() => handleAdjustMeso(student.id, -100)}
                      className="px-2 py-1 h-auto text-xs font-medium bg-blue-100 hover:bg-blue-200 text-blue-700 border-0"
                    >
                      메소 -100
                    </Button>
                    
                    {/* 다이아 -100 */}
                    <Button
                      size="sm"
                      onClick={() => handleAdjustDiamond(student.id, -100)}
                      className="px-2 py-1 h-auto text-xs font-medium bg-purple-100 hover:bg-purple-200 text-purple-700 border-0"
                    >
                      다이아 -100
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            {studentsWithData.length === 0 && (
              <div className="text-center py-12">
                <div className="text-4xl mb-3">📊</div>
                <p className="text-gray-700 font-medium">아직 학생이 없어요!</p>
                <p className="text-gray-600 text-sm mt-1">학생을 추가하고 미션을 할당해보세요 ✨</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 성장 인사이트 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800">
            <BarChart3 className="w-5 h-5" />
            💡 이번 주 인사이트
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 text-blue-600" />
                <div className="font-semibold text-blue-800">가장 성장한 친구</div>
              </div>
              {studentsWithData.length > 0 ? (
                <div>
                  <div className="text-lg font-bold text-blue-800">
                    {studentsWithData.reduce((prev, current) => 
                      prev.weeklyExp > current.weeklyExp ? prev : current
                    ).name}
                  </div>
                  <div className="text-sm text-blue-600">
                    이번 주 {studentsWithData.reduce((prev, current) => 
                      prev.weeklyExp > current.weeklyExp ? prev : current
                    ).weeklyExp} EXP 획득! 🎉
                  </div>
                </div>
              ) : (
                <div className="text-blue-600">아직 데이터가 없어요</div>
              )}
            </div>
            
            <div className="p-4 bg-orange-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 text-orange-600" />
                <div className="font-semibold text-orange-800">미션 왕</div>
              </div>
              {studentsWithData.length > 0 ? (
                <div>
                  <div className="text-lg font-bold text-orange-800">
                    {studentsWithData.reduce((prev, current) => 
                      prev.weeklyMissionCount > current.weeklyMissionCount ? prev : current
                    ).name}
                  </div>
                  <div className="text-sm text-orange-600">
                    이번 주 {studentsWithData.reduce((prev, current) => 
                      prev.weeklyMissionCount > current.weeklyMissionCount ? prev : current
                    ).weeklyMissionCount}개 미션 완료! 👑
                  </div>
                </div>
              ) : (
                <div className="text-orange-600">아직 데이터가 없어요</div>
              )}
            </div>

            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-green-600" />
                <div className="font-semibold text-green-800">학급 참여도</div>
              </div>
              <div>
                <div className="text-lg font-bold text-green-800">
                  {totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0}%
                </div>
                <div className="text-sm text-green-600">
                  {activeStudents}명이 활발히 참여 중! 💪
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}