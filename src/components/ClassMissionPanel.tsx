import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Input } from "./ui/input";
import { Target, Users, Heart, Star, Plus, Trophy, Edit, Trash2, Check, X } from "lucide-react";

export function ClassMissionPanel() {
  const { students } = useClass();
  const [newMissionTitle, setNewMissionTitle] = useState("");
  const [newMissionReward, setNewMissionReward] = useState("");
  const [editingMissionId, setEditingMissionId] = useState<number | null>(null);
  const [editingMissionTitle, setEditingMissionTitle] = useState("");
  const [editingMissionReward, setEditingMissionReward] = useState("");

  // 기본 통계
  const totalStudents = students.length;
  const totalMissions = students.reduce((sum, student) => sum + student.missions.length, 0);
  const completedMissions = students.reduce((sum, student) => sum + student.missions.filter(m => m.isCompleted).length, 0);
  const completionRate = totalMissions > 0 ? (completedMissions / totalMissions) * 100 : 0;

  // 학급 포인트 상태
  const [currentClassPoints, setCurrentClassPoints] = useState(0);

  // 등록된 미션 상태
  const [registeredMissions, setRegisteredMissions] = useState([
    {
      id: 1,
      title: "불닭이 레벨업",
      points: 1000,
      status: "ongoing",
      date: "",
      isCompleted: false
    }
  ]);

  // 학급 미션 데이터 (동적 계산) - registeredMissions 정의 후 계산
  // 진행중인 미션들 중 다음 목표 찾기
  const ongoingMissions = registeredMissions.filter(mission => !mission.isCompleted);
  const nextMission = ongoingMissions.length > 0 
    ? ongoingMissions.reduce((min, mission) => 
        currentClassPoints < mission.points && mission.points < min.points ? mission : min,
        ongoingMissions.find(m => currentClassPoints < m.points) || ongoingMissions[0]
      )
    : null;
  
  const classMissionGoal = nextMission ? nextMission.points : 0;
  const classMissionProgress = classMissionGoal > 0 ? (currentClassPoints / classMissionGoal) * 100 : 0;
  const classMissionReward = nextMission ? nextMission.title : "";

  // 미션 추가 함수
  const addMission = () => {
    if (newMissionTitle.trim() && newMissionReward.trim()) {
      const newMission = {
        id: Date.now(),
        title: newMissionTitle,
        points: parseInt(newMissionReward) || 0,
        status: "ongoing",
        date: "",
        isCompleted: false
      };
      setRegisteredMissions([...registeredMissions, newMission]);
      setNewMissionTitle("");
      setNewMissionReward("");
    }
  };

  // 미션 달성 상태 토글
  const toggleMissionCompletion = (id: number) => {
    setRegisteredMissions(registeredMissions.map(mission =>
      mission.id === id
        ? {
            ...mission,
            isCompleted: !mission.isCompleted,
            status: !mission.isCompleted ? "completed" : "ongoing",
            date: !mission.isCompleted ? `(${new Date().toLocaleDateString('ko-KR', { 
              year: 'numeric', 
              month: '2-digit', 
              day: '2-digit' 
            }).replace(/\. /g, '.').replace(/\.$/, '')})` : ""
          }
        : mission
    ));
  };

  // 미션 수정 시작
  const startEditMission = (mission: any) => {
    setEditingMissionId(mission.id);
    setEditingMissionTitle(mission.title);
    setEditingMissionReward(mission.points.toString());
  };

  // 미션 수정 저장
  const saveMissionEdit = () => {
    if (editingMissionId && editingMissionTitle.trim() && editingMissionReward.trim()) {
      setRegisteredMissions(registeredMissions.map(mission =>
        mission.id === editingMissionId
          ? { ...mission, title: editingMissionTitle, points: parseInt(editingMissionReward) || 0 }
          : mission
      ));
      setEditingMissionId(null);
      setEditingMissionTitle("");
      setEditingMissionReward("");
    }
  };

  // 미션 수정 취소
  const cancelMissionEdit = () => {
    setEditingMissionId(null);
    setEditingMissionTitle("");
    setEditingMissionReward("");
  };

  // 미션 삭제
  const deleteMission = (id: number) => {
    if (confirm('정말로 이 미션을 삭제하시겠습니까?')) {
      setRegisteredMissions(registeredMissions.filter(mission => mission.id !== id));
    }
  };

  // 학급 포인트 부여
  const addClassPoints = (points: number) => {
    setCurrentClassPoints(prev => prev + points);
  };

  return (
    <div className="space-y-6">
      {/* 헤더 영역 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Target className="w-6 h-6 text-blue-600" />
          <h1 className="text-blue-800 text-center font-semibold text-xl">
            🎯 학급 미션
          </h1>
          <Target className="w-6 h-6 text-blue-600" />
        </div>
        <p className="text-blue-700 text-center font-medium">
          함께 달성하는 학급 목표로 더 큰 성취감을 느껴보세요! ✨
        </p>
      </div>

      {/* 학급 현황 요약 */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-pink-50 to-pink-100 border-pink-200">
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 text-pink-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-pink-800">{totalStudents}</div>
            <div className="text-sm text-pink-600">우리 반 친구들</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 text-center">
            <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-800">{totalMissions}</div>
            <div className="text-sm text-blue-600">전체 미션</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 text-center">
            <Star className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-800">{completedMissions}</div>
            <div className="text-sm text-green-600">완료한 미션</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="p-4 text-center">
            <Heart className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-yellow-800">{Math.round(completionRate)}%</div>
            <div className="text-sm text-yellow-600">달성률</div>
          </CardContent>
        </Card>
      </div>

      {/* 학급 미션 현황 */}
      {nextMission && (
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-blue-800">
              🎯 현재 진행 중인 학급 미션
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-blue-600 text-white px-3 py-1 rounded">
                    {Math.round(classMissionProgress)}%
                  </Badge>
                  <span className="text-sm text-gray-600">
                    다음 목표: {classMissionGoal.toLocaleString()}점 - {classMissionReward}
                  </span>
                </div>
                <div className="w-60">
                  <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded-lg">
                    {Math.round(classMissionProgress)}% 달성
                  </Button>
                </div>
              </div>
              <div className="text-right">
                <div className="text-blue-600 font-semibold mb-1">전체 학급: {currentClassPoints.toLocaleString()} 점</div>
                <div className="text-sm text-gray-600">{currentClassPoints.toLocaleString()} / {classMissionGoal.toLocaleString()} 점</div>
              </div>
            </div>
            <Progress value={classMissionProgress} className="h-4 bg-gray-200 rounded-full" />
          </CardContent>
        </Card>
      )}
      
      {!nextMission && ongoingMissions.length === 0 && registeredMissions.length === 0 && (
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-blue-800">
              🎯 학급 미션 현황
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">
                <Target className="w-12 h-12 mx-auto mb-3" />
              </div>
              <p className="text-gray-600">등록된 미션이 없습니다</p>
              <p className="text-sm text-gray-500">아래에서 새로운 미션을 등록해보세요!</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 학급 미션 관리 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-gray-800">
            ⚙️ 학급 미션 관리
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* 새 미션 추가 */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-3">새 미션 추가</h3>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs text-gray-600 mb-1">목표 포인트</label>
                <Input
                  placeholder="1000"
                  value={newMissionReward}
                  onChange={(e) => setNewMissionReward(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-gray-600 mb-1">보상 내용</label>
                <Input
                  placeholder="피자 파티"
                  value={newMissionTitle}
                  onChange={(e) => setNewMissionTitle(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="self-end">
                <Button 
                  onClick={addMission}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6"
                >
                  미션 등록
                </Button>
              </div>
            </div>
          </div>

          {/* 학급 포인트 부여 버튼 */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-3">학급 포인트 부여</h3>
            <div className="flex gap-2">
              <Button
                onClick={() => addClassPoints(100)}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2"
              >
                +100점
              </Button>
              <Button
                onClick={() => addClassPoints(200)}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2"
              >
                +200점
              </Button>
              <Button
                onClick={() => addClassPoints(500)}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2"
              >
                +500점
              </Button>
              <Button
                onClick={() => addClassPoints(1000)}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2"
              >
                +1000점
              </Button>
            </div>
          </div>

          {/* 등록된 미션 */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">등록된 미션</h3>
            <div className="space-y-3">
              {registeredMissions.map((mission) => (
                <div 
                  key={mission.id} 
                  className={`p-4 rounded-lg border ${
                    mission.isCompleted 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-white border-gray-200'
                  }`}
                >
                  {editingMissionId === mission.id ? (
                    // 수정 모드
                    <div className="flex items-center gap-3">
                      <Input
                        value={editingMissionReward}
                        onChange={(e) => setEditingMissionReward(e.target.value)}
                        placeholder="포인트"
                        className="w-24"
                      />
                      <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                        포인트
                      </Badge>
                      <Input
                        value={editingMissionTitle}
                        onChange={(e) => setEditingMissionTitle(e.target.value)}
                        placeholder="미션 제목"
                        className="flex-1"
                      />
                      <Button 
                        onClick={saveMissionEdit}
                        size="sm" 
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button 
                        onClick={cancelMissionEdit}
                        variant="ghost" 
                        size="sm"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    // 일반 모드
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-lg font-semibold text-blue-600">
                          {mission.points.toLocaleString()}
                        </div>
                        <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                          포인트
                        </Badge>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-800">{mission.title}</span>
                          {mission.date && (
                            <span className="text-xs text-gray-500">{mission.date}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => toggleMissionCompletion(mission.id)}
                          className={`px-3 py-1 text-xs ${
                            mission.isCompleted
                              ? 'bg-green-100 text-green-700 border-green-200'
                              : 'bg-blue-100 text-blue-700 border-blue-200'
                          }`}
                          variant="outline"
                        >
                          {mission.isCompleted ? '✓ 달성 완료' : '진행중'}
                        </Button>
                        <Button 
                          onClick={() => startEditMission(mission)}
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="w-4 h-4 text-gray-500" />
                        </Button>
                        <Button 
                          onClick={() => deleteMission(mission.id)}
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 하단 통계 카드 */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-white shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-1">학급 미션 현황</h3>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-gray-900">
                    {registeredMissions.filter(m => m.isCompleted).length}/{registeredMissions.length}
                  </span>
                  <Trophy className="w-6 h-6 text-yellow-500" />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  달성률: {registeredMissions.length > 0 ? Math.round((registeredMissions.filter(m => m.isCompleted).length / registeredMissions.length) * 100) : 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-1">현재 학급 포인트</h3>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-gray-900">{currentClassPoints.toLocaleString()} 점</span>
                  <Star className="w-6 h-6 text-yellow-500" />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  다음 목표까지 {classMissionGoal > currentClassPoints ? (classMissionGoal - currentClassPoints).toLocaleString() : 0}점 남음
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}