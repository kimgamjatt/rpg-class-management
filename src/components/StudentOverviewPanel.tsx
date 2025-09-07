import { useClass } from "./ClassContext";
import { AbilityGrowthChart } from "./AbilityGrowthChart";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { CharacterAvatar } from "./CharacterAvatar";
import { 
  User, 
  Trophy, 
  Target, 
  Star, 
  TrendingUp,
  Calendar,
  Users,
  Award,
  Coins,
  BookOpen,
  Heart,
  Palette,
  MessageSquare,
  Zap,
  BarChart3
} from "lucide-react";

interface StudentOverviewPanelProps {
  student: any;
}

export function StudentOverviewPanel({ student }: StudentOverviewPanelProps) {
  const { students } = useClass();

  // 학생의 미션 현황 - student.missions에서 직접 가져오기
  const studentMissions = student?.missions || [];
  const completedMissions = studentMissions.filter((mission: any) => mission.isCompleted);
  const activeMissions = studentMissions.filter((mission: any) => !mission.isCompleted);

  // 경험치 계산 - 수정된 시스템 (현재 레벨에서의 경험치)
  const currentExp = student?.experience || 0;
  const currentLevelExp = currentExp % 100; // 현재 레벨에서의 경험치 (0-99)
  const nextLevelExp = 100; // 다음 레벨까지 필요한 총 경험치
  const expPercent = (currentLevelExp / nextLevelExp) * 100;

  // 오늘의 일정 - 임시로 빈 배열 (추후 구현)
  const todaySchedule: any[] = [];

  // 보유 칭호
  const studentTitles = student?.personalData?.titles || [];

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

  return (
    <div className="space-y-6">
      {/* 웰컴 메시지 */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <User className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-1">
                안녕하세요, {student?.name || '학생'}님! 🌟
              </h2>
              <p className="text-purple-100">
                오늘도 멋진 하루를 만들어보세요!
              </p>
            </div>
            <Badge className="bg-white/20 text-white text-lg px-3 py-1">
              Level {student?.level || 1}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6">
        {/* 내 캐릭터 정보 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-800">
              <User className="w-5 h-5" />
              내 캐릭터
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 기본 정보 - 캐릭터 이미지를 이름 옆에 표시 */}
            <div className="flex items-center gap-4">
              {/* 캐릭터 아바타 */}
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100 border-2 border-purple-200 shadow-md">
                <CharacterAvatar
                  size="large"
                  studentId={student?.id}
                  studentName={student?.name}
                  allowCustomization={false}
                  className="w-full h-full"
                />
              </div>
              
              {/* 이름과 정보 */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-purple-900 text-lg">{student?.name || '학생'}</span>
                  <Badge className="bg-purple-200 text-purple-800">
                    {student?.number || 0}번
                  </Badge>
                </div>
                <p className="text-sm text-purple-600">
                  {(student?.level || 1) <= 9 ? '초보자' : '모험가'}
                </p>
              </div>
            </div>

            {/* 경험치 */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-purple-700">경험치</span>
                <span className="text-sm text-purple-700">
                  {currentLevelExp} / {nextLevelExp}
                </span>
              </div>
              <Progress value={expPercent} className="h-3" />
              <p className="text-xs text-purple-600 text-center">
                다음 레벨까지 {nextLevelExp - currentLevelExp} EXP
              </p>
            </div>

            {/* 화폐 현황 */}
            <div className="grid grid-cols-3 gap-2 md:gap-3">
              <div className="bg-yellow-50 p-2 md:p-3 rounded-lg text-center mobile-compact">
                <div className="text-lg md:text-2xl mb-1">🪙</div>
                <div className="text-xs md:text-sm font-semibold text-yellow-800">메소</div>
                <div className="text-sm md:text-lg font-bold text-yellow-900">
                  {student?.personalData?.wallet?.meso || 0}
                </div>
              </div>
              <div className="bg-blue-50 p-2 md:p-3 rounded-lg text-center mobile-compact">
                <div className="text-lg md:text-2xl mb-1">💎</div>
                <div className="text-xs md:text-sm font-semibold text-blue-800">다이아</div>
                <div className="text-sm md:text-lg font-bold text-blue-900">
                  {student?.personalData?.wallet?.diamond || 0}
                </div>
              </div>
              <div className="bg-green-50 p-2 md:p-3 rounded-lg text-center mobile-compact">
                <div className="text-lg md:text-2xl mb-1">⭐</div>
                <div className="text-xs md:text-sm font-semibold text-green-800">경험치</div>
                <div className="text-sm md:text-lg font-bold text-green-900">
                  {currentLevelExp}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 미션 현황 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-800">
              <Target className="w-5 h-5" />
              미션 현황
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 미션 통계 */}
            <div className="grid grid-cols-2 gap-2 md:gap-4">
              <div className="bg-blue-50 p-2 md:p-4 rounded-lg text-center mobile-compact">
                <div className="text-lg md:text-2xl font-bold text-blue-600 mb-1">
                  {activeMissions.length}
                </div>
                <div className="text-xs md:text-sm text-blue-700">진행 중인 미션</div>
              </div>
              <div className="bg-green-50 p-2 md:p-4 rounded-lg text-center mobile-compact">
                <div className="text-lg md:text-2xl font-bold text-green-600 mb-1">
                  {completedMissions.length}
                </div>
                <div className="text-xs md:text-sm text-green-700">완료한 미션</div>
              </div>
            </div>

            {/* 최근 미션 */}
            <div>
              <h4 className="font-semibold text-purple-800 mb-2">최근 미션</h4>
              <div className="space-y-2">
                {studentMissions.slice(0, 3).map((mission) => (
                  <div key={mission.id} className="flex items-center gap-3 p-2 bg-purple-50 rounded-lg">
                    <div className="text-lg">{mission?.emoji || '📋'}</div>
                    <div className="flex-1">
                      <div className="font-medium text-sm text-purple-900">{mission?.title || '미션'}</div>
                      <div className="text-xs text-purple-600">
                        +{mission?.expReward || 0} EXP, +{mission?.mesoReward || 0} 메소
                      </div>
                    </div>
                    <Badge className="bg-purple-200 text-purple-800">
                      {mission?.isCompleted ? '완료' : '진행중'}
                    </Badge>
                  </div>
                ))}
                {studentMissions.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    현재 진행 중인 미션이 없습니다
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 보유 칭호 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-800">
              <Award className="w-5 h-5" />
              내 칭호
            </CardTitle>
          </CardHeader>
          <CardContent>
            {studentTitles.length > 0 ? (
              <div className="grid grid-cols-1 gap-2">
                {studentTitles
                  .sort((a, b) => new Date(b.earnedAt || 0).getTime() - new Date(a.earnedAt || 0).getTime())
                  .slice(0, 4)
                  .map((titleData) => (
                  <div key={titleData?.titleId || Math.random()} className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                    <div className="text-2xl">{titleData?.title?.emoji || '🏆'}</div>
                    <div className="flex-1">
                      <div className="font-semibold text-orange-800">{titleData?.title?.name || '칭호'}</div>
                      <div className="text-xs text-orange-600">{titleData?.title?.description || '설명이 없습니다'}</div>
                    </div>
                    <Badge className="bg-yellow-200 text-yellow-800">
                      {titleData?.title?.category || '기타'}
                    </Badge>
                  </div>
                ))}
                {studentTitles.length > 4 && (
                  <p className="text-xs text-gray-500 text-center">
                    총 {studentTitles.length}개의 칭호 보유 (최근 4개 표시)
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">아직 획득한 칭호가 없습니다</p>
                <p className="text-xs text-gray-400 mt-1">미션을 완료하여 칭호를 획득하세요!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 오늘의 일정 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-800">
              <Calendar className="w-5 h-5" />
              오늘의 일정
            </CardTitle>
          </CardHeader>
          <CardContent>
            {todaySchedule.length > 0 ? (
              <div className="space-y-3">
                {todaySchedule.map((schedule) => (
                  <div key={schedule?.id || Math.random()} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <div className="font-medium text-blue-900">{schedule?.title || '일정'}</div>
                      {schedule?.description && (
                        <div className="text-sm text-blue-700">{schedule.description}</div>
                      )}
                    </div>
                    <Badge className="bg-blue-200 text-blue-800">
                      {schedule?.time || '시간'}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">오늘 예정된 일정이 없습니다</p>
                <p className="text-xs text-gray-400 mt-1">편안한 하루 보내세요! 😊</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 능력치 정보 - 강화된 성장 분석 */}
      <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 shadow-sm">
        <CardHeader>
          <CardTitle className="text-center text-purple-800">
            <div className="flex items-center justify-center gap-2 mb-2">
              <BarChart3 className="w-6 h-6" />
              📊 내 능력치 성장 분석
            </div>
            <p className="text-sm text-purple-600 font-normal">
              상세한 능력치 분석과 성장 추이를 확인하세요
            </p>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AbilityGrowthChart student={student} />
        </CardContent>
      </Card>

      {/* 성장 팁 */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <TrendingUp className="w-5 h-5" />
            성장 팁 💡
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-200 rounded-full flex items-center justify-center">
                <Target className="w-4 h-4 text-green-700" />
              </div>
              <div>
                <div className="font-medium text-green-800">미션을 완료하세요</div>
                <div className="text-sm text-green-600">경험치와 보상을 얻을 수 있어요</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center">
                <Users className="w-4 h-4 text-blue-700" />
              </div>
              <div>
                <div className="font-medium text-blue-800">친구들과 협력하세요</div>
                <div className="text-sm text-blue-600">함께하면 더 재미있어요</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}