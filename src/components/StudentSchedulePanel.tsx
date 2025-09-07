import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { 
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  AlertCircle
} from "lucide-react";

interface StudentSchedulePanelProps {
  student: any;
}

export function StudentSchedulePanel({ student }: StudentSchedulePanelProps) {
  const { classSchedule } = useClass();
  const [currentDate, setCurrentDate] = useState(new Date());

  // 방어 코드: classSchedule이 undefined일 수 있음
  const safeClassSchedule = classSchedule || [];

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

  // 날짜 관련 함수
  const getDateString = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });
  };

  const formatTime = (timeString: string) => {
    if (!timeString) return '';
    const [hour, minute] = timeString.split(':');
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? '오후' : '오전';
    const displayHour = hourNum > 12 ? hourNum - 12 : hourNum === 0 ? 12 : hourNum;
    return `${ampm} ${displayHour}:${minute}`;
  };

  // 현재 주의 날짜들 계산
  const getWeekDates = () => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day;
    startOfWeek.setDate(diff);

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      weekDates.push(date);
    }
    return weekDates;
  };

  const weekDates = getWeekDates();
  const today = new Date();
  const todayString = getDateString(today);

  // 날짜별 일정 그룹화
  const getScheduleForDate = (date: string) => {
    return safeClassSchedule.filter(schedule => schedule?.date === date);
  };

  // 주 이동
  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // 오늘의 일정
  const todaySchedule = getScheduleForDate(todayString);

  // 이번 주 일정
  const thisWeekSchedule = safeClassSchedule.filter(schedule => {
    if (!schedule?.date) return false;
    const scheduleDate = new Date(schedule.date);
    const weekStart = weekDates[0];
    const weekEnd = weekDates[6];
    return scheduleDate >= weekStart && scheduleDate <= weekEnd;
  });

  return (
    <div className="space-y-6">
      {/* 오늘의 일정 하이라이트 */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                오늘의 일정 📅
              </h2>
              <p className="text-purple-100">
                {formatDate(todayString)}
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold mb-1">
                {todaySchedule.length}
              </div>
              <div className="text-purple-100">개의 일정</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 오늘의 일정 상세 */}
      {todaySchedule.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-800">
              <CalendarDays className="w-5 h-5" />
              오늘 할 일
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todaySchedule.map((schedule) => (
                <div key={schedule?.id || Math.random()} className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white">
                      <Clock className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-purple-900">{schedule?.title || '일정'}</h3>
                    {schedule?.description && (
                      <p className="text-sm text-purple-600 mt-1">{schedule.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className="bg-blue-200 text-blue-800">
                        {formatTime(schedule?.time || '')}
                      </Badge>
                      {schedule?.type && (
                        <Badge className="bg-purple-200 text-purple-800">
                          {schedule.type}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 주간 캘린더 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-purple-800">
              <Calendar className="w-5 h-5" />
              주간 일정
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={goToToday}>
                오늘
              </Button>
              <Button variant="outline" size="sm" onClick={goToNextWeek}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* 주간 헤더 */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['일', '월', '화', '수', '목', '금', '토'].map((day, index) => (
              <div key={day} className="text-center">
                <div className="text-sm font-semibold text-purple-800">{day}</div>
                <div className={`text-lg font-bold mt-1 p-2 rounded-lg ${
                  getDateString(weekDates[index]) === todayString
                    ? 'bg-purple-500 text-white'
                    : 'text-purple-600'
                }`}>
                  {weekDates[index].getDate()}
                </div>
              </div>
            ))}
          </div>

          {/* 주간 일정 */}
          <div className="grid grid-cols-7 gap-2">
            {weekDates.map((date, index) => {
              const dateString = getDateString(date);
              const daySchedule = getScheduleForDate(dateString);
              const isToday = dateString === todayString;

              return (
                <div key={index} className={`min-h-[120px] p-2 rounded-lg border ${
                  isToday ? 'bg-purple-50 border-purple-300' : 'bg-gray-50 border-gray-200'
                }`}>
                  <div className="space-y-1">
                    {daySchedule.map((schedule) => (
                      <div 
                        key={schedule?.id || Math.random()}
                        className="text-xs p-2 bg-blue-100 text-blue-800 rounded truncate"
                        title={`${schedule?.title || '일정'} - ${formatTime(schedule?.time || '')}`}
                      >
                        <div className="font-semibold">{formatTime(schedule?.time || '')}</div>
                        <div className="truncate">{schedule?.title || '일정'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 이번 주 전체 일정 리스트 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <AlertCircle className="w-5 h-5" />
            이번 주 전체 일정
          </CardTitle>
        </CardHeader>
        <CardContent>
          {thisWeekSchedule.length > 0 ? (
            <div className="space-y-3">
              {thisWeekSchedule
                .sort((a, b) => {
                  const dateCompare = new Date(a?.date || '').getTime() - new Date(b?.date || '').getTime();
                  if (dateCompare !== 0) return dateCompare;
                  return (a?.time || '').localeCompare(b?.time || '');
                })
                .map((schedule) => {
                  const isToday = schedule?.date === todayString;
                  const isPast = new Date(schedule?.date || '') < today && !isToday;

                  return (
                    <div 
                      key={schedule?.id || Math.random()} 
                      className={`flex items-center gap-4 p-4 rounded-lg border ${
                        isToday 
                          ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-purple-300'
                          : isPast
                          ? 'bg-gray-50 border-gray-200 opacity-60'
                          : 'bg-blue-50 border-blue-200'
                      }`}
                    >
                      <div className={`w-2 h-2 rounded-full ${
                        isToday 
                          ? 'bg-purple-500'
                          : isPast
                          ? 'bg-gray-400'
                          : 'bg-blue-500'
                      }`} />
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className={`font-semibold ${
                            isToday ? 'text-purple-900' : isPast ? 'text-gray-600' : 'text-blue-900'
                          }`}>
                            {schedule?.title || '일정'}
                          </h3>
                          {isToday && <Badge className="bg-purple-200 text-purple-800">오늘</Badge>}
                          {isPast && <Badge className="bg-gray-200 text-gray-600">완료</Badge>}
                        </div>
                        {schedule?.description && (
                          <p className={`text-sm ${
                            isToday ? 'text-purple-600' : isPast ? 'text-gray-500' : 'text-blue-600'
                          }`}>
                            {schedule.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className={
                            isToday 
                              ? 'bg-purple-200 text-purple-800'
                              : isPast
                              ? 'bg-gray-200 text-gray-600'
                              : 'bg-blue-200 text-blue-800'
                          }>
                            {formatDate(schedule?.date || '')}
                          </Badge>
                          <Badge className={
                            isToday 
                              ? 'bg-purple-200 text-purple-800'
                              : isPast
                              ? 'bg-gray-200 text-gray-600'
                              : 'bg-blue-200 text-blue-800'
                          }>
                            {formatTime(schedule?.time || '')}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">이번 주에 예정된 일정이 없습니다</p>
              <p className="text-xs text-gray-400 mt-1">편안한 한 주 보내세요! 😊</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 일정 팁 */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardContent className="p-6">
          <div className="text-center">
            <h3 className="font-semibold text-green-800 mb-2">📝 일정 관리 팁</h3>
            <p className="text-green-700 text-sm mb-4">
              일정을 미리 확인하고 준비하면 더 여유로운 하루를 보낼 수 있어요!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-3 rounded-lg">
                <div className="text-2xl mb-2">⏰</div>
                <div className="font-semibold text-green-800">시간 준수</div>
                <div className="text-xs text-green-600">정시에 참여하기</div>
              </div>
              <div className="bg-white p-3 rounded-lg">
                <div className="text-2xl mb-2">📚</div>
                <div className="font-semibold text-green-800">사전 준비</div>
                <div className="text-xs text-green-600">필요한 것 미리 챙기기</div>
              </div>
              <div className="bg-white p-3 rounded-lg">
                <div className="text-2xl mb-2">🤝</div>
                <div className="font-semibold text-green-800">적극 참여</div>
                <div className="text-xs text-green-600">즐겁게 활동하기</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}