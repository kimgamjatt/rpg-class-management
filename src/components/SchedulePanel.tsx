import { useState } from "react";
import { Calendar } from "./ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Switch } from "./ui/switch";
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Edit, 
  Trash2, 
  Clock, 
  MapPin, 
  Users, 
  Star,
  BookOpen,
  Sparkles,
  Target,
  Heart,
  Repeat
} from "lucide-react";
// 간단한 날짜 유틸리티 함수들
const formatDate = (date: Date, formatStr: string) => {
  const options: Intl.DateTimeFormatOptions = {};
  if (formatStr.includes("M월 d일")) {
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
  }
  if (formatStr.includes("(EEE)")) {
    const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
    return `${date.getMonth() + 1}월 ${date.getDate()}일 (${weekdays[date.getDay()]})`;
  }
  return date.toLocaleDateString("ko-KR");
};

const isSameDay = (date1: Date, date2: Date) => {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
};

interface Schedule {
  id: string;
  title: string;
  description: string;
  date: Date;
  time: string;
  type: "class" | "event" | "exam" | "meeting" | "holiday";
  location?: string;
  participants?: string[];
  // 반복 일정 관련
  isRepeating?: boolean;
  repeatType?: "daily" | "weekly" | "monthly";
  repeatInterval?: number;
  repeatEndDate?: Date;
  originalId?: string; // 반복 일정의 원본 ID
}

const scheduleTypes = {
  class: { label: "수업", color: "bg-yellow-100 text-yellow-800", icon: BookOpen },
  event: { label: "행사", color: "bg-yellow-100 text-yellow-800", icon: Star },
  exam: { label: "시험", color: "bg-yellow-100 text-yellow-800", icon: Target },
  meeting: { label: "회의", color: "bg-yellow-100 text-yellow-800", icon: Users },
  holiday: { label: "휴일", color: "bg-yellow-100 text-yellow-800", icon: Heart }
};

