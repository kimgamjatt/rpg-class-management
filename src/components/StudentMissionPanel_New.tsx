import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { Avatar, AvatarFallback } from "./ui/avatar";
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
  Award,
  Calendar,
  Heart,
  Palette,
  MessageSquare,
  Crown,
  Sparkles,
  BarChart3,
  TrendingUp
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface StudentMissionPanelProps {
  student: any;
}

export function StudentMissionPanel({ student }: StudentMissionPanelProps) {
  const { students, completeMission, completeRepeatableMission, updateStudentMission, classMissions } = useClass();
  const [activeTab, setActiveTab] = useState("learning");
  const [submissionText, setSubmissionText] = useState<string>('');
  const [submissionImages, setSubmissionImages] = useState<string[]>([]);
  const [selectedMissionForSubmission, setSelectedMissionForSubmission] = useState<string>('');
  const [showCompletedMissions, setShowCompletedMissions] = useState(false);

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

  // 미션 유형별 분류
  const studentClassMissions = studentMissions.filter((mission: any) => mission.title?.includes('💖')); // 학생 개인의 학급 미션
  const realClassMissions = classMissions || []; // 실제 학급 미션 데이터
  
  // 제출 미션은 isStudentCheckable이 false이고 isRepeatable이 false인 완료형 미션으로 판단
  // 또는 title에 '📤'가 포함된 미션
  const submissionMissions = studentMissions.filter((mission: any) => 
    mission.title?.includes('📤') || 
    (mission.type === 'completion' && !mission.isStudentCheckable && !mission.isRepeatable)
  ); // 제출 미션
  
  const allLearningMissions = studentMissions.filter((mission: any) => 
    !mission.title?.includes('💖') && 
    !mission.title?.includes('🔥') &&
    !(mission.title?.includes('📤') || (mission.type === 'completion' && !mission.isStudentCheckable && !mission.isRepeatable))
  ); // 학습 미션 전체 (제출 미션 제외)
  
  const learningMissions = allLearningMissions.filter((mission: any) => !mission.isCompleted); // 진행 중인 학습 미션
  const completedLearningMissions = allLearningMissions.filter((mission: any) => mission.isCompleted); // 완료된 학습 미션
  const challengeMissions = studentMissions.filter((mission: any) => mission.title?.includes('🔥')); // 챌린지

  // 포트폴리오 관련 함수들
  const getGradeInKorean = (grade: string) => {
    switch(grade) {
      case 'high': return '상';
      case 'medium': return '중';
      case 'low': return '하';
      default: return '-';
    }
  };

  // 학습/제출 미션만 카운트하는 함수
  const getCompletedMissionCount = () => {
    return student.personalData.missionHistory.filter((mission: any) => 
      mission.title.includes('📚') || // 학습 미션
      mission.title.includes('📝') || // 제출 미션
      mission.title.includes('✍️') || // 과제 미션
      mission.title.includes('📋') ||  // 과제 관련
      mission.title.includes('📄') ||  // 문서 관련
      mission.title.includes('📤')     // 제출 미션
    ).length;
  };

  // 현재 칭호 개수 계산
  const getTitleCount = () => {
    const titles = ["학생"]; // 기본 칭호
    
    // 레벨 기반 칭호
    if (student.level >= 2) titles.push("성장하는 새싹");
    if (student.level >= 3) titles.push("열정적인 학습자");
    if (student.level >= 5) titles.push("우수한 학생");
    if (student.level >= 10) titles.push("뛰어난 인재");
    
    // 미션 완료 기반 칭호
    const completedMissions = student.personalData.personalStats.totalMissionsCompleted;
    if (completedMissions >= 5) titles.push("미션 마스터");
    if (completedMissions >= 10) titles.push("도전자");
    if (completedMissions >= 20) titles.push("성취의 달인");
    
    // 칭찬카드 기반 칭호
    const praiseCards = student.personalData.praiseCards;
    if (praiseCards.some((card: any) => card.category === "academic")) titles.push("학습왕");
    if (praiseCards.some((card: any) => card.category === "character")) titles.push("모범생");
    if (praiseCards.some((card: any) => card.category === "creativity")) titles.push("창의력왕");
    if (praiseCards.some((card: any) => card.category === "cooperation")) titles.push("협력왕");
    if (praiseCards.some((card: any) => card.category === "leadership")) titles.push("리더십왕");
    
    return [...new Set(titles)].length; // 중복 제거 후 개수 반환
  };

  // 학습 미션 완료 처리 (자가 체크 가능한 미션)
  const handleCompleteRegularMission = (missionId: string) => {
    try {
      const mission = allLearningMissions.find(m => m.id === missionId);
      if (!mission) return;

      // 미션을 완료 상태로 변경
      updateStudentMission(student.id, missionId, { 
        isCompleted: true, 
        completedDate: new Date() 
      });

      // 보상 지급 확인 메시지
      const expReward = mission.expReward || 0;
      const mesoReward = mission.mesoReward || 0;
      const diamondReward = mission.diamondReward || 0;
      
      let rewardMessage = '미션을 완료했습니다! 🎉';
      if (expReward > 0 || mesoReward > 0 || diamondReward > 0) {
        rewardMessage += ` (${expReward > 0 ? `+${expReward} EXP ` : ''}${mesoReward > 0 ? `+${mesoReward} 메소 ` : ''}${diamondReward > 0 ? `+${diamondReward} 다이아` : ''})`;
      }
      
      toast.success(rewardMessage);
    } catch (error) {
      toast.error('미션 완료 처리 중 오류가 발생했습니다.');
      console.error('Mission completion error:', error);
    }
  };

  // 반복 미션 완료 처리
  const handleCompleteRepeatableMission = (missionId: string) => {
    try {
      const mission = allLearningMissions.find(m => m.id === missionId);
      if (!mission) return;

      const newCount = (mission.completionCount || 0) + 1;
      updateStudentMission(student.id, missionId, { 
        completionCount: newCount 
      });

      // 보상 지급 확인 메시지
      const expReward = mission.expReward || 0;
      const mesoReward = mission.mesoReward || 0;
      
      let rewardMessage = '반복 미션을 완료했습니다! 🎉';
      if (expReward > 0 || mesoReward > 0) {
        rewardMessage += ` (${expReward > 0 ? `+${expReward} EXP ` : ''}${mesoReward > 0 ? `+${mesoReward} 메소` : ''})`;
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
      updateStudentMission(student.id, missionId, { 
        isCompleted: true, 
        completedDate: new Date() 
      });
      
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

  // 챌린지 목표 완료 처리
  const handleCompleteGoal = (missionId: string, goalIndex: number) => {
    try {
      const mission = challengeMissions.find(m => m.id === missionId);
      if (!mission || !mission.goals) return;

      const newCompletedGoals = [...(mission.completedGoals || []), mission.goals[goalIndex].id];
      const newCurrentGoalIndex = goalIndex + 1;
      
      const updates: Partial<any> = {
        completedGoals: newCompletedGoals,
        currentGoalIndex: newCurrentGoalIndex
      };

      // 모든 목표를 완료했다면 미션 완료 처리
      if (newCurrentGoalIndex >= mission.goals.length) {
        updates.isCompleted = true;
        updates.completedDate = new Date();
      }

      updateStudentMission(student.id, missionId, updates);
      
      // 보상 지급 (간단화)
      const goal = mission.goals[goalIndex];
      toast.success(`목표 달성! +${goal.expReward} EXP, +${goal.mesoReward} 메소`);
    } catch (error) {
      toast.error('목표 완료 처리 중 오류가 발생했습니다.');
      console.error('Goal completion error:', error);
    }
  };

  // 학급 미션 카드 렌더링
  const renderClassMissionCard = (mission: any) => {
    // 학급 미션의 목표값과 현재 진행 상황 계산
    const targetValue = mission.targetValue || 1000;
    const currentValue = mission.currentValue || 0;
    const progressPercent = Math.min((currentValue / targetValue) * 100, 100);
    
    return (
      <Card key={mission.id} className="bg-pink-50 border-pink-200">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="text-3xl">💖</div>
            <div className="flex-1">
              <CardTitle className="text-lg text-pink-900">{mission.title}</CardTitle>
              <p className="text-sm text-pink-600 mt-1">{mission.description}</p>
            </div>
            {mission.status === 'completed' && (
              <Badge className="bg-green-200 text-green-800">완료</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 학급 목표 및 현황 */}
          <div className="bg-white p-4 rounded-lg border border-pink-200">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-pink-900">🎯 학급 목표</h4>
              <Badge className="bg-pink-200 text-pink-800">
                {Math.round(progressPercent)}% 달성
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-pink-700">
                <span>{mission.targetType === 'exp' ? '목표 경험치' : '목표값'}</span>
                <span>{currentValue.toLocaleString()} / {targetValue.toLocaleString()}</span>
              </div>
              <Progress value={progressPercent} className="h-3" />
              <p className="text-xs text-pink-600">
                {mission.targetType === 'exp' ? '학급 전체 경험치 목표입니다!' : mission.description}
              </p>
            </div>
          </div>

          {/* 보상 정보 */}
          <div className="bg-pink-100 p-3 rounded-lg">
            <h5 className="font-semibold text-pink-800 mb-2">🎁 달성 시 보상</h5>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-600" />
                <span>{mission.reward?.exp || 0} EXP</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-lg">🪙</span>
                <span>{mission.reward?.meso || 0} 메소</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-lg">💎</span>
                <span>{mission.reward?.diamond || 0} 다이아</span>
              </div>
            </div>
          </div>

          {/* 학급 참여 현황 */}
          <div className="bg-white p-3 border border-pink-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-pink-600" />
              <span className="text-sm font-semibold text-pink-700">학급 참여 현황</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="text-center p-2 bg-pink-50 rounded">
                <div className="font-bold text-pink-800">{students.length}</div>
                <div className="text-pink-600">전체 인원</div>
              </div>
              <div className="text-center p-2 bg-pink-50 rounded">
                <div className="font-bold text-pink-800">
                  {students.filter(s => (s.experience || 0) > 0).length}
                </div>
                <div className="text-pink-600">참여 인원</div>
              </div>
            </div>
          </div>

          {/* 미션 기간 */}
          {mission.period && (
            <div className="bg-white p-3 border border-pink-200 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4 text-pink-600" />
                <span className="text-sm font-semibold text-pink-700">미션 기간</span>
              </div>
              <p className="text-xs text-pink-600">
                {mission.period.start} ~ {mission.period.end}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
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
            <div className="grid grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{realClassMissions.length}</div>
                <div className="text-purple-100 text-sm">학급</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{allLearningMissions.length}</div>
                <div className="text-purple-100 text-sm">학습</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{submissionMissions.length}</div>
                <div className="text-purple-100 text-sm">제출</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{challengeMissions.length}</div>
                <div className="text-purple-100 text-sm">챌린지</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 미션 탭 */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="class" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            💖 학급 미션 ({realClassMissions.length})
          </TabsTrigger>
          <TabsTrigger value="learning" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            📚 학습 미션 ({allLearningMissions.length})
          </TabsTrigger>
          <TabsTrigger value="submission" className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            📤 제출 미션 ({submissionMissions.length})
          </TabsTrigger>
          <TabsTrigger value="challenge" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            🔥 챌린지 ({challengeMissions.length})
          </TabsTrigger>
        </TabsList>

        {/* 학급 미션 탭 */}
        <TabsContent value="class">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-pink-900 flex items-center gap-2">
                <Users className="w-5 h-5" />
                학급 미션 ({realClassMissions.length})
              </h3>
            </div>
            
            {realClassMissions.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {realClassMissions.map(renderClassMissionCard)}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">아직 학급 미션이 없습니다</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* 학습 미션 탭 */}
        <TabsContent value="learning">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-blue-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                {showCompletedMissions ? '완료한 학습 미션' : '진행 중인 학습 미션'} 
                ({showCompletedMissions ? completedLearningMissions.length : learningMissions.length})
              </h3>
              <div className="flex gap-2">
                {completedLearningMissions.length > 0 && (
                  <Button
                    variant={showCompletedMissions ? "default" : "outline"}
                    onClick={() => setShowCompletedMissions(!showCompletedMissions)}
                    className="text-sm"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    {showCompletedMissions ? '진행 중 미션 보기' : '완료 미션 보기'}
                  </Button>
                )}
              </div>
            </div>
            
            {showCompletedMissions ? (
              completedLearningMissions.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {completedLearningMissions.map(renderLearningMissionCard)}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">완료한 학습 미션이 없습니다</p>
                  </CardContent>
                </Card>
              )
            ) : (
              learningMissions.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {learningMissions.map(renderLearningMissionCard)}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">진행 중인 학습 미션이 없습니다</p>
                  </CardContent>
                </Card>
              )
            )}
          </div>
        </TabsContent>

        {/* 제출 미션 탭 */}
        <TabsContent value="submission">
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-cyan-900 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              제출 미션 ({submissionMissions.length})
            </h3>
            
            {submissionMissions.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {submissionMissions.map(renderSubmissionMissionCard)}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Upload className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">제출할 미션이 없습니다</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* 챌린지 탭 */}
        <TabsContent value="challenge">
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-orange-900 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              챌린지 ({challengeMissions.length})
            </h3>
            
            {challengeMissions.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {challengeMissions.map(renderChallengeMissionCard)}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Zap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">도전할 챌린지가 없습니다</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* 나의 포트폴리오 섹션 */}
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-800">
            <FileText className="w-5 h-5" />
            📋 나의 성장 포트폴리오
          </CardTitle>
          <p className="text-indigo-600 text-sm">
            나의 성장 과정과 성취를 한눈에 볼 수 있어요! ✨
          </p>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="summary" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-indigo-100">
              <TabsTrigger value="summary" className="data-[state=active]:bg-indigo-200">성장 요약</TabsTrigger>
              <TabsTrigger value="missions" className="data-[state=active]:bg-indigo-200">미션 기록</TabsTrigger>
              <TabsTrigger value="analytics" className="data-[state=active]:bg-indigo-200">종합 분석</TabsTrigger>
            </TabsList>

            {/* 성장 요약 탭 */}
            <TabsContent value="summary" className="space-y-6 mt-4">
              {/* 포트폴리오 커버 */}
              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-6 mb-6">
                  <Avatar className="w-20 h-20 bg-indigo-200">
                    <AvatarFallback className="text-indigo-700 text-2xl font-bold">
                      {student.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="text-center">
                    <h3 className="text-xl font-bold text-indigo-900 mb-2">{student.name}</h3>
                    <div className="flex items-center justify-center gap-3 text-indigo-700">
                      <Badge className="bg-indigo-200 text-indigo-800 py-1 px-3">
                        {student.number}번
                      </Badge>
                      <Badge className="bg-gradient-to-r from-yellow-100 to-orange-100 text-orange-800 py-1 px-3">
                        Level {student.level}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* 통계 섹션 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div className="p-4 bg-white rounded-lg border border-indigo-200">
                    <Trophy className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                    <div className="text-sm text-indigo-600">완료 미션</div>
                    <div className="font-semibold text-indigo-800">
                      {getCompletedMissionCount()}개
                    </div>
                  </div>
                  
                  <div className="p-4 bg-white rounded-lg border border-indigo-200">
                    <Star className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                    <div className="text-sm text-indigo-600">칭찬카드</div>
                    <div className="font-semibold text-indigo-800">
                      {student.personalData.personalStats.praiseCardsReceived}장
                    </div>
                  </div>
                  
                  <div className="p-4 bg-white rounded-lg border border-indigo-200">
                    <Crown className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                    <div className="text-sm text-indigo-600">얻은 칭호</div>
                    <div className="font-semibold text-indigo-800">
                      {getTitleCount()}개
                    </div>
                  </div>
                </div>
              </div>

              {/* 핵심 성과 */}
              <Card className="bg-white shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-indigo-800">
                    <Sparkles className="w-5 h-5" />
                    핵심 성과 요약
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="text-2xl mb-2">📈</div>
                      <div className="text-sm text-blue-600">현재 레벨</div>
                      <div className="text-2xl font-bold text-blue-800">{student.level}</div>
                    </div>
                    
                    <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-2xl mb-2">🎯</div>
                      <div className="text-sm text-green-600">완료 미션</div>
                      <div className="text-2xl font-bold text-green-800">
                        {getCompletedMissionCount()}
                      </div>
                    </div>
                    
                    <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="text-2xl mb-2">⭐</div>
                      <div className="text-sm text-yellow-600">레벨업 횟수</div>
                      <div className="text-2xl font-bold text-yellow-800">
                        {student.personalData.personalStats.levelUpCount}
                      </div>
                    </div>
                    
                    <div className="text-center p-4 bg-pink-50 rounded-lg border border-pink-200">
                      <div className="text-2xl mb-2">💖</div>
                      <div className="text-sm text-pink-600">칭찬카드</div>
                      <div className="text-2xl font-bold text-pink-800">
                        {student.personalData.personalStats.praiseCardsReceived}
                      </div>
                    </div>
                  </div>

                  {/* 성장 그래프 */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-indigo-800 mb-3">레벨 진행률</h4>
                    <div className="bg-indigo-50 p-4 rounded-lg">
                      <div className="flex justify-between text-sm text-indigo-600 mb-2">
                        <span>Level {student.level}</span>
                        <span>{student.experience} / {student.experienceToNext} EXP</span>
                      </div>
                      <Progress 
                        value={(student.experience / student.experienceToNext) * 100} 
                        className="h-4 bg-indigo-200"
                      />
                    </div>
                  </div>

                  {/* 개인 정보 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-indigo-800 mb-3">개인 정보</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-indigo-600">학번:</span>
                          <span className="text-indigo-800 font-medium">{student.number}번</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-indigo-600">현재 직업:</span>
                          <span className="text-indigo-800 font-medium">{student.job}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-indigo-600">보유 메소:</span>
                          <span className="text-indigo-800 font-medium">{student.meso.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-indigo-600">보유 다이아:</span>
                          <span className="text-indigo-800 font-medium">{student.diamond.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-indigo-800 mb-3">개인 설정</h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-indigo-600">좌우명:</span>
                          <p className="text-indigo-800 font-medium mt-1">
                            "{student.personalData.preferences.motto || "설정되지 않음"}"
                          </p>
                        </div>
                        <div>
                          <span className="text-indigo-600">목표:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {student.personalData.preferences.goals?.map((goal: string, index: number) => (
                              <Badge key={index} className="bg-indigo-100 text-indigo-700 text-xs">
                                {goal}
                              </Badge>
                            )) || <span className="text-gray-500 text-xs">설정되지 않음</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* 미션 기록 탭 */}
            <TabsContent value="missions" className="space-y-6 mt-4">
              <Card className="bg-white shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-indigo-800">
                    <Target className="w-5 h-5" />
                    나의 미션 완료 기록
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {student.personalData.missionHistory.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      완료한 미션이 없습니다.
                    </div>
                  ) : (
                    <ScrollArea className="h-80">
                      <div className="space-y-4">
                        {student.personalData.missionHistory
                          .sort((a: any, b: any) => (b.completedDate?.getTime() || 0) - (a.completedDate?.getTime() || 0))
                          .map((mission: any, index: number) => (
                            <div key={index} className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <h4 className="font-semibold text-indigo-800">{mission.title}</h4>
                                  <p className="text-sm text-indigo-600 mt-1">{mission.description}</p>
                                </div>
                                {mission.gradeLevel && (
                                  <Badge className="bg-indigo-200 text-indigo-800">
                                    {getGradeInKorean(mission.gradeLevel)}등급
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-4 text-indigo-600">
                                  <span>📅 {mission.completedDate?.toLocaleDateString()}</span>
                                  <span>🎯 {mission.type === 'completion' ? '완료형' : '평가형'}</span>
                                </div>
                                <div className="flex items-center gap-3 text-indigo-700">
                                  <span>✨ +{mission.expReward} EXP</span>
                                  <span>💰 +{mission.mesoReward || 0} 메소</span>
                                  {mission.diamondReward && mission.diamondReward > 0 && (
                                    <span>💎 +{mission.diamondReward} 다이아</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* 종합 분석 탭 */}
            <TabsContent value="analytics" className="space-y-6 mt-4">
              <Card className="bg-white shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-indigo-800">
                    <BarChart3 className="w-5 h-5" />
                    학습 패턴 분석
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <BarChart3 className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                      <div className="text-xl font-bold text-blue-800">
                        {student.personalData.personalStats.totalExpEarned.toLocaleString()}
                      </div>
                      <div className="text-sm text-blue-600">총 획득 경험치</div>
                    </div>

                    <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="text-2xl mb-2">💰</div>
                      <div className="text-xl font-bold text-yellow-800">
                        {student.personalData.personalStats.totalMesoEarned.toLocaleString()}
                      </div>
                      <div className="text-sm text-yellow-600">총 획득 메소</div>
                    </div>

                    <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <div className="text-2xl mb-2">💎</div>
                      <div className="text-xl font-bold text-purple-800">
                        {student.personalData.personalStats.totalDiamondEarned.toLocaleString()}
                      </div>
                      <div className="text-sm text-purple-600">총 획득 다이아</div>
                    </div>

                    <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                      <Calendar className="w-8 h-8 text-green-600 mx-auto mb-2" />
                      <div className="text-xl font-bold text-green-800">
                        {student.personalData.personalStats.perfectAttendanceDays}
                      </div>
                      <div className="text-sm text-green-600">완벽 출석일</div>
                    </div>
                  </div>

                  {/* 활동 요약 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <span className="text-blue-700">제출한 과제</span>
                        <span className="font-bold text-blue-800">
                          {student.personalData.personalStats.submissionsCount}개
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <span className="text-green-700">완료한 전체 미션</span>
                        <span className="font-bold text-green-800">
                          {student.personalData.personalStats.totalMissionsCompleted}개
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                        <span className="text-yellow-700">레벨업 횟수</span>
                        <span className="font-bold text-yellow-800">
                          {student.personalData.personalStats.levelUpCount}회
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                        <span className="text-pink-700">받은 칭찬카드</span>
                        <span className="font-bold text-pink-800">
                          {student.personalData.personalStats.praiseCardsReceived}장
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                        <span className="text-purple-700">현재 진행 미션</span>
                        <span className="font-bold text-purple-800">
                          {student.missions.filter((m: any) => !m.isCompleted).length}개
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
                        <span className="text-indigo-700">보유 칭호</span>
                        <span className="font-bold text-indigo-800">
                          {getTitleCount()}개
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}