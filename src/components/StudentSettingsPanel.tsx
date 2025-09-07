import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";

import { 
  Settings,
  User,
  Target,
  Heart,
  Trophy,
  Save,
  Plus,
  X,
  Eye,
  EyeOff,
  Crown,
  Check,
  Star
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface StudentSettingsPanelProps {
  student: any;
}

export function StudentSettingsPanel({ student }: StudentSettingsPanelProps) {
  const { updateStudent, updateSelectedTitles } = useClass();
  
  // 폼 상태
  const [motto, setMotto] = useState(student?.personalData?.preferences?.motto || "");
  const [goals, setGoals] = useState(student?.personalData?.preferences?.goals || []);
  const [newGoal, setNewGoal] = useState("");
  const [favoriteSubject, setFavoriteSubject] = useState(student?.personalData?.preferences?.favoriteSubject || "");
  const [dreamJob, setDreamJob] = useState(student?.personalData?.preferences?.dreamJob || "");
  const [aboutMe, setAboutMe] = useState(student?.personalData?.preferences?.aboutMe || "");
  
  // 비밀 정보 표시 상태
  const [showSecretInfo, setShowSecretInfo] = useState(false);
  
  // 칭호 선택 상태
  const [selectedTitleIds, setSelectedTitleIds] = useState<string[]>(
    student?.personalData?.selectedTitles || []
  );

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

  // personalData 안전성 체크
  const personalData = student.personalData || {};
  const preferences = personalData.preferences || {};
  const titles = personalData.titles || [];
  const personalStats = personalData.personalStats || {};

  // 목표 추가
  const addGoal = () => {
    if (newGoal.trim() && goals.length < 5) {
      setGoals([...goals, newGoal.trim()]);
      setNewGoal("");
    }
  };

  // 목표 삭제
  const removeGoal = (index: number) => {
    setGoals(goals.filter((_, i) => i !== index));
  };

  // 칭호 선택/해제
  const toggleTitleSelection = (titleId: string) => {
    setSelectedTitleIds(prev => {
      const isCurrentlySelected = prev.includes(titleId);
      
      if (isCurrentlySelected) {
        // 선택 해제
        return prev.filter(id => id !== titleId);
      } else {
        // 선택 추가 (최대 2개)
        if (prev.length >= 2) {
          toast.warning("최대 2개의 칭호만 선택할 수 있습니다!");
          return prev;
        }
        return [...prev, titleId];
      }
    });
  };

  // 칭호 설정 저장
  const handleSaveTitles = () => {
    updateSelectedTitles(student.id, selectedTitleIds);
    toast.success("선택된 칭호가 저장되었습니다! 🏆");
  };

  // 설정 저장
  const handleSaveSettings = () => {
    try {
      const updatedPreferences = {
        motto,
        goals,
        favoriteSubject,
        dreamJob,
        aboutMe
      };

      updateStudent(student.id, {
        personalData: {
          ...personalData,
          preferences: {
            ...preferences,
            ...updatedPreferences
          }
        }
      });

      toast.success("설정이 저장되었습니다! 🎉");
    } catch (error) {
      toast.error("설정 저장 중 오류가 발생했습니다.");
      console.error("Settings save error:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">개인 설정</h1>
            <p className="text-indigo-100">나만의 프로필을 꾸며보세요!</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-5 bg-indigo-100">
          <TabsTrigger value="profile" className="data-[state=active]:bg-indigo-200">기본정보</TabsTrigger>
          <TabsTrigger value="goals" className="data-[state=active]:bg-indigo-200">목표</TabsTrigger>
          <TabsTrigger value="titles" className="data-[state=active]:bg-indigo-200">칭호</TabsTrigger>
          <TabsTrigger value="preferences" className="data-[state=active]:bg-indigo-200">취향</TabsTrigger>
          <TabsTrigger value="privacy" className="data-[state=active]:bg-indigo-200">정보</TabsTrigger>
        </TabsList>

        {/* 프로필 설정 탭 */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <User className="w-5 h-5" />
                기본 정보
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 기본 정보 표시 */}
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-indigo-200 to-purple-200 p-1">
                  <div className="w-full h-full rounded-full overflow-hidden bg-white p-1">
                    <Avatar className="w-full h-full">
                      <AvatarFallback className="text-indigo-700 text-xl font-bold">
                        {student.name?.charAt(0) || '?'}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>
                <div className="flex-1">
                  <Label>학생 이름</Label>
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg border">
                    <span className="text-gray-800 font-medium">{student.name || '이름 없음'}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    학생 이름은 변경할 수 없습니다
                  </p>
                </div>
              </div>

              {/* 좌우명 설정 */}
              <div>
                <Label>나의 좌우명</Label>
                <Textarea
                  value={motto}
                  onChange={(e) => setMotto(e.target.value)}
                  placeholder="나를 대표하는 좌우명이나 인생 철학을 적어보세요"
                  rows={3}
                  className="mt-2"
                  maxLength={200}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {motto.length}/200자
                </p>
              </div>

              {/* 자기소개 */}
              <div>
                <Label>자기소개</Label>
                <Textarea
                  value={aboutMe}
                  onChange={(e) => setAboutMe(e.target.value)}
                  placeholder="자신에 대해 간단히 소개해주세요"
                  rows={4}
                  className="mt-2"
                  maxLength={300}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {aboutMe.length}/300자
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 목표 설정 탭 */}
        <TabsContent value="goals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Target className="w-5 h-5" />
                나의 목표
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 목표 추가 입력 */}
              <div className="flex gap-3">
                <Input
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  placeholder="새로운 목표를 입력하세요"
                  maxLength={50}
                  onKeyPress={(e) => e.key === 'Enter' && addGoal()}
                />
                <Button
                  onClick={addGoal}
                  disabled={!newGoal.trim() || goals.length >= 5}
                  className="bg-indigo-500 hover:bg-indigo-600"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                최대 5개까지 목표를 설정할 수 있습니다
              </p>

              {/* 현재 목표 목록 */}
              <div className="space-y-3">
                {goals.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p>아직 설정된 목표가 없습니다</p>
                    <p className="text-sm">위에서 목표를 추가해보세요!</p>
                  </div>
                ) : (
                  goals.map((goal, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-indigo-200 text-indigo-800">
                          {index + 1}
                        </Badge>
                        <span className="text-indigo-900 font-medium">{goal}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeGoal(index)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 칭호 선택 탭 */}
        <TabsContent value="titles" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Crown className="w-5 h-5" />
                칭호 선택
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gradient-to-r from-amber-100 to-orange-100 rounded-lg p-4 border border-amber-200">
                <div className="flex items-center gap-2 text-amber-800 font-semibold mb-2">
                  <Star className="w-5 h-5" />
                  칭호 선택 안내
                </div>
                <p className="text-amber-700 text-sm">
                  획득한 칭호 중에서 최대 2개까지 선택하여 다른 친구들에게 보여줄 수 있습니다.
                  선택한 칭호는 학급 목록에서 내 이름 아래에 표시됩니다!
                </p>
              </div>

              {/* 현재 선택된 칭호 */}
              {selectedTitleIds.length > 0 && (
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                  <h4 className="font-semibold text-purple-800 mb-3">
                    현재 선택된 칭호 ({selectedTitleIds.length}/2)
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTitleIds.map(titleId => {
                      const titleData = titles.find(t => t.titleId === titleId);
                      if (!titleData || !titleData.title) return null;
                      
                      return (
                        <div 
                          key={titleId}
                          className="flex items-center gap-2 bg-white rounded-full px-3 py-2 border border-purple-300"
                        >
                          <span className="text-lg">{titleData.title?.emoji || '🏆'}</span>
                          <span className="font-medium text-purple-800">
                            {titleData.title?.name || '알 수 없는 칭호'}
                          </span>
                          <button
                            onClick={() => toggleTitleSelection(titleId)}
                            className="ml-1 text-purple-600 hover:text-purple-800"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <Button
                    onClick={handleSaveTitles}
                    className="w-full mt-4 bg-purple-600 hover:bg-purple-700"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    칭호 선택 저장하기
                  </Button>
                </div>
              )}

              {/* 획득한 칭호 목록 */}
              <div>
                <h4 className="font-semibold text-indigo-800 mb-3">
                  획득한 칭호 ({titles?.length || 0}개)
                </h4>
                
                {!titles || titles.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Crown className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p>아직 획득한 칭호가 없습니다</p>
                    <p className="text-sm">미션을 완료하고 칭호를 획득해보세요!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {titles.map((titleData, index) => {
                      const isSelected = selectedTitleIds.includes(titleData.titleId);
                      const rarityColors = {
                        common: "bg-gray-100 border-gray-300 text-gray-800",
                        rare: "bg-blue-100 border-blue-300 text-blue-800",
                        epic: "bg-purple-100 border-purple-300 text-purple-800",
                        legendary: "bg-yellow-100 border-yellow-300 text-yellow-800"
                      };
                      
                      return (
                        <div
                          key={`${titleData.titleId}-${index}`}
                          onClick={() => toggleTitleSelection(titleData.titleId)}
                          className={`
                            p-4 rounded-lg border-2 cursor-pointer transition-all duration-200
                            ${isSelected 
                              ? 'bg-purple-100 border-purple-400 ring-2 ring-purple-300' 
                              : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            }
                          `}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <span className="text-2xl">{titleData.title?.emoji || '🏆'}</span>
                                <div>
                                  <div className="font-semibold text-gray-800">
                                    {titleData.title?.name || '알 수 없는 칭호'}
                                  </div>
                                  <Badge 
                                    className={`text-xs ${rarityColors[titleData.title?.rarity] || rarityColors.common}`}
                                  >
                                    {titleData.title?.rarity || 'common'}
                                  </Badge>
                                </div>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">
                                {titleData.title?.description || '설명이 없습니다'}
                              </p>
                              <div className="text-xs text-gray-500">
                                획득일: {new Date(titleData.awardedDate).toLocaleDateString()}
                              </div>
                              {titleData.reason && (
                                <div className="text-xs text-gray-500">
                                  획득 사유: {titleData.reason}
                                </div>
                              )}
                            </div>
                            
                            {isSelected && (
                              <div className="flex-shrink-0">
                                <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center">
                                  <Check className="w-4 h-4 text-white" />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 취향 설정 탭 */}
        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Heart className="w-5 h-5" />
                취향 설정
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 좋아하는 과목 */}
              <div>
                <Label>좋아하는 과목</Label>
                <Input
                  value={favoriteSubject}
                  onChange={(e) => setFavoriteSubject(e.target.value)}
                  placeholder="좋아하는 과목을 입력하세요"
                  className="mt-2"
                />
              </div>

              {/* 장래희망 */}
              <div>
                <Label>장래희망</Label>
                <Input
                  value={dreamJob}
                  onChange={(e) => setDreamJob(e.target.value)}
                  placeholder="미래에 되고 싶은 직업을 입력하세요"
                  className="mt-2"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 개인 정보 탭 */}
        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-indigo-800">
                <Trophy className="w-5 h-5" />
                내 정보 확인
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 기본 정보 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">이름</div>
                  <div className="font-medium text-gray-900">{student.name || '이름 없음'}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">학번</div>
                  <div className="font-medium text-gray-900">{student.number || 0}번</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">현재 레벨</div>
                  <div className="font-medium text-gray-900">Level {student.level || 1}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">직업</div>
                  <div className="font-medium text-gray-900">{student.job || '모험가'}</div>
                </div>
              </div>

              {/* 보안 정보 표시 토글 */}
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-blue-900">상세 통계 정보</h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSecretInfo(!showSecretInfo)}
                    className="text-blue-700 border-blue-200 hover:bg-blue-100"
                  >
                    {showSecretInfo ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                    {showSecretInfo ? '숨기기' : '보기'}
                  </Button>
                </div>

                {showSecretInfo && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="p-3 bg-white rounded border border-blue-200">
                      <div className="text-blue-600">총 획득 경험치</div>
                      <div className="font-bold text-blue-900">
                        {(personalStats.totalExpEarned || 0).toLocaleString()} EXP
                      </div>
                    </div>
                    <div className="p-3 bg-white rounded border border-blue-200">
                      <div className="text-blue-600">총 획득 메소</div>
                      <div className="font-bold text-blue-900">
                        {(personalStats.totalMesoEarned || 0).toLocaleString()} 메소
                      </div>
                    </div>
                    <div className="p-3 bg-white rounded border border-blue-200">
                      <div className="text-blue-600">완료한 미션</div>
                      <div className="font-bold text-blue-900">
                        {personalStats.totalMissionsCompleted || 0}개
                      </div>
                    </div>
                    <div className="p-3 bg-white rounded border border-blue-200">
                      <div className="text-blue-600">레벨업 횟수</div>
                      <div className="font-bold text-blue-900">
                        {personalStats.levelUpCount || 0}회
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 저장 버튼 */}
      <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 border-0">
        <CardContent className="p-6">
          <Button
            onClick={handleSaveSettings}
            className="w-full bg-white hover:bg-gray-100 text-indigo-700 font-semibold py-3"
          >
            <Save className="w-5 h-5 mr-2" />
            설정 저장하기
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}