export function SchedulePanel() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [schedules, setSchedules] = useState<Schedule[]>([
    {
      id: "1",
      title: "과학 실험 수업",
      description: "화산 만들기 실험을 진행합니다",
      date: new Date(),
      time: "09:00",
      type: "class",
      location: "과학실",
      participants: ["전체 학급"]
    },
    {
      id: "2",
      title: "체육대회",
      description: "학급 대항 체육대회가 열립니다",
      date: new Date(Date.now() + 24 * 60 * 60 * 1000),
      time: "10:00",
      type: "event",
      location: "운동장"
    }
  ]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    time: "09:00",
    type: "class" as Schedule["type"],
    location: "",
    isRepeating: false,
    repeatType: "weekly" as Schedule["repeatType"],
    repeatInterval: 1,
    repeatEndDate: "",
  });

  const selectedDateSchedules = schedules.filter(schedule => 
    selectedDate ? isSameDay(schedule.date, selectedDate) : false
  );

  // 반복 일정 생성 함수
  const generateRepeatingSchedules = (baseSchedule: Schedule): Schedule[] => {
    if (!baseSchedule.isRepeating || !baseSchedule.repeatType || !baseSchedule.repeatEndDate) {
      return [baseSchedule];
    }

    const schedules: Schedule[] = [baseSchedule];
    const endDate = new Date(baseSchedule.repeatEndDate);
    let currentDate = new Date(baseSchedule.date);
    let counter = 1;

    while (currentDate < endDate) {
      const nextDate = new Date(currentDate);
      
      switch (baseSchedule.repeatType) {
        case "daily":
          nextDate.setDate(nextDate.getDate() + (baseSchedule.repeatInterval || 1));
          break;
        case "weekly":
          nextDate.setDate(nextDate.getDate() + (7 * (baseSchedule.repeatInterval || 1)));
          break;
        case "monthly":
          nextDate.setMonth(nextDate.getMonth() + (baseSchedule.repeatInterval || 1));
          break;
      }

      if (nextDate <= endDate) {
        schedules.push({
          ...baseSchedule,
          id: `${baseSchedule.id}-${counter}`,
          date: nextDate,
          originalId: baseSchedule.id
        });
        counter++;
      }
      
      currentDate = nextDate;
    }

    return schedules;
  };

  const handleAddSchedule = () => {
    if (!selectedDate || !formData.title.trim()) return;

    const baseSchedule: Schedule = {
      id: Date.now().toString(),
      title: formData.title,
      description: formData.description,
      date: selectedDate,
      time: formData.time,
      type: formData.type,
      location: formData.location,
      participants: ["전체 학급"],
      isRepeating: formData.isRepeating,
      repeatType: formData.isRepeating ? formData.repeatType : undefined,
      repeatInterval: formData.isRepeating ? formData.repeatInterval : undefined,
      repeatEndDate: formData.isRepeating && formData.repeatEndDate ? new Date(formData.repeatEndDate) : undefined,
    };

    const newSchedules = generateRepeatingSchedules(baseSchedule);
    setSchedules(prev => [...prev, ...newSchedules]);
    
    resetForm();
    setIsDialogOpen(false);
  };

  const handleEditSchedule = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setFormData({
      title: schedule.title,
      description: schedule.description,
      time: schedule.time,
      type: schedule.type,
      location: schedule.location || "",
      isRepeating: schedule.isRepeating || false,
      repeatType: schedule.repeatType || "weekly",
      repeatInterval: schedule.repeatInterval || 1,
      repeatEndDate: schedule.repeatEndDate ? schedule.repeatEndDate.toISOString().split('T')[0] : "",
    });
    setIsDialogOpen(true);
  };

  const handleUpdateSchedule = () => {
    if (!editingSchedule || !selectedDate || !formData.title.trim()) return;

    setSchedules(prev => prev.map(schedule => 
      schedule.id === editingSchedule.id 
        ? {
            ...schedule,
            title: formData.title,
            description: formData.description,
            time: formData.time,
            type: formData.type,
            location: formData.location,
          }
        : schedule
    ));

    setEditingSchedule(null);
    resetForm();
    setIsDialogOpen(false);
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    const scheduleToDelete = schedules.find(s => s.id === scheduleId);
    
    if (scheduleToDelete?.isRepeating && scheduleToDelete.originalId) {
      // 반복 일정 중 하나를 삭제하는 경우
      setSchedules(prev => prev.filter(schedule => schedule.id !== scheduleId));
    } else if (scheduleToDelete?.isRepeating && !scheduleToDelete.originalId) {
      // 원본 반복 일정을 삭제하는 경우 - 모든 관련 일정 삭제
      setSchedules(prev => prev.filter(schedule => 
        schedule.id !== scheduleId && schedule.originalId !== scheduleId
      ));
    } else {
      // 일반 일정 삭제
      setSchedules(prev => prev.filter(schedule => schedule.id !== scheduleId));
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      time: "09:00",
      type: "class",
      location: "",
      isRepeating: false,
      repeatType: "weekly",
      repeatInterval: 1,
      repeatEndDate: "",
    });
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingSchedule(null);
    resetForm();
  };

  const hasScheduleOnDate = (date: Date) => {
    return schedules.some(schedule => isSameDay(schedule.date, date));
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-2">
          <CalendarIcon className="w-6 h-6 text-yellow-600" />
          <h1 className="text-yellow-800 text-center font-semibold text-xl">
            📅 학급 일정관리
          </h1>
          <CalendarIcon className="w-6 h-6 text-yellow-600" />
        </div>
        <p className="text-yellow-700 text-center font-medium">
          우리 학급의 소중한 일정들을 관리해보세요 ✨
        </p>
      </div>



      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 달력 카드 */}
        <Card className="bg-white shadow-sm">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2 text-yellow-800">
              <CalendarIcon className="w-5 h-5" />
              달력
            </CardTitle>
            <CardDescription className="text-yellow-700 font-medium">
              날짜를 클릭하여 일정을 확인하세요
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <div className="w-full">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-xl bg-yellow-50 w-full"
                classNames={{
                  months: "flex flex-col sm:flex-row gap-2 w-full",
                  month: "flex flex-col gap-4 w-full",
                  table: "w-full border-collapse space-x-1",
                  head_row: "flex w-full",
                  head_cell: "text-muted-foreground rounded-md flex-1 font-normal text-[0.8rem] p-2",
                  row: "flex w-full mt-2",
                  cell: "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 flex-1",
                  day: "w-full h-12 p-0 font-normal aria-selected:opacity-100 text-sm"
                }}
                modifiers={{
                  hasSchedule: (date) => hasScheduleOnDate(date)
                }}
                modifiersStyles={{
                  hasSchedule: {
                    backgroundColor: '#fef3c7',
                    color: '#92400e',
                    fontWeight: 'bold'
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* 선택된 날짜 일정 */}
        <Card className="bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-yellow-800">
                <Sparkles className="w-5 h-5" />
                {selectedDate ? formatDate(selectedDate, "M월 d일 (EEE)") : "날짜 선택"}
              </CardTitle>
              <CardDescription className="text-yellow-700 font-medium">
                {selectedDateSchedules.length}개의 일정
              </CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  size="sm" 
                  onClick={() => !editingSchedule && setIsDialogOpen(true)}
                  className="rounded-xl bg-gradient-to-r from-pink-400 to-purple-400 hover:from-purple-400 hover:to-pink-400 shadow-sm"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  일정 추가
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md bg-white shadow-lg">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-yellow-800">
                    <Star className="w-5 h-5" />
                    {editingSchedule ? "일정 수정" : "새 일정 추가"}
                  </DialogTitle>
                  <DialogDescription className="text-yellow-700">
                    {selectedDate ? formatDate(selectedDate, "M월 d일") : ""} 일정을 {editingSchedule ? "수정" : "추가"}하세요
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title" className="text-yellow-800">제목</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({...prev, title: e.target.value}))}
                      placeholder="일정 제목을 입력하세요"
                      className="bg-yellow-50 focus:border-yellow-400"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description" className="text-yellow-800">설명</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({...prev, description: e.target.value}))}
                      placeholder="일정 설명을 입력하세요"
                      className="bg-yellow-50 focus:border-yellow-400"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="time" className="text-yellow-800">시간</Label>
                      <Input
                        id="time"
                        type="time"
                        value={formData.time}
                        onChange={(e) => setFormData(prev => ({...prev, time: e.target.value}))}
                        className="bg-yellow-50 focus:border-yellow-400"
                      />
                    </div>

                    <div>
                      <Label htmlFor="type" className="text-yellow-800">종류</Label>
                      <Select 
                        value={formData.type} 
                        onValueChange={(value: Schedule["type"]) => setFormData(prev => ({...prev, type: value}))}
                      >
                        <SelectTrigger className="bg-yellow-50 focus:border-yellow-400">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(scheduleTypes).map(([key, config]) => (
                            <SelectItem key={key} value={key}>
                              <div className="flex items-center gap-2">
                                <config.icon className="w-4 h-4" />
                                {config.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="location" className="text-yellow-800">장소</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({...prev, location: e.target.value}))}
                      placeholder="장소를 입력하세요 (선택)"
                      className="bg-yellow-50 focus:border-yellow-400"
                    />
                  </div>



                  {/* 반복 설정 */}
                  {!editingSchedule && (
                    <div className="space-y-3 p-3 bg-yellow-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <Label className="text-yellow-800 flex items-center gap-2">
                          <Repeat className="w-4 h-4" />
                          반복 일정
                        </Label>
                        <Switch
                          checked={formData.isRepeating}
                          onCheckedChange={(checked) => setFormData(prev => ({...prev, isRepeating: checked}))}
                        />
                      </div>
                      {formData.isRepeating && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label className="text-yellow-700 text-sm">반복 주기</Label>
                              <Select 
                                value={formData.repeatType} 
                                onValueChange={(value: Schedule["repeatType"]) => setFormData(prev => ({...prev, repeatType: value}))}
                              >
                                <SelectTrigger className="bg-white">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="daily">매일</SelectItem>
                                  <SelectItem value="weekly">매주</SelectItem>
                                  <SelectItem value="monthly">매월</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-yellow-700 text-sm">간격</Label>
                              <Input
                                type="number"
                                min="1"
                                max="12"
                                value={formData.repeatInterval}
                                onChange={(e) => setFormData(prev => ({...prev, repeatInterval: parseInt(e.target.value) || 1}))}
                                className="bg-white"
                                placeholder="1"
                              />
                            </div>
                          </div>
                          <div>
                            <Label className="text-yellow-700 text-sm">반복 종료일</Label>
                            <Input
                              type="date"
                              value={formData.repeatEndDate}
                              onChange={(e) => setFormData(prev => ({...prev, repeatEndDate: e.target.value}))}
                              className="bg-white"
                              min={selectedDate?.toISOString().split('T')[0]}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-6">
                  <Button 
                    onClick={closeDialog} 
                    variant="outline"
                    className="flex-1 bg-white shadow-sm"
                  >
                    취소
                  </Button>
                  <Button 
                    onClick={editingSchedule ? handleUpdateSchedule : handleAddSchedule}
                    className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-white shadow-sm"
                  >
                    {editingSchedule ? "수정" : "추가"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {selectedDateSchedules.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">📅</div>
                <p className="text-yellow-700 font-medium">
                  이 날에는 일정이 없어요
                </p>
                <p className="text-yellow-600 text-sm mt-1">
                  새로운 일정을 추가해보세요!
                </p>
              </div>
            ) : (
              selectedDateSchedules.map((schedule) => {
                const typeConfig = scheduleTypes[schedule.type];
                return (
                  <div 
                    key={schedule.id}
                    className="p-4 bg-yellow-50 rounded-xl"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge className={`${typeConfig.color} font-medium`}>
                          <typeConfig.icon className="w-3 h-3 mr-1" />
                          {typeConfig.label}
                        </Badge>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Clock className="w-3 h-3" />
                          {schedule.time}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEditSchedule(schedule)}
                          className="h-6 w-6 p-0 rounded-full hover:bg-yellow-100"
                        >
                          <Edit className="w-3 h-3 text-yellow-700" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteSchedule(schedule.id)}
                          className="h-6 w-6 p-0 rounded-full hover:bg-yellow-100"
                        >
                          <Trash2 className="w-3 h-3 text-yellow-700" />
                        </Button>
                      </div>
                    </div>
                    
                    <h4 className="font-semibold text-gray-800 mb-1">{schedule.title}</h4>
                    {schedule.description && (
                      <p className="text-sm text-gray-600 mb-2">{schedule.description}</p>
                    )}
                    
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      {schedule.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {schedule.location}
                        </div>
                      )}
                      {schedule.isRepeating && (
                        <div className="flex items-center gap-1 text-blue-600">
                          <Repeat className="w-3 h-3" />
                          반복
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* 이번 주 일정 요약 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800">
            <Target className="w-5 h-5" />
            이번 주 주요 일정
          </CardTitle>
          <CardDescription className="text-yellow-700 font-medium">
            다가오는 일정들을 미리 확인하세요
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schedules
              .filter(schedule => {
                const today = new Date();
                const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                return schedule.date >= today && schedule.date <= weekFromNow;
              })
              .slice(0, 6)
              .map((schedule) => {
                const typeConfig = scheduleTypes[schedule.type];
                return (
                  <div 
                    key={schedule.id}
                    className="p-3 bg-yellow-50 rounded-xl"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={`${typeConfig.color} text-xs`}>
                        <typeConfig.icon className="w-3 h-3 mr-1" />
                        {typeConfig.label}
                      </Badge>
                    </div>
                    <h5 className="font-semibold text-sm text-gray-800 mb-1">{schedule.title}</h5>
                    <div className="text-xs text-gray-600 space-y-1">
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="w-3 h-3" />
                        {formatDate(schedule.date, "M월 d일 (EEE)")}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {schedule.time}
                      </div>
                    </div>
                  </div>
                );
              })
            }
          </div>
        </CardContent>
      </Card>
    </div>
  );
}