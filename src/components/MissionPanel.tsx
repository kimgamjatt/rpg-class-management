import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { CheckCircle2, Clock, Plus, Target, Trophy, Users, EyeOff, Eye, Award, Edit, Trash2 } from "lucide-react";
import { MissionCreateDialog } from "./MissionCreateDialog";
import { MissionAchievementDialog } from "./MissionAchievementDialog";
import { ScrollArea } from "./ui/scroll-area";

export function MissionPanel() {
  const { students, deleteMissionByTitle } = useClass();
  const [showCompletedMissions, setShowCompletedMissions] = useState(false);
  const [selectedMissionForAchievement, setSelectedMissionForAchievement] = useState<any>(null);

  const getMissionTypeColor = (type: string) => {
    switch (type) {
      case "completion": return "bg-green-100 text-green-800 border-green-200";
      case "graded": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getMissionTypeName = (type: string) => {
    switch (type) {
      case "completion": return "✅ 완료형";
      case "graded": return "📊 상중하형";
      default: return "📝 기타";
    }
  };

  // 학습 미션만 필터링 (제출 미션 📤, 챌린지 미션 🔥 제외)
  const allMissions = students.flatMap(student => 
    student.missions
      .filter(mission => {
        const isSubmissionMission = mission.title?.includes('📤');
        const isChallengeMission = mission.title?.includes('🔥') || 
                                  mission.description?.includes('챌린지') || 
                                  mission.type === 'stepwise';
        console.log('🐛 MissionPanel 필터링:', {
          studentName: student.name,
          missionTitle: mission.title,
          isSubmissionMission,
          isChallengeMission,
          included: !isSubmissionMission && !isChallengeMission
        });
        return !isSubmissionMission && !isChallengeMission; // 제출 미션과 챌린지 미션 제외
      })
      .map(mission => ({ ...mission, studentName: student.name, studentId: student.id }))
  );

  console.log('🐛 MissionPanel 전체 미션:', {
    totalStudents: students.length,
    filteredMissions: allMissions.length,
    missionTitles: allMissions.map(m => m.title)
  });

  const activeMissions = allMissions.filter(m => !m.isCompleted);
  const completedMissions = allMissions.filter(m => m.isCompleted);

  // 미션별로 그룹화 (같은 제목의 미션들을 하나로 묶기)
  const groupedActiveMissions = activeMissions.reduce((groups, mission) => {
    const key = mission.title;
    if (!groups[key]) {
      groups[key] = {
        mission: mission,
        assignedStudents: []
      };
    }
    groups[key].assignedStudents.push({
      studentId: mission.studentId,
      studentName: mission.studentName,
      missionId: mission.id
    });
    return groups;
  }, {} as Record<string, any>);

  const handleMissionClick = (missionGroup: any) => {
    setSelectedMissionForAchievement(missionGroup);
  };

  // 미션 삭제 처리
  const handleDeleteMission = (missionTitle: string) => {
    if (!confirm(`"${missionTitle}" 미션을 모든 학생에게서 삭제하시겠습니까?`)) {
      return;
    }
    
    deleteMissionByTitle(missionTitle);
  };

  // 미션 완료율 계산
  const completionRate = allMissions.length > 0 ? (completedMissions.length / allMissions.length) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* 헤더 영역 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Target className="w-6 h-6 text-yellow-600" />
          <h1 className="text-yellow-800 text-center font-semibold text-xl">
            📚 학습 미션 관리
          </h1>
          <Target className="w-6 h-6 text-yellow-600" />
        </div>
        <p className="text-yellow-700 text-center font-medium mb-4">
          학습 미션을 할당하고 진행상황을 관리해요! ✨
        </p>
        
        {/* 버튼들 */}
        <div className="flex justify-center gap-3">
          <MissionCreateDialog
            trigger={
              <Button className="bg-gradient-to-r from-pink-400 to-purple-400 hover:from-pink-500 hover:to-purple-500 border-2 border-pink-300 px-6 py-3 font-semibold rounded-2xl">
                <Plus className="w-5 h-5 mr-2" />
                새 미션 추가하기 🎯
              </Button>
            }
          />
          <Button 
            variant="outline"
            onClick={() => setShowCompletedMissions(!showCompletedMissions)}
            className="px-6 py-3 font-semibold rounded-2xl bg-white text-yellow-700 hover:bg-yellow-50 shadow-sm"
          >
            {showCompletedMissions ? (
              <>
                <EyeOff className="w-5 h-5 mr-2" />
                완료된 미션 숨기기
              </>
            ) : (
              <>
                <Eye className="w-5 h-5 mr-2" />
                완료된 미션 보기 🏆
              </>
            )}
          </Button>
        </div>
      </div>

      {/* 미션 통계 */}
      <div className="grid grid-cols-4 gap-2">
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">📋</div>
            <div className="text-xs text-yellow-700 font-semibold mb-1">전체 미션</div>
            <div className="text-sm font-bold text-yellow-800">{allMissions.length}개</div>
          </div>
        </Card>
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">⏳</div>
            <div className="text-xs text-yellow-700 font-semibold mb-1">진행 중</div>
            <div className="text-sm font-bold text-yellow-800">{activeMissions.length}개</div>
          </div>
        </Card>
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">✅</div>
            <div className="text-xs text-yellow-700 font-semibold mb-1">완료</div>
            <div className="text-sm font-bold text-yellow-800">{completedMissions.length}개</div>
          </div>
        </Card>
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">📊</div>
            <div className="text-xs text-yellow-700 font-semibold mb-1">완료율</div>
            <div className="text-sm font-bold text-yellow-800">{Math.round(completionRate)}%</div>
          </div>
        </Card>
      </div>

      {/* 진행 중인 미션 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800">
            <Clock className="w-5 h-5" />
            ⏳ 진행 중인 미션 ({Object.keys(groupedActiveMissions).length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(groupedActiveMissions).length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">🎯</div>
              <p className="text-yellow-700 font-medium">진행 중인 미션이 없어요!</p>
              <p className="text-yellow-600 text-sm mt-1">새로운 미션을 할당해보세요 ✨</p>
            </div>
          ) : (
            <div className="space-y-3">
              {Object.values(groupedActiveMissions).map((missionGroup: any, index) => (
                <div 
                  key={index} 
                  className="p-4 rounded-lg bg-yellow-50 transition-colors border-2 border-yellow-200 hover:border-yellow-300"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-yellow-800 text-lg">{missionGroup.mission.title}</span>
                        <Badge className={`border ${getMissionTypeColor(missionGroup.mission.type)}`}>
                          {getMissionTypeName(missionGroup.mission.type)}
                        </Badge>
                        {missionGroup.mission.isRepeatable && (
                          <Badge className="bg-blue-100 text-blue-600 border border-blue-200">🔄 반복</Badge>
                        )}
                        {missionGroup.mission.isStudentCheckable && (
                          <Badge className="bg-green-100 text-green-600 border border-green-200">✅ 자가체크</Badge>
                        )}
                      </div>
                      <p className="text-yellow-700 mb-2">{missionGroup.mission.description}</p>
                      <div className="flex items-center gap-4 text-sm text-yellow-600">
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {missionGroup.assignedStudents.length}명 할당
                        </span>
                        {missionGroup.mission.type === "completion" ? (
                          <>
                            <span>✨ +{missionGroup.mission.expReward} EXP</span>
                            <span>🪙 +{missionGroup.mission.mesoReward || 0} 메소</span>
                          </>
                        ) : (
                          <span className="flex items-center gap-1">
                            <Award className="w-4 h-4" />
                            등급별 보상
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMissionClick(missionGroup);
                        }}
                        className="bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-300 text-yellow-800 hover:from-yellow-200 hover:to-orange-200 rounded-xl font-semibold"
                      >
                        <Users className="w-4 h-4 mr-2" />
                        달성자 추가 및 수정 ⚙️
                      </Button>
                      <Button 
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteMission(missionGroup.mission.title);
                        }}
                        className="bg-gradient-to-r from-red-100 to-pink-100 border-2 border-red-300 text-red-800 hover:from-red-200 hover:to-pink-200 rounded-xl font-semibold"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        삭제 🗑️
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 완료된 미션 (토글) */}
      {showCompletedMissions && (
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <Trophy className="w-5 h-5" />
              🏆 완료된 미션 ({completedMissions.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {completedMissions.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">🏆</div>
                <p className="text-yellow-700 font-medium">아직 완료된 미션이 없어요!</p>
                <p className="text-yellow-600 text-sm mt-1">친구들이 미션을 완료하면 여기에 표시됩니다 ✨</p>
              </div>
            ) : (
              <ScrollArea className="max-h-60">
                <div className="space-y-3">
                  {completedMissions.map(mission => (
                    <div key={mission.id} className="flex items-center justify-between p-3 rounded-lg bg-yellow-50">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-yellow-800">{mission.title}</span>
                          <Badge className={`border ${getMissionTypeColor(mission.type)}`}>
                            {getMissionTypeName(mission.type)}
                          </Badge>
                          <CheckCircle2 className="w-4 h-4 text-yellow-700" />
                          {mission.gradeLevel && (
                            <Badge className="text-xs bg-yellow-100 text-yellow-700">
                              {mission.gradeLevel === 'high' ? '🥇 상' : 
                               mission.gradeLevel === 'medium' ? '🥈 중' : '🥉 하'}
                            </Badge>
                          )}
                          {mission.completionCount && mission.completionCount > 0 && (
                            <Badge className="text-xs bg-blue-100 text-blue-700">
                              {mission.completionCount}회 완료
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-yellow-600">
                          <span>👤 {mission.studentName}</span>
                          <span>✨ +{mission.expReward} EXP 획득</span>
                          <span>🪙 +{mission.mesoReward || 0} 메소 획득</span>
                          <span>⭐ 완료!</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      )}

      {/* 달성자 관리 Dialog */}
      <MissionAchievementDialog
        isOpen={!!selectedMissionForAchievement}
        onClose={() => setSelectedMissionForAchievement(null)}
        missionGroup={selectedMissionForAchievement}
      />
    </div>
  );
}