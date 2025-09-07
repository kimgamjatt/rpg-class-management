import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { CheckCircle2, Clock, Plus, Zap, Trophy, Users, EyeOff, Eye, Award, Target, ArrowLeft, Edit, Trash2 } from "lucide-react";
import { ChallengeMissionCreateDialog } from "./ChallengeMissionCreateDialog";
import { ChallengeMissionEditDialog } from "./ChallengeMissionEditDialog";
import { ScrollArea } from "./ui/scroll-area";
import { useRewardedFunctions } from "./RewardedFunctions";

export function ChallengeMissionPanel() {
  const { students, updateStudentMission, updateStudent, addNotification, updateChallenge, deleteChallenge } = useClass();
  const { completeMissionWithRewards } = useRewardedFunctions();
  const [showCompletedChallenges, setShowCompletedChallenges] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<any>(null);
  const [editingChallenge, setEditingChallenge] = useState<any>(null);

  const getChallengeTypeColor = (type: string) => {
    switch (type) {
      case "completion": return "bg-green-100 text-green-800 border-green-200";
      case "graded": return "bg-blue-100 text-blue-800 border-blue-200";
      case "stepwise": return "bg-purple-100 text-purple-800 border-purple-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getChallengeTypeName = (type: string) => {
    switch (type) {
      case "completion": return "✅ 완료형";
      case "graded": return "📊 상중하형";
      case "stepwise": return "🎯 단계별";
      default: return "📝 기타";
    }
  };

  // 챌린지 미션만 필터링 (특별한 표시나 구분자를 통해)
  const allChallenges = students.flatMap(student => 
    student.missions
      .filter(mission => mission.title.includes("🔥") || mission.description.includes("챌린지") || mission.type === "stepwise") // 챌린지 미션 구분
      .map(mission => ({ ...mission, studentName: student.name, studentId: student.id }))
  );

  const activeChallenges = allChallenges.filter(m => !m.isCompleted);
  const completedChallenges = allChallenges.filter(m => m.isCompleted);

  // 챌린지별로 그룹화 (같은 제목의 챌린지들을 하나로 묶기)
  const groupedActiveChallenges = activeChallenges.reduce((groups, challenge) => {
    const key = challenge.title;
    if (!groups[key]) {
      groups[key] = {
        challenge: challenge,
        assignedStudents: []
      };
    }
    groups[key].assignedStudents.push({
      studentId: challenge.studentId,
      studentName: challenge.studentName,
      challengeId: challenge.id
    });
    return groups;
  }, {} as Record<string, any>);

  // 모든 단계별 챌린지 추출
  const getAllStepwiseChallenges = () => {
    const challengeMap = new Map();
    
    students.forEach(student => {
      student.missions
        .filter(mission => mission.type === "stepwise" && mission.goals)
        .forEach(mission => {
          const key = mission.title;
          if (!challengeMap.has(key)) {
            challengeMap.set(key, {
              title: mission.title,
              description: mission.description,
              goals: mission.goals,
              students: []
            });
          }
          
          challengeMap.get(key).students.push({
            studentId: student.id,
            studentName: student.name,
            missionId: mission.id,
            currentGoalIndex: mission.currentGoalIndex || 0,
            completedGoals: mission.completedGoals || [],
            isCompleted: mission.isCompleted
          });
        });
    });
    
    return Array.from(challengeMap.values());
  };

  // 🎯 통합 보상 시스템을 사용한 목표 달성 처리 함수
  const handleCompleteGoal = (studentId: string, missionId: string, goalIndex: number) => {
    const student = students.find(s => s.id === studentId);
    const mission = student?.missions.find(m => m.id === missionId);
    
    if (!mission || !mission.goals) return;
    
    const goal = mission.goals[goalIndex];
    if (!goal) return;

    console.log('🔥 챌린지 목표 달성 처리 시작:', {
      studentName: student?.name,
      goalTitle: goal.title,
      expReward: goal.expReward,
      mesoReward: goal.mesoReward
    });

    // 미션 업데이트
    const updatedMission = {
      ...mission,
      completedGoals: [...(mission.completedGoals || []), goal.id],
      currentGoalIndex: goalIndex + 1
    };

    // 모든 목표가 완료되었는지 확인
    if (updatedMission.currentGoalIndex >= mission.goals.length) {
      updatedMission.isCompleted = true;
    }

    // 먼저 미션 상태 업데이트
    updateStudent(studentId, {
      missions: student.missions.map(m => 
        m.id === missionId ? updatedMission : m
      )
    });

    // 🎁 새로운 보상 시스템 사용 - 목표별 보상 지급
    const goalRewardData = {
      id: `goal-${goalIndex}`,
      title: goal.title,
      description: `${mission.title}의 ${goalIndex + 1}단계 목표`,
      type: 'completion' as const,
      expReward: goal.expReward,
      mesoReward: goal.mesoReward,
      diamondReward: 0
    };

    const success = completeMissionWithRewards(studentId, `goal-${goalIndex}`, undefined);
    
    if (success) {
      // 알림 추가
      addNotification({
        type: "success",
        title: "목표 달성!",
        message: `${student?.name}님이 "${goal.title}" 목표를 달성했습니다! 🎉 (+${goal.expReward} EXP, +${goal.mesoReward} 메소)`
      });

      // 챌린지 완료 시 추가 알림 및 완료 보상
      if (updatedMission.isCompleted) {
        // 전체 챌린지 완료 보상 지급
        const challengeSuccess = completeMissionWithRewards(studentId, missionId, 'high');
        
        if (challengeSuccess) {
          addNotification({
            type: "success",
            title: "챌린지 완료!",
            message: `${student?.name}님이 "${mission.title}" 챌린지를 완전히 완료했습니다! 🏆 완료 보너스 지급!`
          });
        }
      }
    }

    console.log('🔥 챌린지 목표 달성 처리 완료');
  };

  const handleResetStudent = (studentId: string, missionId: string) => {
    const student = students.find(s => s.id === studentId);
    const mission = student?.missions.find(m => m.id === missionId);
    
    if (!mission || !mission.goals) return;

    const updatedMission = {
      ...mission,
      completedGoals: [],
      currentGoalIndex: 0,
      isCompleted: false
    };

    updateStudentMission(studentId, missionId, updatedMission);

    addNotification({
      type: "info",
      title: "진행 상황 초기화",
      message: `${student?.name}님의 "${mission.title}" 진행 상황을 초기화했습니다.`
    });
  };

  const handleRemoveStudent = (studentId: string, missionId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const updatedMissions = student.missions.filter(m => m.id !== missionId);
    updateStudent(studentId, { missions: updatedMissions });

    addNotification({
      type: "info",
      title: "챌린지 제거",
      message: `${student?.name}님을 챌린지에서 제거했습니다.`
    });

    // 현재 선택된 챌린지에서 해당 학생이 제거되었는지 체크
    const updatedStepwiseChallenges = getAllStepwiseChallenges();
    const stillExists = updatedStepwiseChallenges.find(c => c.title === selectedChallenge?.title);
    if (!stillExists) {
      setSelectedChallenge(null);
    }
  };

  const getProgressPercentage = (completedGoals: string[], totalGoals: number) => {
    return totalGoals > 0 ? (completedGoals.length / totalGoals) * 100 : 0;
  };

  const handleChallengeClick = (challenge: any) => {
    setSelectedChallenge(challenge);
  };

  // 🔥 챌린지 수정 핸들러
  const handleEditChallenge = (challengeTitle: string) => {
    const challenges = Object.values(groupedActiveChallenges);
    const challengeToEdit = challenges.find((group: any) => group.challenge.title === challengeTitle);
    
    if (challengeToEdit) {
      setEditingChallenge(challengeToEdit.challenge);
    }
  };

  // 🔥 챌린지 삭제 핸들러
  const handleDeleteChallenge = (challengeTitle: string) => {
    if (confirm(`"${challengeTitle.replace('🔥 ', '')}" 챌린지를 모든 학생에게서 삭제하시겠습니까?`)) {
      deleteChallenge(challengeTitle);
    }
  };

  // 🔥 챌린지 수정 저장 핸들러
  const handleSaveEditChallenge = (updatedChallenge: any) => {
    if (editingChallenge) {
      const originalTitle = editingChallenge.title;
      updateChallenge(originalTitle, updatedChallenge);
      setEditingChallenge(null);
    }
  };

  // 챌린지 완료율 계산
  const completionRate = allChallenges.length > 0 ? (completedChallenges.length / allChallenges.length) * 100 : 0;

  // 단계별 챌린지 목록
  const stepwiseChallenges = getAllStepwiseChallenges();
  
  // 선택된 챌린지가 있을 때 최신 데이터로 업데이트
  const currentSelectedChallenge = selectedChallenge ? 
    stepwiseChallenges.find(c => c.title === selectedChallenge.title) : 
    null;

  // 학생별 진행 상황 뷰
  if (currentSelectedChallenge) {
    return (
      <div className="space-y-6">
        {/* 헤더 */}
        <div className="p-6 bg-white rounded-2xl shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedChallenge(null)}
              className="bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              챌린지 목록으로
            </Button>
            <div>
              <h1 className="text-orange-800 font-semibold text-xl">
                {currentSelectedChallenge.title}
              </h1>
              <p className="text-orange-600 text-sm mt-1">
                {currentSelectedChallenge.description}
              </p>
            </div>
          </div>
        </div>

        {/* 목표 정보 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-orange-700 flex items-center gap-2">
              <Target className="w-5 h-5" />
              챌린지 목표 ({currentSelectedChallenge.goals?.length || 0}단계)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {currentSelectedChallenge.goals?.map((goal: any, index: number) => (
                <div key={goal.id} className="flex items-center justify-between p-3 bg-orange-50 rounded border border-orange-200">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-orange-200 text-orange-800">
                      {index + 1}단계
                    </Badge>
                    <span className="text-orange-700 font-medium">{goal.title}</span>
                  </div>
                  <div className="text-sm text-orange-600">
                    ✨ +{goal.expReward} EXP | 🪙 +{goal.mesoReward} 메소
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 학생별 진행 상황 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-orange-700 flex items-center gap-2">
              <Users className="w-5 h-5" />
              학생별 진행 상황 ({currentSelectedChallenge.students?.length || 0}명)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {currentSelectedChallenge.students?.map((studentInfo: any) => {
                const currentGoal = currentSelectedChallenge.goals?.[studentInfo.currentGoalIndex];
                const progressPercentage = getProgressPercentage(
                  studentInfo.completedGoals, 
                  currentSelectedChallenge.goals?.length || 0
                );

                return (
                  <div key={`${studentInfo.studentId}-${studentInfo.missionId}`} className="p-4 border border-orange-200 rounded-lg bg-orange-50">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-orange-800">
                          {studentInfo.studentName}
                        </span>
                        {studentInfo.isCompleted && (
                          <Badge className="bg-green-100 text-green-700 border border-green-300">
                            <Trophy className="w-3 h-3 mr-1" />
                            완료!
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-orange-600">
                          진행률: {Math.round(progressPercentage)}%
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleResetStudent(studentInfo.studentId, studentInfo.missionId)}
                          className="bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100"
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          초기화
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveStudent(studentInfo.studentId, studentInfo.missionId)}
                          className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          제거
                        </Button>
                      </div>
                    </div>

                    <Progress value={progressPercentage} className="h-2 mb-3" />

                    {!studentInfo.isCompleted && currentGoal && (
                      <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-blue-200 text-blue-800">
                            현재 단계
                          </Badge>
                          <span className="text-blue-800 font-medium">
                            {currentGoal.title}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleCompleteGoal(
                            studentInfo.studentId, 
                            studentInfo.missionId, 
                            studentInfo.currentGoalIndex
                          )}
                          className="bg-gradient-to-r from-blue-400 to-purple-400 hover:from-blue-500 hover:to-purple-500 rounded-xl text-xs px-3 py-1"
                        >
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          달성 처리
                        </Button>
                      </div>
                    )}

                    {studentInfo.isCompleted && (
                      <div className="flex items-center justify-center p-3 bg-green-50 border border-green-200 rounded">
                        <Trophy className="w-4 h-4 text-green-600 mr-2" />
                        <span className="text-green-800 font-medium">
                          모든 목표를 완료했습니다!
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 헤더 영역 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Zap className="w-6 h-6 text-orange-600" />
          <h1 className="text-orange-800 text-center font-semibold text-xl">
            🔥 챌린지 미션 관리
          </h1>
          <Zap className="w-6 h-6 text-orange-600" />
        </div>
        <p className="text-orange-700 text-center font-medium mb-4">
          특별한 챌린지 미션을 통해 학생들의 잠재력을 발휘시켜보세요! ⚡
        </p>
        
        {/* 버튼들 */}
        <div className="flex justify-center gap-3">
          <ChallengeMissionCreateDialog
            trigger={
              <Button className="bg-gradient-to-r from-orange-400 to-red-400 hover:from-orange-500 hover:to-red-500 border-2 border-orange-300 px-6 py-3 font-semibold rounded-2xl">
                <Plus className="w-5 h-5 mr-2" />
                새 챌린지 추가하기 🔥
              </Button>
            }
          />
          <Button 
            variant="outline"
            onClick={() => setShowCompletedChallenges(!showCompletedChallenges)}
            className="px-6 py-3 font-semibold rounded-2xl bg-white text-orange-700 hover:bg-orange-50 shadow-sm"
          >
            {showCompletedChallenges ? (
              <>
                <EyeOff className="w-5 h-5 mr-2" />
                완료된 챌린지 숨기기
              </>
            ) : (
              <>
                <Eye className="w-5 h-5 mr-2" />
                완료된 챌린지 보기 🏆
              </>
            )}
          </Button>
        </div>
      </div>

      {/* 챌린지 통계 */}
      <div className="grid grid-cols-4 gap-2">
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">🔥</div>
            <div className="text-xs text-orange-700 font-semibold mb-1">전체 챌린지</div>
            <div className="text-sm font-bold text-orange-800">{allChallenges.length}개</div>
          </div>
        </Card>
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">⚡</div>
            <div className="text-xs text-orange-700 font-semibold mb-1">진행 중</div>
            <div className="text-sm font-bold text-orange-800">{activeChallenges.length}개</div>
          </div>
        </Card>
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">🏆</div>
            <div className="text-xs text-orange-700 font-semibold mb-1">완료</div>
            <div className="text-sm font-bold text-orange-800">{completedChallenges.length}개</div>
          </div>
        </Card>
        <Card className="bg-white shadow-sm p-2">
          <div className="text-center">
            <div className="text-sm mb-1">📊</div>
            <div className="text-xs text-orange-700 font-semibold mb-1">완료율</div>
            <div className="text-sm font-bold text-orange-800">{Math.round(completionRate)}%</div>
          </div>
        </Card>
      </div>

      {/* 진행 중인 챌린지 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-800">
            <Clock className="w-5 h-5" />
            ⚡ 진행 중인 챌린지 ({Object.keys(groupedActiveChallenges).length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(groupedActiveChallenges).length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">🔥</div>
              <p className="text-orange-700 font-medium">진행 중인 챌린지가 없어요!</p>
              <p className="text-orange-600 text-sm mt-1">새로운 챌린지를 만들어보세요 ⚡</p>
            </div>
          ) : (
            <div className="space-y-3">
              {Object.values(groupedActiveChallenges).map((challengeGroup: any, index) => (
                <div 
                  key={index} 
                  className="p-4 rounded-lg bg-orange-50 transition-colors border-2 border-orange-200 hover:border-orange-300"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-orange-800 text-lg">{challengeGroup.challenge.title}</span>
                        <Badge className={`border ${getChallengeTypeColor(challengeGroup.challenge.type)}`}>
                          {getChallengeTypeName(challengeGroup.challenge.type)}
                        </Badge>
                        {challengeGroup.challenge.isRepeatable && (
                          <Badge className="bg-blue-100 text-blue-600 border border-blue-200">🔄 반복</Badge>
                        )}
                        {challengeGroup.challenge.isStudentCheckable && (
                          <Badge className="bg-green-100 text-green-600 border border-green-200">✅ 자가체크</Badge>
                        )}
                      </div>
                      <p className="text-orange-700 mb-2">{challengeGroup.challenge.description}</p>
                      <div className="flex items-center gap-4 text-sm text-orange-600">
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {challengeGroup.assignedStudents.length}명 도전 중
                        </span>
                        {challengeGroup.challenge.type === "completion" ? (
                          <>
                            <span>✨ +{challengeGroup.challenge.expReward} EXP</span>
                            <span>🪙 +{challengeGroup.challenge.mesoReward || 0} 메소</span>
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
                          // 단계별 챌린지인 경우에만 달성자 관리 페이지로 이동
                          if (challengeGroup.challenge.type === "stepwise") {
                            const stepwiseChallenge = stepwiseChallenges.find(c => c.title === challengeGroup.challenge.title);
                            if (stepwiseChallenge) {
                              handleChallengeClick(stepwiseChallenge);
                            }
                          }
                        }}
                        className="bg-gradient-to-r from-orange-100 to-red-100 border-2 border-orange-300 text-orange-800 hover:from-orange-200 hover:to-red-200 rounded-xl font-semibold"
                      >
                        <Users className="w-4 h-4 mr-2" />
                        {challengeGroup.challenge.type === "stepwise" ? "진행 상황 관리 ⚙️" : "달성자 추가 및 수정 ⚙️"}
                      </Button>
                      <Button 
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditChallenge(challengeGroup.challenge.title);
                        }}
                        className="bg-gradient-to-r from-blue-100 to-indigo-100 border-2 border-blue-300 text-blue-800 hover:from-blue-200 hover:to-indigo-200 rounded-xl font-semibold"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        수정 ✏️
                      </Button>
                      <Button 
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteChallenge(challengeGroup.challenge.title);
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

      {/* 완료된 챌린지 (토글) */}
      {showCompletedChallenges && (
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <Trophy className="w-5 h-5" />
              🏆 완료된 챌린지 ({completedChallenges.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {completedChallenges.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">🏆</div>
                <p className="text-orange-700 font-medium">아직 완료된 챌린지가 없어요!</p>
                <p className="text-orange-600 text-sm mt-1">친구들이 챌린지를 완료하면 여기에 표시됩니다 ⚡</p>
              </div>
            ) : (
              <ScrollArea className="max-h-60">
                <div className="space-y-3">
                  {completedChallenges.map(challenge => (
                    <div key={challenge.id} className="flex items-center justify-between p-3 rounded-lg bg-orange-50">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-orange-800">{challenge.title}</span>
                          <Badge className={`border ${getChallengeTypeColor(challenge.type)}`}>
                            {getChallengeTypeName(challenge.type)}
                          </Badge>
                          <CheckCircle2 className="w-4 h-4 text-orange-700" />
                          {challenge.gradeLevel && (
                            <Badge className="text-xs bg-orange-100 text-orange-700">
                              {challenge.gradeLevel === 'high' ? '🥇 상' : 
                               challenge.gradeLevel === 'medium' ? '🥈 중' : '🥉 하'}
                            </Badge>
                          )}
                          {challenge.completionCount && challenge.completionCount > 0 && (
                            <Badge className="text-xs bg-blue-100 text-blue-700">
                              {challenge.completionCount}회 완료
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-orange-600">
                          <span>👤 {challenge.studentName}</span>
                          <span>✨ +{challenge.expReward} EXP 획득</span>
                          <span>🪙 +{challenge.mesoReward || 0} 메소 획득</span>
                          <span>🏆 챌린지 완료!</span>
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
      
      {/* 챌린지 수정 다이얼로그 */}
      <ChallengeMissionEditDialog
        challenge={editingChallenge}
        isOpen={!!editingChallenge}
        onClose={() => setEditingChallenge(null)}
        onSave={handleSaveEditChallenge}
      />
    </div>
  );
}