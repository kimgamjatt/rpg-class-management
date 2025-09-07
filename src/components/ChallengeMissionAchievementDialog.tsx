import { useState, useEffect } from "react";
import { useClass } from "./ClassContextFixed_NEW";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { CheckCircle2, Trophy, X, Zap, Award, Target } from "lucide-react";

interface ChallengeMissionAchievementDialogProps {
  isOpen: boolean;
  onClose: () => void;
  challengeGroup: any;
}

export function ChallengeMissionAchievementDialog({ 
  isOpen, 
  onClose, 
  challengeGroup 
}: ChallengeMissionAchievementDialogProps) {
  const { students, updateStudentMission, deleteMission, addNotification } = useClass();

  const handleCompleteGoal = (studentId: string, challengeId: string, goalIndex: number) => {
    const student = students.find(s => s.id === studentId);
    const mission = student?.missions.find(m => m.id === challengeId);
    
    if (!mission || !mission.goals) return;
    
    const goal = mission.goals[goalIndex];
    if (!goal) return;

    // 목표 완료 처리
    const updatedMission = {
      ...mission,
      completedGoals: [...(mission.completedGoals || []), goal.id],
      currentGoalIndex: goalIndex + 1
    };

    // 모든 목표가 완료되었는지 확인
    if (updatedMission.currentGoalIndex >= mission.goals.length) {
      updatedMission.isCompleted = true;
    }

    updateStudentMission(studentId, challengeId, updatedMission);

    // 보상 지급 및 알림
    const updatedStudent = students.find(s => s.id === studentId);
    if (updatedStudent) {
      const newExp = (updatedStudent.exp || 0) + goal.expReward;
      const newMeso = (updatedStudent.meso || 0) + goal.mesoReward;
      const newDiamond = (updatedStudent.diamond || 0) + goal.diamondReward;
      
      // 학생 정보 업데이트는 Context에서 처리되어야 함
      addNotification({
        type: "success",
        title: "목표 달성!",
        message: `${updatedStudent.name}님이 "${goal.title}" 목표를 달성했습니다! 🎉`
      });
    }
  };

  if (!challengeGroup) return null;

  const challenge = challengeGroup.challenge;
  const assignedStudents = challengeGroup.assignedStudents;

  const handleDeleteMission = () => {
    if (confirm('정말로 이 챌린지를 삭제하시겠습니까? 모든 학생의 챌린지가 제거됩니다.')) {
      deleteMission(challenge.title);
      onClose();
    }
  };

  const getProgressPercentage = (mission: any) => {
    if (!mission.goals) return 0;
    const completedCount = mission.completedGoals?.length || 0;
    return (completedCount / mission.goals.length) * 100;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-orange-800">
            <Zap className="w-6 h-6" />
            🔥 챌린지 달성자 관리
          </DialogTitle>
          <DialogDescription>
            챌린지에 참여 중인 학생들의 완료 상태를 관리하고 달성 등급을 설정할 수 있습니다.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* 챌린지 정보 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-orange-700 flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                📋 챌린지 정보
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-orange-800 text-lg">{challenge.title}</span>
                <Badge className="bg-purple-100 text-purple-800 border border-purple-200">
                  🎯 단계별 챌린지
                </Badge>
              </div>
              <p className="text-orange-700">{challenge.description}</p>
              
              {/* 목표 정보 */}
              <div className="p-3 bg-orange-50 rounded-lg">
                <div className="font-semibold text-orange-800 mb-3">🎯 챌린지 목표 ({challenge.goals?.length || 0}단계)</div>
                <div className="space-y-2">
                  {challenge.goals?.map((goal: any, index: number) => (
                    <div key={goal.id} className="flex items-center justify-between p-2 bg-white rounded border border-orange-200">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-orange-200 text-orange-800">
                          {index + 1}단계
                        </Badge>
                        <span className="text-orange-700 font-medium">{goal.title}</span>
                      </div>
                      <div className="text-sm text-orange-600">
                        ✨ +{goal.expReward} EXP | 🪙 +{goal.mesoReward} 메소 | 💎 +{goal.diamondReward} 다이아
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 도전 중인 학생들 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-orange-700 flex items-center gap-2">
                <Award className="w-5 h-5" />
                👥 도전 중인 학생들 ({assignedStudents.length}명)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {assignedStudents.map((assignedStudent: any) => {
                  const student = students.find(s => s.id === assignedStudent.studentId);
                  const mission = student?.missions.find(m => m.id === assignedStudent.challengeId);
                  
                  if (!student || !mission || !mission.goals) return null;

                  const currentGoalIndex = mission.currentGoalIndex || 0;
                  const completedGoals = mission.completedGoals || [];
                  const progressPercentage = getProgressPercentage(mission);

                  return (
                    <div key={assignedStudent.studentId} className="p-4 rounded-lg border-2 border-orange-200 bg-orange-50">
                      <div className="space-y-3">
                        {/* 학생 정보 헤더 */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-orange-800">{student.name}</span>
                            <Badge className="bg-orange-200 text-orange-800">
                              Lv.{student.level}
                            </Badge>
                            {mission.isCompleted && (
                              <Badge className="bg-green-100 text-green-700 border border-green-300">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                챌린지 완료!
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-orange-600">
                            💰 {student.meso || 0} 메소 | 💎 {student.diamond || 0} 다이아
                          </div>
                        </div>

                        {/* 진행률 바 */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-orange-700 font-medium">
                              진행 상황: {completedGoals.length}/{mission.goals.length} 목표 완료
                            </span>
                            <span className="text-orange-600">
                              {Math.round(progressPercentage)}%
                            </span>
                          </div>
                          <Progress value={progressPercentage} className="h-2" />
                        </div>

                        {/* 목표별 상태 */}
                        <div className="space-y-2">
                          {mission.goals.map((goal: any, index: number) => {
                            const isCompleted = completedGoals.includes(goal.id);
                            const isCurrent = index === currentGoalIndex && !mission.isCompleted;

                            return (
                              <div key={goal.id} className={`flex items-center justify-between p-2 rounded border ${
                                isCompleted ? 'bg-green-50 border-green-200' : 
                                isCurrent ? 'bg-blue-50 border-blue-200' : 
                                'bg-gray-50 border-gray-200'
                              }`}>
                                <div className="flex items-center gap-2">
                                  <Badge className={
                                    isCompleted ? 'bg-green-200 text-green-800' :
                                    isCurrent ? 'bg-blue-200 text-blue-800' :
                                    'bg-gray-200 text-gray-600'
                                  }>
                                    {index + 1}단계
                                  </Badge>
                                  <span className={`font-medium ${
                                    isCompleted ? 'text-green-800' :
                                    isCurrent ? 'text-blue-800' :
                                    'text-gray-600'
                                  }`}>
                                    {goal.title}
                                  </span>
                                  {isCompleted && (
                                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                                  )}
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  <div className="text-xs text-gray-600">
                                    ✨{goal.expReward} 🪙{goal.mesoReward} 💎{goal.diamondReward}
                                  </div>
                                  {isCurrent && (
                                    <Button
                                      size="sm"
                                      onClick={() => handleCompleteGoal(assignedStudent.studentId, assignedStudent.challengeId, index)}
                                      className="bg-gradient-to-r from-blue-400 to-purple-400 hover:from-blue-500 hover:to-purple-500 rounded-xl text-xs px-2 py-1"
                                    >
                                      <Target className="w-3 h-3 mr-1" />
                                      달성
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* 액션 버튼 */}
          <div className="flex justify-between">
            <Button 
              variant="outline" 
              onClick={handleDeleteMission}
              className="border-red-300 text-red-700 hover:bg-red-50"
            >
              <X className="w-4 h-4 mr-2" />
              챌린지 삭제
            </Button>
            <Button 
              onClick={onClose}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
            >
              완료
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}