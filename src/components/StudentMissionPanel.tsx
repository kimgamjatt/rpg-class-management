import { useState } from "react";
import { useClass } from "./ClassContext";
import { useRewardedFunctions } from "./RewardedFunctions";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { ImageWithFallback } from "./figma/ImageWithFallback";

import { 
  Target, 
  Clock, 
  Trophy, 
  CheckCircle,
  XCircle,
  Upload,
  FileText,
  Star,
  Gift,
  Users,
  BookOpen,
  Zap,
  Eye,
  Plus,
  Minus,
  CheckCircle2,
  Image,

} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface StudentMissionPanelProps {
  student: any;
}

export function StudentMissionPanel({ student }: StudentMissionPanelProps) {
  const { students, updateStudentData, updateStudent } = useClass();
  const { completeMissionWithRewards } = useRewardedFunctions();
  const [activeTab, setActiveTab] = useState("learning");
  const [submissionText, setSubmissionText] = useState<string>('');
  const [submissionImages, setSubmissionImages] = useState<string[]>([]);
  const [selectedMissionForSubmission, setSelectedMissionForSubmission] = useState<string>('');


  // 학생 정보 방어 코드
  if (!student) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-4xl mb-4">🤔</div>
          <p className="text-gray-500">학생 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // 학생의 미션들 가져오기
  const studentMissions = student?.missions || [];

  // 디버깅: 모든 미션 로그 출력
  console.log('🐛 학생 미션 디버깅:', {
    studentName: student.name,
    totalMissions: studentMissions.length,
    missions: studentMissions.map(m => ({
      id: m.id,
      title: m.title,
      hasSubmissionEmoji: m.title?.includes('📤'),
      hasChallengeEmoji: m.title?.includes('🔥'),
      isCompleted: m.isCompleted
    }))
  });

  // 미션 유형별 분류 - 개선된 로직
  // 제출 미션: title에 '📤'가 포함된 미션
  const submissionMissions = studentMissions.filter((mission: any) => 
    mission.title?.includes('📤')
  );
  
  // 학습 미션: '📤'나 '🔥'가 포함되지 않은 모든 미션
  const allLearningMissions = studentMissions.filter((mission: any) => 
    !mission.title?.includes('📤') && 
    !mission.title?.includes('🔥')
  );
  
  const learningMissions = allLearningMissions.filter((mission: any) => !mission.isCompleted); // 진행 중인 학습 미션
  const completedLearningMissions = allLearningMissions.filter((mission: any) => mission.isCompleted); // 완료된 학습 미션
  const challengeMissions = studentMissions.filter((mission: any) => mission.title?.includes('🔥')); // 챌린지

  // 디버깅: 분류된 미션들 로그 출력
  console.log('🐛 미션 분류 결과:', {
    allLearningMissions: allLearningMissions.length,
    learningMissions: learningMissions.length,
    submissionMissions: submissionMissions.length,
    challengeMissions: challengeMissions.length
  });

  // 학습 미션 완료 처리 (자가 체크 가능한 미션) - 보상 시스템 연동
  const handleCompleteRegularMission = (missionId: string) => {
    try {
      console.log('✅ 학생 자가체크 미션 완료 시도:', { studentId: student.id, missionId });
      
      // 통합 보상 시스템을 사용하여 미션 완료 처리
      const success = completeMissionWithRewards(student.id, missionId);
      
      if (success) {
        console.log('✅ 미션 완료 및 보상 지급 성공');
      } else {
        console.error('❌ 미션 완료 처리 실패');
        toast.error('미션 완료 처리 중 오류가 발생했습니다.');
      }
    } catch (error) {
      toast.error('미션 완료 처리 중 오류가 발생했습니다.');
      console.error('Mission completion error:', error);
    }
  };

  // 반복 미션 완료 처리 - 보상 시스템 연동
  const handleCompleteRepeatableMission = (missionId: string) => {
    try {
      const mission = allLearningMissions.find(m => m.id === missionId);
      if (!mission) return;

      console.log('🔄 반복 미션 완료 처리:', {
        missionId,
        missionTitle: mission.title,
        expReward: mission.expReward,
        mesoReward: mission.mesoReward,
        studentId: student.id
      });

      // 1. 미션 완료 횟수 증가
      const newCount = (mission.completionCount || 0) + 1;
      const updatedMissions = student.missions.map((m: any) => 
        m.id === missionId ? { ...m, completionCount: newCount } : m
      );
      updateStudentData(student.id, 'missions', updatedMissions);

      // 2. 보상 지급 - 실제 보상 시스템 사용
      const rewards = {
        expReward: mission.expReward || 0,
        mesoReward: mission.mesoReward || 0,
        diamondReward: mission.diamondReward || 0,
        message: `반복 미션 완료! (${newCount}회)`,
        type: 'mission' as const
      };

      // 현재 학생 데이터 가져오기
      const currentStudent = students.find(s => s.id === student.id) || student;
      
      // 보상 지급 (즉시 지급)
      const newExp = (currentStudent.experience || 0) + rewards.expReward;
      const newMeso = (currentStudent.personalData?.wallet?.meso || currentStudent.meso || 0) + rewards.mesoReward;
      const newDiamond = (currentStudent.personalData?.wallet?.diamond || currentStudent.diamond || 0) + rewards.diamondReward;

      // 레벨 계산
      const currentLevelExp = newExp % 100;
      const newLevel = Math.floor(newExp / 100) + 1;
      const experienceToNext = 100 - currentLevelExp;

      // 학생 데이터 업데이트
      const updatedStudentData = {
        ...currentStudent,
        experience: newExp,
        level: newLevel,
        experienceToNext: experienceToNext,
        meso: newMeso,
        diamond: newDiamond,
        missions: updatedMissions, // 업데이트된 미션 리스트 사용
        personalData: {
          ...currentStudent.personalData,
          wallet: {
            ...currentStudent.personalData?.wallet,
            meso: newMeso,
            diamond: newDiamond,
            experience: newExp
          }
        }
      };

      // 전체 학생 리스트에서 해당 학생 업데이트
      const allUpdatedStudents = students.map(s => 
        s.id === student.id ? updatedStudentData : s
      );
      
      // 🔥🔥🔥 updateStudent 함수 사용으로 레벨업 다이아 자동 지급!
      console.log('🚀🚀🚀 반복미션에서 updateStudent 호출하여 레벨업 다이아 지급!');
      
      updateStudent(student.id, {
        experience: newExp,
        level: newLevel,
        experienceToNext: experienceToNext,
        meso: newMeso,
        diamond: newDiamond,
        missions: updatedMissions,
        personalData: updatedStudentData.personalData
      });

      console.log('✅ 반복 미션 보상 지급 완료:', {
        경험치: `${currentStudent.experience || 0} → ${newExp}`,
        레벨: `${currentStudent.level || 1} → ${newLevel}`,
        메소: `${currentStudent.personalData?.wallet?.meso || 0} → ${newMeso}`,
        다이아: `${currentStudent.personalData?.wallet?.diamond || 0} → ${newDiamond}`
      });
      
      let rewardMessage = `반복 미션 완료! (${newCount}회) 🎉`;
      if (rewards.expReward > 0 || rewards.mesoReward > 0 || rewards.diamondReward > 0) {
        rewardMessage += ` (+${rewards.expReward} EXP`;
        if (rewards.mesoReward > 0) rewardMessage += `, +${rewards.mesoReward} 메소`;
        if (rewards.diamondReward > 0) rewardMessage += `, +${rewards.diamondReward} 다이아`;
        rewardMessage += ')';
      }
      
      toast.success(rewardMessage);
    } catch (error) {
      toast.error('반복 미션 완료 처리 중 오류가 발생했습니다.');
      console.error('Repeatable mission completion error:', error);
    }
  };

  // 제출 미션 이미지 업로드
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const imageUrl = e.target?.result as string;
          setSubmissionImages(prev => [...prev, imageUrl]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  // 제출 미션 이미지 제거
  const removeSubmissionImage = (index: number) => {
    setSubmissionImages(prev => prev.filter((_, i) => i !== index));
  };

  // 제출 미션 제출
  const handleSubmitMission = (missionId: string) => {
    if (!submissionText.trim() && submissionImages.length === 0) {
      toast.error('글 또는 사진을 제출해주세요.');
      return;
    }

    try {
      const mission = submissionMissions.find(m => m.id === missionId);
      
      // 제출 미션을 완료 상태로 변경
      const updatedMissions = student.missions.map((m: any) => 
        m.id === missionId ? { ...m, isCompleted: true, completedDate: new Date() } : m
      );
      updateStudentData(student.id, 'missions', updatedMissions);
      
      setSubmissionText('');
      setSubmissionImages([]);
      setSelectedMissionForSubmission('');
      
      // 보상 정보 포함 메시지
      let message = '과제를 제출했습니다! 선생님의 검토를 기다려주세요.';
      if (mission) {
        const expReward = mission.expReward || 0;
        const mesoReward = mission.mesoReward || 0;
        const diamondReward = mission.diamondReward || 0;
        
        if (expReward > 0 || mesoReward > 0 || diamondReward > 0) {
          message += ` (예상 보상: ${expReward > 0 ? `+${expReward} EXP ` : ''}${mesoReward > 0 ? `+${mesoReward} 메소 ` : ''}${diamondReward > 0 ? `+${diamondReward} 다이아` : ''})`;
        }
      }
      
      toast.success(message);
    } catch (error) {
      toast.error('과제 제출 중 오류가 발생했습니다.');
      console.error('Submission error:', error);
    }
  };

  // 챌린지 목표 완료 처리 - 보상 시스템 연동
  const handleCompleteGoal = (missionId: string, goalIndex: number) => {
    try {
      const mission = challengeMissions.find(m => m.id === missionId);
      if (!mission || !mission.goals) return;

      const goal = mission.goals[goalIndex];
      const newCompletedGoals = [...(mission.completedGoals || []), goal.id];
      const newCurrentGoalIndex = goalIndex + 1;
      
      console.log('🔥 챌린지 목표 완료 처리:', {
        missionId,
        goalIndex,
        goalTitle: goal.title,
        expReward: goal.expReward,
        mesoReward: goal.mesoReward,
        studentId: student.id
      });

      const updates: Partial<any> = {
        completedGoals: newCompletedGoals,
        currentGoalIndex: newCurrentGoalIndex
      };

      // 모든 목표를 완료했다면 미션 완료 처리
      if (newCurrentGoalIndex >= mission.goals.length) {
        updates.isCompleted = true;
        updates.completedDate = new Date();
      }

      const updatedMissions = student.missions.map((m: any) => 
        m.id === missionId ? { ...m, ...updates } : m
      );
      updateStudentData(student.id, 'missions', updatedMissions);

      // 보상 지급 - 실제 보상 시스템 사용
      const rewards = {
        expReward: goal.expReward || 0,
        mesoReward: goal.mesoReward || 0,
        diamondReward: goal.diamondReward || 0,
        message: `챌린지 목표 달성!`,
        type: 'challenge' as const
      };

      // 현재 학생 데이터 가져오기
      const currentStudent = students.find(s => s.id === student.id) || student;
      
      // 보상 지급 (즉시 지급)
      const newExp = (currentStudent.experience || 0) + rewards.expReward;
      const newMeso = (currentStudent.personalData?.wallet?.meso || currentStudent.meso || 0) + rewards.mesoReward;
      const newDiamond = (currentStudent.personalData?.wallet?.diamond || currentStudent.diamond || 0) + rewards.diamondReward;

      // 레벨 계산
      const currentLevelExp = newExp % 100;
      const newLevel = Math.floor(newExp / 100) + 1;
      const experienceToNext = 100 - currentLevelExp;

      // 학생 데이터 업데이트
      updateStudentData(student.id, 'experience', newExp);
      updateStudentData(student.id, 'level', newLevel);
      updateStudentData(student.id, 'experienceToNext', experienceToNext);
      updateStudentData(student.id, 'meso', newMeso);
      updateStudentData(student.id, 'diamond', newDiamond);
      updateStudentData(student.id, 'personalData', {
        ...currentStudent.personalData,
        wallet: {
          ...currentStudent.personalData?.wallet,
          meso: newMeso,
          diamond: newDiamond,
          experience: newExp
        }
      });

      console.log('✅ 챌린지 목표 보상 지급 완료:', {
        경험치: `${currentStudent.experience || 0} → ${newExp}`,
        레벨: `${currentStudent.level || 1} → ${newLevel}`,
        메소: `${currentStudent.personalData?.wallet?.meso || 0} → ${newMeso}`,
        다이아: `${currentStudent.personalData?.wallet?.diamond || 0} → ${newDiamond}`
      });
      
      let rewardMessage = `목표 달성! "${goal.title}" 🎯`;
      if (rewards.expReward > 0 || rewards.mesoReward > 0 || rewards.diamondReward > 0) {
        rewardMessage += ` (+${rewards.expReward} EXP`;
        if (rewards.mesoReward > 0) rewardMessage += `, +${rewards.mesoReward} 메소`;
        if (rewards.diamondReward > 0) rewardMessage += `, +${rewards.diamondReward} 다이아`;
        rewardMessage += ')';
      }
      
      toast.success(rewardMessage);
    } catch (error) {
      toast.error('목표 완료 처리 중 오류가 발생했습니다.');
      console.error('Goal completion error:', error);
    }
  };

  // 학습 미션 카드 렌더링
  const renderLearningMissionCard = (mission: any) => (
    <Card key={mission.id} className={`${
      mission.isCompleted ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'
    }`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl">📚</div>
            <div>
              <CardTitle className="text-lg text-blue-900">{mission.title}</CardTitle>
              <p className="text-sm text-blue-600 mt-1">{mission.description}</p>
            </div>
          </div>
          {mission.isCompleted && <CheckCircle className="w-6 h-6 text-green-500" />}
        </div>
      </CardHeader>
      <CardContent>
        <div className="bg-blue-100 p-3 rounded-lg mb-4">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-600" />
              <span>{mission.expReward || 0} EXP</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-lg">🪙</span>
              <span>{mission.mesoReward || 0} 메소</span>
            </div>
            {mission.isRepeatable && (
              <Badge className="bg-purple-100 text-purple-700">반복 {mission.completionCount || 0}회</Badge>
            )}
          </div>
        </div>

        {!mission.isCompleted && mission.isStudentCheckable && (
          <div className="space-y-2">
            {mission.isRepeatable ? (
              <Button 
                onClick={() => handleCompleteRepeatableMission(mission.id)}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                완료 체크하기
              </Button>
            ) : (
              <Button 
                onClick={() => handleCompleteRegularMission(mission.id)}
                className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                미션 완료!
              </Button>
            )}
          </div>
        )}

        {mission.isCompleted && (
          <div className="bg-green-100 border border-green-200 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="font-semibold text-green-800">완료!</span>
            </div>
          </div>
        )}

        {!mission.isStudentCheckable && !mission.isCompleted && (
          <div className="bg-yellow-100 border border-yellow-200 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-yellow-700">선생님이 확인하는 미션입니다</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  // 제출 미션 카드 렌더링
  const renderSubmissionMissionCard = (mission: any) => (
    <Card key={mission.id} className={`${
      mission.isCompleted ? 'bg-green-50 border-green-200' : 'bg-cyan-50 border-cyan-200'
    }`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl">📤</div>
            <div>
              <CardTitle className="text-lg text-cyan-900">{mission.title}</CardTitle>
              <p className="text-sm text-cyan-600 mt-1">{mission.description}</p>
            </div>
          </div>
          {mission.isCompleted && <CheckCircle className="w-6 h-6 text-green-500" />}
        </div>
      </CardHeader>
      <CardContent>
        <div className="bg-cyan-100 p-3 rounded-lg mb-4">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-600" />
              <span>{mission.expReward || 0} EXP</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-lg">🪙</span>
              <span>{mission.mesoReward || 0} 메소</span>
            </div>
          </div>
        </div>

        {!mission.isCompleted && (
          <div className="space-y-3">
            {selectedMissionForSubmission === mission.id ? (
              <div className="space-y-4">
                <div>
                  <Label>과제 내용 (글)</Label>
                  <Textarea
                    value={submissionText}
                    onChange={(e) => setSubmissionText(e.target.value)}
                    placeholder="과제 내용을 작성해주세요..."
                    rows={4}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>과제 사진</Label>
                  <div className="mt-2">
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <div className="border-2 border-dashed border-cyan-300 rounded-lg p-4 text-center hover:bg-cyan-50">
                        <Image className="w-8 h-8 text-cyan-500 mx-auto mb-2" />
                        <p className="text-cyan-700">사진 선택하기</p>
                      </div>
                    </label>
                  </div>
                  
                  {submissionImages.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      {submissionImages.map((image, index) => (
                        <div key={index} className="relative">
                          <ImageWithFallback
                            src={image}
                            alt={`과제 사진 ${index + 1}`}
                            className="w-full aspect-square object-cover rounded-lg"
                          />
                          <Button
                            variant="destructive"
                            size="sm"
                            className="absolute top-1 right-1 h-6 w-6 p-0"
                            onClick={() => removeSubmissionImage(index)}
                          >
                            ×
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleSubmitMission(mission.id)}
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                    disabled={!submissionText.trim() && submissionImages.length === 0}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    제출하기
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSelectedMissionForSubmission('');
                      setSubmissionText('');
                      setSubmissionImages([]);
                    }}
                  >
                    취소
                  </Button>
                </div>
              </div>
            ) : (
              <Button 
                onClick={() => setSelectedMissionForSubmission(mission.id)}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
              >
                <FileText className="w-4 h-4 mr-2" />
                과제 제출하기
              </Button>
            )}
          </div>
        )}

        {mission.isCompleted && (
          <div className="bg-green-100 border border-green-200 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="font-semibold text-green-800">제출 완료!</span>
            </div>
            <p className="text-sm text-green-700 mt-1">
              과제를 성공적으로 제출했습니다.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  // 챌린지 미션 카드 렌더링
  const renderChallengeMissionCard = (mission: any) => {
    const currentGoalIndex = mission.currentGoalIndex || 0;
    const completedGoals = mission.completedGoals || [];
    const progressPercentage = mission.goals ? (completedGoals.length / mission.goals.length) * 100 : 0;

    return (
      <Card key={mission.id} className={`${
        mission.isCompleted ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'
      }`}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="text-3xl">🔥</div>
              <div>
                <CardTitle className="text-lg text-orange-900">{mission.title}</CardTitle>
                <p className="text-sm text-orange-600 mt-1">{mission.description}</p>
              </div>
            </div>
            {mission.isCompleted && <CheckCircle className="w-6 h-6 text-green-500" />}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* 진행률 */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-orange-700">진행 상황</span>
                <span className="text-orange-600">{Math.round(progressPercentage)}%</span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
              <p className="text-xs text-orange-600 mt-1">
                {completedGoals.length}/{mission.goals?.length || 0} 목표 완료
              </p>
            </div>

            {/* 목표들 */}
            {mission.goals && (
              <div className="space-y-2">
                {mission.goals.map((goal: any, index: number) => {
                  const isCompleted = completedGoals.includes(goal.id);
                  const isCurrent = index === currentGoalIndex && !mission.isCompleted;
                  
                  return (
                    <div key={goal.id} className={`p-3 rounded-lg border ${
                      isCompleted ? 'bg-green-50 border-green-200' :
                      isCurrent ? 'bg-blue-50 border-blue-200' :
                      'bg-gray-50 border-gray-200'
                    }`}>
                      <div className="flex items-center justify-between">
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
                          {isCompleted && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <div className="text-xs text-gray-600">
                            ✨{goal.expReward} 🪙{goal.mesoReward}
                          </div>
                          {isCurrent && (
                            <Button
                              size="sm"
                              onClick={() => handleCompleteGoal(mission.id, index)}
                              className="bg-gradient-to-r from-orange-400 to-red-400 hover:from-orange-500 hover:to-red-500 text-xs px-2 py-1"
                            >
                              <Target className="w-3 h-3 mr-1" />
                              달성
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {mission.isCompleted && (
              <div className="bg-green-100 border border-green-200 p-3 rounded-lg">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-green-600" />
                  <span className="font-semibold text-green-800">챌린지 완료!</span>
                </div>
                <p className="text-sm text-green-700 mt-1">
                  모든 목표를 달성했습니다! 🎉
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const totalMissions = studentMissions.length;
  const completedCount = studentMissions.filter((m: any) => m.isCompleted).length;

  return (
    <div className="space-y-6">
      {/* 미션 현황 요약 */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">성장 퀘스트 🎯</h2>
              <p className="text-purple-100">
                다양한 미션으로 함께 성장해요!
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 md:gap-4 text-center">
              <div>
                <div className="text-lg md:text-2xl font-bold">{allLearningMissions.length}</div>
                <div className="text-purple-100 text-xs md:text-sm">학습</div>
              </div>
              <div>
                <div className="text-lg md:text-2xl font-bold">{submissionMissions.length}</div>
                <div className="text-purple-100 text-xs md:text-sm">제출</div>
              </div>
              <div>
                <div className="text-lg md:text-2xl font-bold">{challengeMissions.length}</div>
                <div className="text-purple-100 text-xs md:text-sm">챌린지</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 미션 탭 */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="learning" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm px-2 md:px-3">
            <BookOpen className="w-3 h-3 md:w-4 md:h-4" />
            <span className="hidden sm:inline">📚 학습</span>
            <span className="sm:hidden">📚</span>
            <span className="hidden md:inline">({allLearningMissions.length})</span>
          </TabsTrigger>
          <TabsTrigger value="submission" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm px-2 md:px-3">
            <Upload className="w-3 h-3 md:w-4 md:h-4" />
            <span className="hidden sm:inline">📤 제출</span>
            <span className="sm:hidden">📤</span>
            <span className="hidden md:inline">({submissionMissions.length})</span>
          </TabsTrigger>
          <TabsTrigger value="challenge" className="flex items-center gap-1 md:gap-2 text-xs md:text-sm px-2 md:px-3">
            <Zap className="w-3 h-3 md:w-4 md:h-4" />
            <span className="hidden sm:inline">🔥 챌린지</span>
            <span className="sm:hidden">🔥</span>
            <span className="hidden md:inline">({challengeMissions.length})</span>
          </TabsTrigger>
        </TabsList>

        {/* 학습 미션 탭 컨텐츠 */}
        <TabsContent value="learning">
          <div className="space-y-6">
            {learningMissions.length === 0 && completedLearningMissions.length === 0 ? (
              <Card className="bg-white shadow-sm">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-4">📚</div>
                  <p className="text-gray-600 mb-2">아직 할당된 학습 미션이 없어요</p>
                  <p className="text-sm text-gray-500">선생님이 새로운 미션을 준비하고 있을 거예요!</p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* 진행 중인 학습 미션 */}
                {learningMissions.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-blue-800 flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      ⏳ 진행 중인 학습 미션 ({learningMissions.length})
                    </h3>
                    <div className="grid gap-4">
                      {learningMissions.map((mission) => renderLearningMissionCard(mission))}
                    </div>
                  </div>
                )}

                {/* 완료된 학습 미션 */}
                {completedLearningMissions.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-green-800 flex items-center gap-2">
                      <Trophy className="w-5 h-5" />
                      🏆 완료한 학습 미션 ({completedLearningMissions.length})
                    </h3>
                    <div className="grid gap-4">
                      {completedLearningMissions.map((mission) => renderLearningMissionCard(mission))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </TabsContent>

        {/* 제출 미션 탭 컨텐츠 */}
        <TabsContent value="submission">
          <div className="space-y-6">
            {submissionMissions.length === 0 ? (
              <Card className="bg-white shadow-sm">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-4">📤</div>
                  <p className="text-gray-600 mb-2">아직 할당된 제출 미션이 없어요</p>
                  <p className="text-sm text-gray-500">과제 제출이 필요한 미션이 생기면 여기에 표시됩니다!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-cyan-800 flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  📤 제출 미션 ({submissionMissions.length})
                </h3>
                <div className="grid gap-4">
                  {submissionMissions.map((mission) => renderSubmissionMissionCard(mission))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        {/* 챌린지 탭 컨텐츠 */}
        <TabsContent value="challenge">
          <div className="space-y-6">
            {challengeMissions.length === 0 ? (
              <Card className="bg-white shadow-sm">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-4">🔥</div>
                  <p className="text-gray-600 mb-2">아직 할당된 챌린지가 없어요</p>
                  <p className="text-sm text-gray-500">도전적인 미션이 생기면 여기에 표시됩니다!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-orange-800 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  🔥 챌린지 미션 ({challengeMissions.length})
                </h3>
                <div className="grid gap-4">
                  {challengeMissions.map((mission) => renderChallengeMissionCard(mission))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}