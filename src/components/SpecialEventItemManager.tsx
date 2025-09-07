import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { 
  Sparkles,
  Star,
  Calendar,
  Gift,
  Plus,
  Edit,
  Trash2,
  Crown,
  Clock,
  AlertCircle,
  CheckCircle,
  X
} from 'lucide-react';
import { CharacterItem } from './CharacterAvatar';
import { CHARACTER_ITEMS, RARITY_COLORS, RARITY_TEXT_COLORS, CURRENCY_ICONS } from './CharacterShopData';
import { useClass } from './ClassContext';
import { toast } from 'sonner@2.0.3';

// 특별 이벤트 인터페이스
interface SpecialEvent {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  eventType: 'holiday' | 'achievement' | 'seasonal' | 'special';
  rewards: {
    items: string[]; // 아이템 ID 목록
    meso?: number;
    diamond?: number;
  };
  requirements?: {
    missions?: number; // 완료해야 할 미션 수
    level?: number; // 최소 레벨
    specific?: string[]; // 특정 조건들
  };
  icon?: string;
  color?: string;
}

// 특별 이벤트 아이템 (기존 아이템에 이벤트 속성 추가)
interface EventItem extends CharacterItem {
  isEventItem: boolean;
  eventId?: string;
  eventStartDate?: Date;
  eventEndDate?: Date;
  isLimited: boolean;
}

