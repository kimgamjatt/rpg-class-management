import { useState } from "react";
import { useClass } from "./ClassContext";
import { useRewardedFunctions } from "./RewardedFunctions";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Users, Plus, Minus, Trophy, Edit, Trash2, Save, X } from "lucide-react";

interface MissionAchievementDialogProps {
  isOpen: boolean;
  onClose: () => void;
  missionGroup: any;
}

export function MissionAchievementDialog({ isOpen, onClose, missionGroup }: MissionAchievementDialogProps) {
  const { students, updateMission, deleteMission } = useClass();
  const { completeMissionWithRewards, completeRepeatableMissionWithRewards, givePraiseCardWithRewards } = useRewardedFunctions();
  const [studentGrades, setStudentGrades] = useState<Record<string, 'high' | 'medium' | 'low'>>({});
  const [repeatCounts, setRepeatCounts] = useState<Record<string, number>>({});
  const [completionStates, setCompletionStates] = useState<Record<string, boolean>>({});
  
  // 미션 편집 상태
  const [isEditing, setIsEditing] = useState(false);
  const [editedMission, setEditedMission] = useState<any>(null);

  if (!missionGroup) return null;

  const mission = missionGroup.mission;
  const assignedStudents = missionGroup.assignedStudents;

  // 편집 시작
  const startEditing = () => {
    setEditedMission({
      title: mission.title,
      description: mission.description,
      expReward: mission.expReward,
      mesoReward: mission.mesoReward || 0,
    });
    setIsEditing(true);
  };

  // 편집 저장
  const saveEditing = () => {
    if (editedMission) {
      updateMission(mission.title, editedMission);
      setIsEditing(false);
      onClose();
    }
  };

  // 편집 취소
  const cancelEditing = () => {
    setIsEditing(false);
    setEditedMission(null);
  };

  // 미션 삭제
  const handleDeleteMission = () => {
    if (confirm(`"${mission.title}" 미션을 정말 삭제하시겠습니까?\n모든 학생의 해당 미션이 삭제됩니다.`)) {
      deleteMission(mission.title);
      onClose();
    }
  };

  // 학생 수에 따른 동적 크기 및 컬럼 수 계산 (한 줄당 5명 기준)
  const getDynamicLayout = () => {
    const studentCount = assignedStudents.length;
    
    // 한 줄당 5명으로 고정, 반응형으로 작은 화면 대응
    let gridCols = "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"; // 기본: 한 줄당 5명
    
    // 너비 계산 - 5명이 한 줄에 보이도록 충분한 너비 설정 (카드 크기 축소)
    let maxWidth = "w-[900px]"; // 기본값 - 5명이 편안하게 보이는 너비 (축소)
    
    if (studentCount > 25) {
      maxWidth = "w-[1000px]"; // 학생 25명 초과 - 더 넓게
    } else if (studentCount > 20) {
      maxWidth = "w-[950px]"; // 학생 20명 초과
    } else if (studentCount > 15) {
      maxWidth = "w-[900px]"; // 학생 15명 초과
    } else if (studentCount > 10) {
      maxWidth = "w-[850px]"; // 학생 10명 초과
    } else if (studentCount > 5) {
      maxWidth = "w-[750px]"; // 학생 5명 초과
    } else {
      maxWidth = "w-[650px]"; // 학생 5명 이하
      gridCols = "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"; // 적은 인원일 때는 더 유연하게
    }
    
    return {
      dialogSize: `${maxWidth}`,
      gridCols: gridCols
    };
  };

  const { dialogSize, gridCols } = getDynamicLayout();

  // 학생별 현재 완료 횟수 가져오기
  const getStudentCompletionCount = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    const studentMission = student?.missions.find(m => m.title === mission.title);
    return studentMission?.completionCount || 0;
  };

  // 학생별 완료 여부 가져오기
  const isStudentCompleted = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    const studentMission = student?.missions.find(m => m.title === mission.title);
    return studentMission?.isCompleted || false;
  };

  // 학생별 달성 등급 가져오기
  const getStudentGrade = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    const studentMission = student?.missions.find(m => m.title === mission.title);
    return studentMission?.gradeLevel;
  };

  const handleGradeChange = (studentId: string, grade: 'high' | 'medium' | 'low') => {
    setStudentGrades(prev => ({ ...prev, [studentId]: grade }));
  };

  const handleRepeatCountChange = (studentId: string, delta: number) => {
    setRepeatCounts(prev => {
      const currentCount = prev[studentId] || 0;
      const newCount = Math.max(0, currentCount + delta);
      return { ...prev, [studentId]: newCount };
    });
  };

  const handleCompletionToggle = (studentId: string, isCompleted: boolean) => {
    setCompletionStates(prev => ({ ...prev, [studentId]: isCompleted }));
  };

  const handleSave = () => {
    let completedCount = 0;

    // 완료형 미션 처리 (단, 반복형이 아닌 경우만)
    if (mission.type === "completion" && !mission.isRepeatable) {
      Object.keys(completionStates).forEach(studentId => {
        const isCompleted = completionStates[studentId];
        const studentMission = assignedStudents.find((s: any) => s.studentId === studentId);
        if (studentMission && isCompleted) {
          // 🎁 새로운 보상 시스템으로 미션 완료 처리
          const success = completeMissionWithRewards(studentId, studentMission.missionId);
          if (success) {
            completedCount++;
            
            // 칭찬카드 발급 (미션 제목에서 이모지 제거) - 개별 보상 설정
            const cardTitle = mission.title.replace(/[💖🔥✨🎯]/g, '').trim();
            givePraiseCardWithRewards(studentId, {
              title: cardTitle,
              description: mission.description,
              category: "character",
              rarity: "bronze",
              givenBy: "선생님",
              message: `${cardTitle} 미션을 성공적으로 완료했습니다!`,
              expReward: mission.expReward || 0,
              mesoReward: mission.mesoReward || 0,
              diamondReward: mission.diamondReward || 0
            });
          }
        }
      });
    }

    // 상중하형 미션 처리
    if (mission.type === "graded") {
      Object.keys(studentGrades).forEach(studentId => {
        const grade = studentGrades[studentId];
        const studentMission = assignedStudents.find((s: any) => s.studentId === studentId);
        if (studentMission && grade) {
          // 🎁 새로운 보상 시스템으로 미션 완료 처리
          const success = completeMissionWithRewards(studentId, studentMission.missionId, grade);
          if (success) {
            completedCount++;
            
            // 등급별 칭찬카드 발급 - 개별 보상 설정 
            const cardTitle = mission.title.replace(/[💖🔥✨🎯]/g, '').trim();
            const rarityMap = { high: "gold", medium: "silver", low: "bronze" } as const;
            const gradeText = { high: "상급", medium: "중급", low: "하급" } as const;
            
            // 등급별 보너스 적용
            const gradeMultiplier = { high: 1.5, medium: 1.2, low: 1.0 };
            const finalExpReward = Math.round((mission.expReward || 0) * gradeMultiplier[grade]);
            const finalMesoReward = Math.round((mission.mesoReward || 0) * gradeMultiplier[grade]);
            
            givePraiseCardWithRewards(studentId, {
              title: cardTitle,
              description: mission.description,
              category: "academic",
              rarity: rarityMap[grade],
              givenBy: "선생님",
              message: `${cardTitle} 미션을 ${gradeText[grade]} 수준으로 완료했습니다!`,
              expReward: finalExpReward,
              mesoReward: finalMesoReward,
              diamondReward: mission.diamondReward || 0
            });
          }
        }
      });
    }

    // 반복형 미션 처리 (완료형+반복형 포함)
    if (mission.isRepeatable) {
      Object.keys(repeatCounts).forEach(studentId => {
        const count = repeatCounts[studentId];
        const studentMission = assignedStudents.find((s: any) => s.studentId === studentId);
        if (studentMission && count > 0) {
          // 🎁 새로운 보상 시스템으로 반복 미션 완료 처리
          for (let i = 0; i < count; i++) {
            const success = completeRepeatableMissionWithRewards(studentId, studentMission.missionId);
            if (success) completedCount++;
          }
          
          // 반복 미션 완료 시 칭찬카드 발급 (여러 번 완료한 경우) - 개별 보상 설정
          if (count > 0) {
            const cardTitle = mission.title.replace(/[💖🔥✨🎯]/g, '').trim();
            const totalExpReward = (mission.expReward || 0) * count;
            const totalMesoReward = (mission.mesoReward || 0) * count;
            
            givePraiseCardWithRewards(studentId, {
              title: cardTitle,
              description: mission.description,
              category: "character",
              rarity: count >= 5 ? "gold" : count >= 3 ? "silver" : "bronze",
              givenBy: "선생님",
              message: `${cardTitle} 미션을 ${count}회 연속 완료했습니다!`,
              expReward: totalExpReward,
              mesoReward: totalMesoReward,
              diamondReward: (mission.diamondReward || 0) * count
            });
          }
        }
      });
    }
    
    // 성공 메시지 표시
    if (completedCount > 0) {
      console.log(`✅ 총 ${completedCount}개의 미션이 완료되어 보상이 지급되었습니다.`);
    }
    
    // 상태 초기화
    setStudentGrades({});
    setRepeatCounts({});
    setCompletionStates({});
    onClose();
  };

  const getGradeButton = (studentId: string, grade: 'high' | 'medium' | 'low', label: string, emoji: string) => (
    <Button
      variant={studentGrades[studentId] === grade ? "default" : "outline"}
      size="sm"
      onClick={(e) => {
        e.stopPropagation();
        handleGradeChange(studentId, grade);
      }}
      className={`text-xs px-1 py-1 h-6 ${
        studentGrades[studentId] === grade 
          ? "bg-yellow-400 hover:bg-yellow-500 text-white" 
          : "hover:bg-yellow-50"
      }`}
    >
      {emoji}
    </Button>
  );

  // 저장할 데이터가 있는지 확인
  const hasChanges = () => {
    if (mission.type === "completion" && !mission.isRepeatable) {
      return Object.values(completionStates).some(state => state === true);
    }
    if (mission.type === "graded") {
      return Object.keys(studentGrades).length > 0;
    }
    if (mission.isRepeatable) {
      return Object.values(repeatCounts).some(count => count > 0);
    }
    return false;
  };

  return (
    <>
      {/* 커스텀 오버레이 (스크롤 가능) */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 overflow-y-auto p-4"
          onClick={onClose}
        >
          <div 
            className={`${dialogSize} bg-white rounded-lg shadow-lg mx-auto my-8 relative`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 닫기 버튼 */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 rounded-sm opacity-70 hover:opacity-100 transition-opacity p-2 hover:bg-gray-100 z-10"
            >
              ✕
            </button>

            {/* 헤더 */}
            <div className="text-center pb-4 p-6">
              <div className="text-4xl mb-2">⚙️</div>
              <h2 className="text-yellow-800 font-bold text-xl">
                달성자 추가 및 수정
              </h2>
              <p className="text-yellow-700 font-medium">
                각 학생 카드에서 직접 달성 처리를 해주세요.
              </p>
              
              {/* 미션 정보 */}
              <div className="bg-yellow-50 p-4 rounded-lg mt-3 text-left">
                {isEditing ? (
                  // 편집 모드
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="edit-title">미션 제목</Label>
                      <Input
                        id="edit-title"
                        value={editedMission?.title || ""}
                        onChange={(e) => setEditedMission(prev => ({ ...prev, title: e.target.value }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-description">미션 설명</Label>
                      <Textarea
                        id="edit-description"
                        value={editedMission?.description || ""}
                        onChange={(e) => setEditedMission(prev => ({ ...prev, description: e.target.value }))}
                        className="mt-1"
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit-exp">경험치 보상</Label>
                        <Input
                          id="edit-exp"
                          type="number"
                          value={editedMission?.expReward || 0}
                          onChange={(e) => setEditedMission(prev => ({ ...prev, expReward: parseInt(e.target.value) || 0 }))}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-meso">메소 보상</Label>
                        <Input
                          id="edit-meso"
                          type="number"
                          value={editedMission?.mesoReward || 0}
                          onChange={(e) => setEditedMission(prev => ({ ...prev, mesoReward: parseInt(e.target.value) || 0 }))}
                          className="mt-1"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={saveEditing} size="sm" className="bg-green-500 hover:bg-green-600">
                        <Save className="w-4 h-4 mr-1" />
                        저장
                      </Button>
                      <Button onClick={cancelEditing} size="sm" variant="outline">
                        <X className="w-4 h-4 mr-1" />
                        취소
                      </Button>
                    </div>
                  </div>
                ) : (
                  // 일반 모드
                  <>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-yellow-800 mb-2">
                          {mission.title}
                        </h3>
                        <p className="text-sm text-yellow-700 mb-3">
                          {mission.description}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button onClick={startEditing} size="sm" variant="outline">
                          <Edit className="w-4 h-4 mr-1" />
                          수정
                        </Button>
                        <Button onClick={handleDeleteMission} size="sm" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                          <Trash2 className="w-4 h-4 mr-1" />
                          삭제
                        </Button>
                      </div>
                    </div>
                    
                    {/* 미션 정보들을 왼쪽 정렬로 세로 배치 */}
                    <div className="space-y-2 text-sm">
                      
                      <div className="flex items-center gap-2">
                        <span className="text-yellow-600 font-medium">
                          {mission.type === "completion" ? (
                            `✨ +${mission.expReward} EXP`
                          ) : (
                            `📊 등급별 보상`
                          )}
                        </span>
                        {mission.mesoReward && (
                          <span className="text-yellow-600 font-medium">
                            💰 +{mission.mesoReward} 메소
                          </span>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 메인 콘텐츠 */}
            <div className="space-y-4 px-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-yellow-600" />
                  <span className="font-semibold text-yellow-800">
                    미션 달성 현황 ({assignedStudents.length}명)
                  </span>
                </div>
                {assignedStudents.length > 15 && (
                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-600">
                    🔍 컴팩트 모드 (한 줄당 5명)
                  </Badge>
                )}
              </div>

              {/* 학생들을 동적 그리드로 배치 */}
              <div className={`grid ${gridCols} gap-3 mb-6`}>
                {assignedStudents.map((assignedStudent: any) => {
                  const student = students.find(s => s.id === assignedStudent.studentId);
                  if (!student) return null;

                  const studentId = student.id;
                  const isCompleted = isStudentCompleted(studentId);
                  const currentGrade = getStudentGrade(studentId);
                  const completionCount = getStudentCompletionCount(studentId);

                  const studentCount = assignedStudents.length;
                  const isCompact = studentCount > 15; // 15명 초과시 컴팩트 모드

                  return (
                    <div
                      key={studentId}
                      className={`${isCompact ? 'p-2' : 'p-3'} w-full max-w-[160px] rounded-lg border-2 transition-all ${
                        (completionStates[studentId] || studentGrades[studentId] || repeatCounts[studentId] > 0)
                          ? "bg-yellow-50 border-yellow-300" 
                          : "bg-gray-50 border-gray-200"
                      }`}
                    >
                      {/* 상단: 아바타와 정보 */}
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className={isCompact ? "w-6 h-6" : "w-8 h-8"}>
                          <AvatarFallback className="bg-yellow-100 text-yellow-800 font-semibold text-xs">
                            {student.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className={`font-semibold text-gray-800 ${isCompact ? 'text-xs' : 'text-sm'} truncate`}>
                            {student.name}
                          </div>
                          <Badge variant="outline" className={isCompact ? "text-[10px] px-1 py-0" : "text-xs"}>
                            Lv.{student.level}
                          </Badge>
                        </div>
                      </div>
                      
                      {/* 현재 상태 표시 */}
                      <div className={`text-center mb-2 ${isCompact ? 'text-[10px]' : 'text-xs'}`}>
                        {isCompleted ? (
                          <span className="text-green-600">✅ 완료</span>
                        ) : mission.isRepeatable && completionCount > 0 ? (
                          <span className="text-blue-600">{completionCount}회</span>
                        ) : (
                          <span className="text-gray-500">미완료</span>
                        )}
                      </div>

                      {/* 완료형 미션 체크 버튼 (반복형이 아닌 경우만) */}
                      {mission.type === "completion" && !mission.isRepeatable && (
                        <div className="space-y-1">
                          <div className="text-xs text-gray-600 text-center">완료 체크</div>
                          <div className="flex justify-center">
                            <Button
                              variant={completionStates[studentId] ? "default" : "outline"}
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCompletionToggle(studentId, !completionStates[studentId]);
                              }}
                              className={`px-3 py-1 h-8 ${
                                completionStates[studentId]
                                  ? "bg-green-500 hover:bg-green-600 text-white" 
                                  : "hover:bg-green-50 border-green-200"
                              }`}
                            >
                              {completionStates[studentId] ? "✅ 완료" : "☐ 미완료"}
                            </Button>
                          </div>
                          {completionStates[studentId] && (
                            <div className="text-[10px] text-gray-600 text-center mt-1">
                              +{mission.expReward} EXP
                            </div>
                          )}
                        </div>
                      )}

                      {/* 상중하형 미션 등급 버튼 */}
                      {mission.type === "graded" && (
                        <div className="space-y-1">
                          <div className="text-xs text-gray-600 text-center">달성 등급</div>
                          <div className="flex gap-1 justify-center">
                            {getGradeButton(studentId, 'high', '상', '🥇')}
                            {getGradeButton(studentId, 'medium', '중', '🥈')}
                            {getGradeButton(studentId, 'low', '하', '🥉')}
                          </div>
                          {mission.gradeRewards && studentGrades[studentId] && (
                            <div className="text-[10px] text-gray-600 text-center mt-1">
                              +{mission.gradeRewards[studentGrades[studentId]].expReward} EXP
                            </div>
                          )}
                        </div>
                      )}

                      {/* 반복 미션 횟수 조정 버튼 */}
                      {mission.isRepeatable && (
                        <div className="space-y-1">
                          <div className="text-xs text-gray-600 text-center">완료 횟수</div>
                          <div className="flex items-center gap-1 justify-center">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRepeatCountChange(studentId, -1);
                              }}
                              disabled={(repeatCounts[studentId] || 0) <= 0}
                              className="w-6 h-6 p-0"
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="font-semibold text-sm min-w-[2rem] text-center">
                              {repeatCounts[studentId] || 0}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRepeatCountChange(studentId, 1);
                              }}
                              className="w-6 h-6 p-0"
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                          {repeatCounts[studentId] > 0 && (
                            <div className="text-[10px] text-gray-600 text-center mt-1">
                              +{mission.expReward * repeatCounts[studentId]} EXP
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 하단 버튼들 */}
            <div className="flex gap-3 pt-4 border-t bg-white p-6 mt-6">
              <Button 
                variant="outline" 
                onClick={onClose}
                className="flex-1"
              >
                취소
              </Button>
              {!isEditing && (
                <Button 
                  onClick={handleSave}
                  disabled={!hasChanges()}
                  className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white shadow-sm"
                >
                  <Trophy className="w-4 h-4 mr-2" />
                  달성 처리 완료 ✨
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}