export function SpecialEventItemManager() {
  const { students, addItemToStudent, addMeso, addDiamond } = useClass();
  const [events, setEvents] = useState<SpecialEvent[]>([]);
  const [eventItems, setEventItems] = useState<EventItem[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SpecialEvent | null>(null);
  const [selectedEventType, setSelectedEventType] = useState<'all' | SpecialEvent['eventType']>('all');

  // 이벤트 데이터 로드
  useEffect(() => {
    loadEvents();
    loadEventItems();
  }, []);

  // 로컬 스토리지에서 이벤트 데이터 로드
  const loadEvents = () => {
    const saved = localStorage.getItem('rpg_class_events');
    if (saved) {
      const parsed = JSON.parse(saved);
      const eventsWithDates = parsed.map((event: any) => ({
        ...event,
        startDate: new Date(event.startDate),
        endDate: new Date(event.endDate)
      }));
      setEvents(eventsWithDates);
    } else {
      // 기본 이벤트 생성
      const defaultEvents = createDefaultEvents();
      setEvents(defaultEvents);
      saveEvents(defaultEvents);
    }
  };

  // 이벤트 아이템 로드
  const loadEventItems = () => {
    const saved = localStorage.getItem('rpg_class_event_items');
    if (saved) {
      const parsed = JSON.parse(saved);
      const itemsWithDates = parsed.map((item: any) => ({
        ...item,
        eventStartDate: item.eventStartDate ? new Date(item.eventStartDate) : undefined,
        eventEndDate: item.eventEndDate ? new Date(item.eventEndDate) : undefined
      }));
      setEventItems(itemsWithDates);
    } else {
      // 기본 이벤트 아이템 생성
      const defaultEventItems = createDefaultEventItems();
      setEventItems(defaultEventItems);
      saveEventItems(defaultEventItems);
    }
  };

  // 이벤트 저장
  const saveEvents = (eventsToSave: SpecialEvent[]) => {
    localStorage.setItem('rpg_class_events', JSON.stringify(eventsToSave));
  };

  // 이벤트 아이템 저장
  const saveEventItems = (itemsToSave: EventItem[]) => {
    localStorage.setItem('rpg_class_event_items', JSON.stringify(itemsToSave));
  };

  // 기본 이벤트 생성
  const createDefaultEvents = (): SpecialEvent[] => {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    return [
      {
        id: 'winter_festival',
        name: '겨울 축제 이벤트',
        description: '따뜻한 겨울 축제에 참여하여 특별한 아이템을 받아보세요!',
        startDate: now,
        endDate: nextWeek,
        isActive: true,
        eventType: 'seasonal',
        rewards: {
          items: ['event_winter_hat', 'event_winter_clothes'],
          meso: 500,
          diamond: 10
        },
        requirements: {
          missions: 3,
          level: 2
        },
        icon: '❄️',
        color: 'blue'
      },
      {
        id: 'achievement_master',
        name: '성취의 달인',
        description: '많은 미션을 완료한 우수한 학생들을 위한 특별 보상!',
        startDate: now,
        endDate: nextMonth,
        isActive: true,
        eventType: 'achievement',
        rewards: {
          items: ['event_achievement_crown', 'event_master_cape'],
          diamond: 25
        },
        requirements: {
          missions: 10,
          level: 5
        },
        icon: '🏆',
        color: 'yellow'
      }
    ];
  };

  // 기본 이벤트 아이템 생성
  const createDefaultEventItems = (): EventItem[] => {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    return [
      {
        id: 'event_winter_hat',
        name: '겨울 축제 모자',
        type: 'accessory',
        imageUrl: '',
        price: 0,
        currency: 'diamond',
        layer: 22,
        rarity: 'epic',
        description: '따뜻한 겨울 축제를 기념하는 특별한 모자',
        isEventItem: true,
        eventId: 'winter_festival',
        eventStartDate: now,
        eventEndDate: nextWeek,
        isLimited: true
      },
      {
        id: 'event_winter_clothes',
        name: '겨울 축제 의상',
        type: 'clothes',
        imageUrl: '',
        price: 0,
        currency: 'diamond',
        layer: 16,
        rarity: 'epic',
        description: '겨울 축제만의 특별한 의상',
        isEventItem: true,
        eventId: 'winter_festival',
        eventStartDate: now,
        eventEndDate: nextWeek,
        isLimited: true
      },
      {
        id: 'event_achievement_crown',
        name: '성취의 왕관',
        type: 'accessory',
        imageUrl: '',
        price: 0,
        currency: 'diamond',
        layer: 25,
        rarity: 'legendary',
        description: '위대한 성취를 이룬 학생만이 착용할 수 있는 전설의 왕관',
        isEventItem: true,
        eventId: 'achievement_master',
        eventStartDate: now,
        eventEndDate: nextMonth,
        isLimited: true
      },
      {
        id: 'event_master_cape',
        name: '달인의 망토',
        type: 'accessory',
        imageUrl: '',
        price: 0,
        currency: 'diamond',
        layer: 18,
        rarity: 'legendary',
        description: '진정한 달인만이 착용할 수 있는 마법의 망토',
        isEventItem: true,
        eventId: 'achievement_master',
        eventStartDate: now,
        eventEndDate: nextMonth,
        isLimited: true
      }
    ];
  };

  // 현재 활성 이벤트 가져오기
  const getActiveEvents = () => {
    const now = new Date();
    return events.filter(event => 
      event.isActive && 
      event.startDate <= now && 
      event.endDate >= now
    );
  };

  // 학생이 이벤트 조건을 만족하는지 확인
  const checkEventEligibility = (studentId: string, event: SpecialEvent) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return false;

    if (event.requirements) {
      // 미션 수 체크
      if (event.requirements.missions) {
        const completedMissions = student.missions.filter(m => m.isCompleted).length;
        if (completedMissions < event.requirements.missions) return false;
      }

      // 레벨 체크
      if (event.requirements.level && student.level < event.requirements.level) {
        return false;
      }
    }

    return true;
  };

  // 이벤트 보상 지급
  const grantEventRewards = (studentId: string, event: SpecialEvent) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    // 아이템 지급
    if (event.rewards.items) {
      event.rewards.items.forEach(itemId => {
        const eventItem = eventItems.find(item => item.id === itemId);
        if (eventItem) {
          // 이미 보유하고 있는지 확인
          if (!student.personalData.ownedCharacterItems.includes(itemId)) {
            // ClassContext의 함수 사용하여 아이템 추가
            const updatedOwnedItems = [...student.personalData.ownedCharacterItems, itemId];
            // 여기서는 직접 상태 업데이트 대신 별도 함수 호출
            addEventItemToStudent(studentId, itemId);
          }
        }
      });
    }

    // 메소 지급
    if (event.rewards.meso) {
      addMeso(studentId, event.rewards.meso);
    }

    // 다이아 지급
    if (event.rewards.diamond) {
      addDiamond(studentId, event.rewards.diamond);
    }

    toast.success(`${student.name}님이 "${event.name}" 이벤트 보상을 받았습니다! 🎉`);
  };

  // 이벤트 아이템을 학생에게 추가 (별도 처리)
  const addEventItemToStudent = (studentId: string, itemId: string) => {
    // 실제로는 ClassContext의 함수를 사용해야 하지만, 
    // 여기서는 localStorage를 직접 조작
    const student = students.find(s => s.id === studentId);
    if (student && !student.personalData.ownedCharacterItems.includes(itemId)) {
      student.personalData.ownedCharacterItems.push(itemId);
      localStorage.setItem('rpg_class_students', JSON.stringify(students));
    }
  };

  // 새 이벤트 생성
  const createEvent = (eventData: Omit<SpecialEvent, 'id'>) => {
    const newEvent: SpecialEvent = {
      ...eventData,
      id: `event_${Date.now()}`
    };
    
    const updatedEvents = [...events, newEvent];
    setEvents(updatedEvents);
    saveEvents(updatedEvents);
    setIsCreateDialogOpen(false);
    toast.success('새 이벤트가 생성되었습니다!');
  };

  // 이벤트 수정
  const updateEvent = (eventId: string, updates: Partial<SpecialEvent>) => {
    const updatedEvents = events.map(event =>
      event.id === eventId ? { ...event, ...updates } : event
    );
    setEvents(updatedEvents);
    saveEvents(updatedEvents);
    setEditingEvent(null);
    toast.success('이벤트가 수정되었습니다!');
  };

  // 이벤트 삭제
  const deleteEvent = (eventId: string) => {
    const updatedEvents = events.filter(event => event.id !== eventId);
    setEvents(updatedEvents);
    saveEvents(updatedEvents);
    toast.success('이벤트가 삭제되었습니다!');
  };

  // 필터링된 이벤트
  const filteredEvents = selectedEventType === 'all' 
    ? events 
    : events.filter(event => event.eventType === selectedEventType);

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <Card className="bg-gradient-to-r from-pink-500 to-purple-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Sparkles className="w-6 h-6" />
                특별 이벤트 관리 ✨
              </h2>
              <p className="text-pink-100">
                학생들을 위한 특별한 이벤트와 한정 아이템을 관리하세요!
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">🎪</div>
              <div className="text-sm text-pink-100">
                활성 이벤트: {getActiveEvents().length}개
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 컨트롤 패널 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {/* 이벤트 타입 필터 */}
              <Select value={selectedEventType} onValueChange={(value: any) => setSelectedEventType(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="holiday">명절</SelectItem>
                  <SelectItem value="achievement">성취</SelectItem>
                  <SelectItem value="seasonal">계절</SelectItem>
                  <SelectItem value="special">특별</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 새 이벤트 생성 버튼 */}
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-purple-500 hover:bg-purple-600">
                  <Plus className="w-4 h-4 mr-2" />
                  새 이벤트 생성
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>새 이벤트 생성</DialogTitle>
                </DialogHeader>
                <EventCreateForm onSubmit={createEvent} />
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* 활성 이벤트 알림 */}
      {getActiveEvents().length > 0 && (
        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <Clock className="w-5 h-5" />
              현재 진행중인 이벤트
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {getActiveEvents().map(event => (
                <div key={event.id} className="bg-white p-4 rounded-lg border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{event.icon}</span>
                    <h4 className="font-semibold text-orange-800">{event.name}</h4>
                    <Badge className="bg-green-100 text-green-800 border-green-300">
                      활성
                    </Badge>
                  </div>
                  <p className="text-sm text-orange-700 mb-2">{event.description}</p>
                  <div className="text-xs text-orange-600">
                    종료: {event.endDate.toLocaleDateString()}
                  </div>
                  
                  {/* 학생별 보상 지급 버튼 */}
                  <div className="mt-3 space-y-2">
                    <p className="text-xs font-medium text-orange-800">보상 지급:</p>
                    <div className="flex gap-1 flex-wrap">
                      {students.map(student => {
                        const isEligible = checkEventEligibility(student.id, event);
                        return (
                          <Button
                            key={student.id}
                            onClick={() => grantEventRewards(student.id, event)}
                            disabled={!isEligible}
                            size="sm"
                            variant={isEligible ? "default" : "outline"}
                            className="text-xs"
                          >
                            {student.name}
                            {isEligible ? <CheckCircle className="w-3 h-3 ml-1" /> : <X className="w-3 h-3 ml-1" />}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 이벤트 목록 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEvents.map(event => {
          const isActive = getActiveEvents().includes(event);
          const now = new Date();
          const isExpired = event.endDate < now;
          const isUpcoming = event.startDate > now;

          return (
            <Card key={event.id} className={`
              ${isActive ? 'border-green-400 bg-green-50' : ''}
              ${isExpired ? 'border-gray-300 bg-gray-50 opacity-75' : ''}
              ${isUpcoming ? 'border-blue-400 bg-blue-50' : ''}
            `}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{event.icon}</span>
                    <h3 className="font-semibold">{event.name}</h3>
                  </div>
                  <div className="flex gap-1">
                    {isActive && (
                      <Badge className="bg-green-100 text-green-800 border-green-300">
                        활성
                      </Badge>
                    )}
                    {isExpired && (
                      <Badge className="bg-gray-100 text-gray-800 border-gray-300">
                        종료
                      </Badge>
                    )}
                    {isUpcoming && (
                      <Badge className="bg-blue-100 text-blue-800 border-blue-300">
                        예정
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-600">{event.description}</p>
                
                <div className="text-xs text-gray-500 space-y-1">
                  <div>시작: {event.startDate.toLocaleDateString()}</div>
                  <div>종료: {event.endDate.toLocaleDateString()}</div>
                </div>

                {/* 보상 정보 */}
                <div className="bg-gray-50 p-2 rounded text-xs">
                  <p className="font-medium text-gray-700 mb-1">보상:</p>
                  <div className="space-y-1">
                    {event.rewards.items && event.rewards.items.length > 0 && (
                      <div>아이템 {event.rewards.items.length}개</div>
                    )}
                    {event.rewards.meso && (
                      <div>🪙 {event.rewards.meso.toLocaleString()}</div>
                    )}
                    {event.rewards.diamond && (
                      <div>💎 {event.rewards.diamond.toLocaleString()}</div>
                    )}
                  </div>
                </div>

                {/* 요구사항 */}
                {event.requirements && (
                  <div className="bg-yellow-50 p-2 rounded text-xs border border-yellow-200">
                    <p className="font-medium text-yellow-800 mb-1">요구사항:</p>
                    <div className="space-y-1 text-yellow-700">
                      {event.requirements.missions && (
                        <div>미션 {event.requirements.missions}개 완료</div>
                      )}
                      {event.requirements.level && (
                        <div>레벨 {event.requirements.level} 이상</div>
                      )}
                    </div>
                  </div>
                )}

                {/* 수정/삭제 버튼 */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => setEditingEvent(event)}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    수정
                  </Button>
                  <Button
                    onClick={() => deleteEvent(event.id)}
                    variant="outline"
                    size="sm"
                    className="text-red-600 border-red-300 hover:bg-red-50"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 이벤트 수정 다이얼로그 */}
      {editingEvent && (
        <Dialog open={!!editingEvent} onOpenChange={() => setEditingEvent(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>이벤트 수정</DialogTitle>
            </DialogHeader>
            <EventEditForm 
              event={editingEvent} 
              onSubmit={(updates) => updateEvent(editingEvent.id, updates)}
              onCancel={() => setEditingEvent(null)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// 이벤트 생성 폼 컴포넌트
function EventCreateForm({ onSubmit }: { onSubmit: (event: Omit<SpecialEvent, 'id'>) => void }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    eventType: 'special' as SpecialEvent['eventType'],
    isActive: true,
    icon: '🎉',
    rewardMeso: 0,
    rewardDiamond: 0,
    requireMissions: 0,
    requireLevel: 1
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const eventData: Omit<SpecialEvent, 'id'> = {
      name: formData.name,
      description: formData.description,
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate),
      eventType: formData.eventType,
      isActive: formData.isActive,
      icon: formData.icon,
      rewards: {
        items: [], // 아이템은 별도로 관리
        ...(formData.rewardMeso > 0 && { meso: formData.rewardMeso }),
        ...(formData.rewardDiamond > 0 && { diamond: formData.rewardDiamond })
      },
      ...(formData.requireMissions > 0 || formData.requireLevel > 1) && {
        requirements: {
          ...(formData.requireMissions > 0 && { missions: formData.requireMissions }),
          ...(formData.requireLevel > 1 && { level: formData.requireLevel })
        }
      }
    };

    onSubmit(eventData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>이벤트 이름</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label>이벤트 아이콘</Label>
          <Input
            value={formData.icon}
            onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
          />
        </div>
      </div>

      <div>
        <Label>설명</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          required
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>이벤트 타입</Label>
          <Select value={formData.eventType} onValueChange={(value: SpecialEvent['eventType']) => setFormData(prev => ({ ...prev, eventType: value }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="holiday">명절</SelectItem>
              <SelectItem value="achievement">성취</SelectItem>
              <SelectItem value="seasonal">계절</SelectItem>
              <SelectItem value="special">특별</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>시작일</Label>
          <Input
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label>종료일</Label>
          <Input
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>보상 메소</Label>
          <Input
            type="number"
            value={formData.rewardMeso}
            onChange={(e) => setFormData(prev => ({ ...prev, rewardMeso: parseInt(e.target.value) || 0 }))}
            min="0"
          />
        </div>
        <div>
          <Label>보상 다이아</Label>
          <Input
            type="number"
            value={formData.rewardDiamond}
            onChange={(e) => setFormData(prev => ({ ...prev, rewardDiamond: parseInt(e.target.value) || 0 }))}
            min="0"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>필요 미션 수</Label>
          <Input
            type="number"
            value={formData.requireMissions}
            onChange={(e) => setFormData(prev => ({ ...prev, requireMissions: parseInt(e.target.value) || 0 }))}
            min="0"
          />
        </div>
        <div>
          <Label>필요 레벨</Label>
          <Input
            type="number"
            value={formData.requireLevel}
            onChange={(e) => setFormData(prev => ({ ...prev, requireLevel: parseInt(e.target.value) || 1 }))}
            min="1"
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          checked={formData.isActive}
          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
        />
        <Label>즉시 활성화</Label>
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="submit" className="bg-purple-500 hover:bg-purple-600">
          생성하기
        </Button>
      </div>
    </form>
  );
}

// 이벤트 수정 폼 컴포넌트
function EventEditForm({ 
  event, 
  onSubmit, 
  onCancel 
}: { 
  event: SpecialEvent; 
  onSubmit: (updates: Partial<SpecialEvent>) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    name: event.name,
    description: event.description,
    startDate: event.startDate.toISOString().split('T')[0],
    endDate: event.endDate.toISOString().split('T')[0],
    eventType: event.eventType,
    isActive: event.isActive,
    icon: event.icon || '🎉'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updates: Partial<SpecialEvent> = {
      name: formData.name,
      description: formData.description,
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate),
      eventType: formData.eventType,
      isActive: formData.isActive,
      icon: formData.icon
    };

    onSubmit(updates);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>이벤트 이름</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label>이벤트 아이콘</Label>
          <Input
            value={formData.icon}
            onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
          />
        </div>
      </div>

      <div>
        <Label>설명</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          required
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>이벤트 타입</Label>
          <Select value={formData.eventType} onValueChange={(value: SpecialEvent['eventType']) => setFormData(prev => ({ ...prev, eventType: value }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="holiday">명절</SelectItem>
              <SelectItem value="achievement">성취</SelectItem>
              <SelectItem value="seasonal">계절</SelectItem>
              <SelectItem value="special">특별</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>시작일</Label>
          <Input
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label>종료일</Label>
          <Input
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
            required
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          checked={formData.isActive}
          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
        />
        <Label>활성화</Label>
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" className="bg-purple-500 hover:bg-purple-600">
          수정하기
        </Button>
      </div>
    </form>
  );
}