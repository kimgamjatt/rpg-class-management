import { useState } from "react";
import { flushSync } from "react-dom";
import { useClass } from "./ClassContext";
import { useRewardedFunctions } from "./RewardedFunctions";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Checkbox } from "./ui/checkbox";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { 
  Crown, 
  Plus, 
  Edit, 
  Trash2, 
  Star,
  Settings,
  Filter,
  Calendar as CalendarIcon,
  Zap,
  Heart,
  Award,
  Gift
} from "lucide-react";
import type { Title, TitleCondition } from "./contexts/CoreTypes";

export function TitlePanel() {
  console.log('🎯 TitlePanel 컴포넌트 렌더링 시작');
  
  const { 
    students, 
    titles, 
    addTitle, 
    updateTitle, 
    deleteTitle, 
    checkAndAwardTitles,
    manualAwardTitle,
    addNotification 
  } = useClass();
  
  const { awardTitleWithRewards } = useRewardedFunctions();
  
  // 상세 디버깅용 로그
  console.log('👑 TitlePanel 현재 상태:', {
    칭호수: titles.length,
    칭호목록: titles.map(t => ({ id: t.id, name: t.name })),
    addTitle함수존재: typeof addTitle === 'function',
    학생수: students.length
  });

  // 🧪 테스트용 칭호 생성 함수
  const createTestTitle = () => {
    console.log('🧪 테스트 칭호 생성 시작');
    const testTitle = {
      name: "테스트 칭호",
      description: "테스트용으로 생성된 칭호입니다. 100 경험치를 지급합니다.",
      emoji: "🧪",
      rarity: "common" as const,
      category: "learning" as const,
      conditions: [],
      conditionDescription: "테스트용 칭호",
      isActive: true,
      isAutoAward: false,
      isLimited: false,
      expReward: 100,
      mesoReward: 10
    };
    
    try {
      addTitle(testTitle);
      console.log('✅ 테스트 칭호 생성 완료');
    } catch (error) {
      console.error('❌ 테스트 칭호 생성 실패:', error);
    }
  };

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isGrantDialogOpen, setIsGrantDialogOpen] = useState(false);
  const [selectedTitleForGrant, setSelectedTitleForGrant] = useState<Title | null>(null);
  const [editingTitle, setEditingTitle] = useState<Title | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showLimitedOnly, setShowLimitedOnly] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState({
    name: "",
    description: "",
    emoji: "🏆",
    rarity: "common" as const,
    category: "learning" as const,
    conditions: [] as TitleCondition[],
    conditionDescription: "",
    isActive: true,
    isAutoAward: true,
    isLimited: false,
    limitedPeriod: {
      startDate: new Date(),
      endDate: new Date(),
      eventName: ""
    },
    expReward: 0,
    mesoReward: 0
  });

  // 현재 날짜로 한정 칭호 필터링
  const currentDate = new Date();
  const isLimitedTitleAvailable = (title: Title) => {
    if (!title.isLimited || !title.limitedPeriod) return true;
    return currentDate >= title.limitedPeriod.startDate && currentDate <= title.limitedPeriod.endDate;
  };

  // 희귀도별 색상
  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "common": return "bg-gray-100 text-gray-800 border-gray-200";
      case "rare": return "bg-blue-100 text-blue-800 border-blue-200";
      case "epic": return "bg-purple-100 text-purple-800 border-purple-200";
      case "legendary": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // 희귀도 이름
  const getRarityName = (rarity: string) => {
    switch (rarity) {
      case "common": return "일반";
      case "rare": return "레어";
      case "epic": return "에픽";
      case "legendary": return "전설";
      default: return "일반";
    }
  };

  // 카테고리별 색상
  const getCategoryColor = (category: string) => {
    switch (category) {
      case "learning": return "bg-green-100 text-green-800 border-green-200";
      case "character": return "bg-pink-100 text-pink-800 border-pink-200";
      case "special": return "bg-purple-100 text-purple-800 border-purple-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // 카테고리 이름
  const getCategoryName = (category: string) => {
    switch (category) {
      case "learning": return "배움";
      case "character": return "인성";
      case "special": return "특별";
      default: return "기타";
    }
  };

  // 카테고리 아이콘
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "learning": return <Star className="w-4 h-4" />;
      case "character": return <Heart className="w-4 h-4" />;
      case "special": return <Zap className="w-4 h-4" />;
      default: return <Award className="w-4 h-4" />;
    }
  };

  // 조건 타입별 이름
  const getConditionTypeName = (type: string) => {
    switch (type) {
      case "missionCount": return "미션 완료 수";
      case "levelReached": return "레벨 달성";
      default: return "기타";
    }
  };

  // 필터링된 칭호 목록
  const filteredTitles = titles.filter(title => {
    if (selectedCategory !== "all" && title.category !== selectedCategory) return false;
    if (showLimitedOnly && (!title.isLimited || !isLimitedTitleAvailable(title))) return false;
    return true;
  });

  // 조건 추가
  const addCondition = () => {
    setNewTitle(prev => ({
      ...prev,
      conditions: [...prev.conditions, {
        type: "missionCount",
        target: 1,
        operator: ">="
      }]
    }));
  };

  // 조건 제거
  const removeCondition = (index: number) => {
    setNewTitle(prev => ({
      ...prev,
      conditions: prev.conditions.filter((_, i) => i !== index)
    }));
  };

  // 조건 업데이트
  const updateCondition = (index: number, updates: Partial<TitleCondition>) => {
    setNewTitle(prev => ({
      ...prev,
      conditions: prev.conditions.map((condition, i) => 
        i === index ? { ...condition, ...updates } : condition
      )
    }));
  };

  // 칭호 생성 - 강화된 안정성 버전
  const handleCreateTitle = () => {
    if (isCreating) {
      console.log('⚠️ 이미 칭호 생성 중입니다');
      return;
    }
    
    setIsCreating(true);
    console.log('🚀 칭호 생성 시작');
    console.log('📝 입력된 칭호 데이터:', JSON.stringify(newTitle, null, 2));
    
    // 기본 검증
    if (!newTitle.name?.trim()) {
      console.log('❌ 칭호 이름 누락');
      addNotification({
        type: "error",
        title: "입력 오류",
        message: "칭호 이름을 입력해주세요."
      });
      setIsCreating(false);
      return;
    }

    // 자동 지급 칭호 조건 검증
    if (newTitle.isAutoAward && newTitle.conditions.length === 0) {
      console.log('❌ 자동 지급 칭호인데 조건 없음');
      addNotification({
        type: "error",
        title: "입력 오류",
        message: "자동 지급 칭호는 최소 하나의 조건이 필요합니다."
      });
      setIsCreating(false);
      return;
    }

    // 수동 지급 칭호 설명 검증
    if (!newTitle.isAutoAward && !newTitle.conditionDescription?.trim()) {
      console.log('❌ 수동 지급 칭호인데 조건 설명 없음');
      addNotification({
        type: "error",
        title: "입력 오류",
        message: "수동 지급 칭호는 달성 조건 설명이 필요합니다."
      });
      setIsCreating(false);
      return;
    }

    // 한정 칭호 이벤트명 검증
    if (newTitle.isLimited && !newTitle.limitedPeriod?.eventName?.trim()) {
      console.log('❌ 한정 칭호인데 이벤트 이름 없음');
      addNotification({
        type: "error",
        title: "입력 오류",
        message: "한정 칭호는 이벤트 이름이 필요합니다."
      });
      setIsCreating(false);
      return;
    }

    console.log('✅ 모든 검증 통과');
    
    try {
      // 생성할 칭호 데이터 준비
      const titleToCreate = {
        name: newTitle.name.trim(),
        description: newTitle.description.trim(),
        emoji: newTitle.emoji || "🏆",
        rarity: newTitle.rarity,
        category: newTitle.category,
        conditions: newTitle.isAutoAward ? newTitle.conditions : [],
        conditionDescription: newTitle.isAutoAward ? "" : newTitle.conditionDescription.trim(),
        isActive: newTitle.isActive,
        isAutoAward: newTitle.isAutoAward,
        isLimited: newTitle.isLimited,
        limitedPeriod: newTitle.isLimited ? newTitle.limitedPeriod : undefined,
        expReward: newTitle.expReward || 0,
        mesoReward: newTitle.mesoReward || 0
      };
      
      console.log('🏆 생성할 칭호:', titleToCreate);
      
      // 칭호 생성 호출
      const result = addTitle(titleToCreate);
      console.log('✅ 칭호 생성 함수 호출 완료:', result);
      
      // 성공 알림
      addNotification({
        type: "success",
        title: "칭호 생성 완료!",
        message: `"${titleToCreate.name}" 칭호가 성공적으로 생성되었습니다! 🏆`
      });
      
      // 폼 리셋 및 다이얼로그 닫기를 강제로 동기화하여 처리
      console.log('🔄 폼 초기화 및 다이얼로그 닫기 시작');
      
      // flushSync를 사용하여 상태 업데이트를 즉시 적용
      flushSync(() => {
        setIsCreateDialogOpen(false);
        console.log('✅ 다이얼로그 닫기 (flushSync)');
      });
      
      // 약간의 딜레이 후 폼 초기화
      setTimeout(() => {
        flushSync(() => {
          setNewTitle({
            name: "",
            description: "",
            emoji: "🏆",
            rarity: "common",
            category: "learning",
            conditions: [],
            conditionDescription: "",
            isActive: true,
            isAutoAward: true,
            isLimited: false,
            limitedPeriod: {
              startDate: new Date(),
              endDate: new Date(),
              eventName: ""
            },
            expReward: 0,
            mesoReward: 0
          });
          console.log('✅ 폼 초기화 완료 (flushSync)');
        });
      }, 200);
      
      console.log('✅ 칭호 생성 완료, 다이얼로그 닫기 처리됨');
      
      // 자동 지급 칭호인 경우 조건 체크
      if (titleToCreate.isAutoAward && students.length > 0) {
        console.log('⚡ 자동 지급 칭호 - 조건 체크 시작');
        setTimeout(() => {
          students.forEach(student => {
            checkAndAwardTitles(student.id);
          });
        }, 800);
      }
      
    } catch (error) {
      console.error('❌ 칭호 생성 오류:', error);
      addNotification({
        type: "error",
        title: "생성 실패",
        message: `칭호 생성 중 오류가 발생했습니다: ${error?.message || error}`
      });
      setIsCreating(false);
    }
  };

  // 칭호 수정 시작
  const handleEditTitle = (title: Title) => {
    setEditingTitle(title);
    setNewTitle({
      name: title.name,
      description: title.description,
      emoji: title.emoji,
      rarity: title.rarity,
      category: title.category,
      conditions: [...title.conditions],
      conditionDescription: title.conditionDescription || "",
      isActive: title.isActive,
      isAutoAward: title.isAutoAward,
      isLimited: title.isLimited,
      limitedPeriod: title.limitedPeriod || {
        startDate: new Date(),
        endDate: new Date(),
        eventName: ""
      },
      expReward: title.expReward || 0,
      mesoReward: title.mesoReward || 0
    });
    setIsEditDialogOpen(true);
  };

  // 칭호 수정 저장
  const handleUpdateTitle = () => {
    if (!editingTitle) {
      console.log('❌ 수정할 칭호가 없음');
      return;
    }

    if (!newTitle.name?.trim()) {
      addNotification({
        type: "error",
        title: "입력 오류",
        message: "칭호 이름을 입력해주세요."
      });
      return;
    }

    console.log('📝 칭호 수정:', editingTitle.id, newTitle);

    try {
      const updatedData = {
        ...newTitle,
        name: newTitle.name.trim(),
        description: newTitle.description.trim(),
        conditions: newTitle.isAutoAward ? newTitle.conditions : [],
        conditionDescription: newTitle.isAutoAward ? "" : newTitle.conditionDescription.trim(),
        limitedPeriod: newTitle.isLimited ? newTitle.limitedPeriod : undefined
      };

      updateTitle(editingTitle.id, updatedData);
      
      // 상태 초기화
      setIsEditDialogOpen(false);
      setEditingTitle(null);
      setNewTitle({
        name: "",
        description: "",
        emoji: "🏆",
        rarity: "common",
        category: "learning",
        conditions: [],
        conditionDescription: "",
        isActive: true,
        isAutoAward: true,
        isLimited: false,
        limitedPeriod: {
          startDate: new Date(),
          endDate: new Date(),
          eventName: ""
        },
        expReward: 0,
        mesoReward: 0
      });

      console.log('✅ 칭호 수정 완료');
    } catch (error) {
      console.error('❌ 칭호 수정 오류:', error);
      addNotification({
        type: "error",
        title: "수정 실패",
        message: "칭호 수정 중 오류가 발생했습니다."
      });
    }
  };

  // 칭호 클릭 시 학생 지급 창 열기
  const handleTitleClick = (title: Title) => {
    // 한정 칭호가 기간이 지났으면 지급 불가
    if (title.isLimited && !isLimitedTitleAvailable(title)) {
      addNotification({
        type: "warning",
        title: "기간 만료",
        message: `"${title.name}" 칭호는 현재 지급할 수 없습니다. (이벤트 기간: ${title.limitedPeriod?.eventName})`
      });
      return;
    }

    setSelectedTitleForGrant(title);
    setIsGrantDialogOpen(true);
  };

  // 🏆 통합 보상 시스템을 사용한 학생 칭호 지급
  const handleGrantTitle = (studentId: string) => {
    if (!selectedTitleForGrant) return;

    const student = students.find(s => s.id === studentId);
    const hasTitle = student?.personalData.titles.some(t => t.titleId === selectedTitleForGrant.id);
    
    if (hasTitle) {
      addNotification({
        type: "warning",
        title: "이미 보유",
        message: `${student?.name} 학생은 이미 "${selectedTitleForGrant.name}" 칭호를 보유하고 있습니다.`
      });
      return;
    }

    console.log('👑 칭호 지급 시작:', {
      studentName: student?.name,
      titleName: selectedTitleForGrant.name,
      titleRarity: selectedTitleForGrant.rarity
    });

    // 🎁 새로운 보상 시스템 사용 - 칭호 지급과 동시에 보상 지급
    const success = awardTitleWithRewards(studentId, selectedTitleForGrant);
    
    if (success) {
      addNotification({
        type: "success",
        title: "칭호 지급 완료!",
        message: `${student?.name} 학생에게 "${selectedTitleForGrant.name}" 칭호가 지급되었습니다! ✨ 보상도 함께 지급되었습니다.`
      });

      console.log('👑 칭호 지급 완료');
    } else {
      addNotification({
        type: "error",
        title: "칭호 지급 실패",
        message: "칭호 지급 중 오류가 발생했습니다."
      });
    }

    setIsGrantDialogOpen(false);
    setSelectedTitleForGrant(null);
  };

  // 통계 계산
  const totalTitles = titles.length;
  const activeTitles = titles.filter(t => t.isActive).length;
  const autoTitles = titles.filter(t => t.isAutoAward).length;
  const limitedTitles = titles.filter(t => t.isLimited).length;
  const availableLimitedTitles = titles.filter(t => t.isLimited && isLimitedTitleAvailable(t)).length;

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Crown className="w-6 h-6 text-purple-600" />
          <h1 className="text-purple-800 text-center font-semibold text-xl">
            👑 칭호 관리 시스템
          </h1>
          <Crown className="w-6 h-6 text-purple-600" />
        </div>
        <p className="text-purple-700 text-center font-medium mb-4">
          배움, 인성, 특별 카테고리로 칭호를 관리하세요! ✨
        </p>
        
        {/* 개발 모드 전용 테스트 버튼 */}
        {import.meta.env?.DEV && (
          <div className="mt-3 flex gap-2 justify-center flex-wrap">
            <Button 
              onClick={createTestTitle}
              variant="outline"
              size="sm"
              className="bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border-yellow-300"
            >
              🧪 테스트 칭호 생성
            </Button>
            <Button 
              onClick={() => {
                console.log('🔄 칭호 목록 강제 새로고침 시도');
                console.log('현재 titles 상태:', titles);
                console.log('localStorage 칭호:', JSON.parse(localStorage.getItem('titlesData') || '[]'));
                window.location.reload();
              }}
              variant="outline"
              size="sm"
              className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-blue-300"
            >
              🔄 새로고침
            </Button>
          </div>
        )}
        
        <div className="flex justify-center gap-3 flex-wrap">
          <Dialog 
            open={isCreateDialogOpen} 
            onOpenChange={(open) => {
              console.log('📱 Dialog onOpenChange 호출됨:', open);
              setIsCreateDialogOpen(open);
              if (!open) {
                // 다이얼로그가 닫힐 때 약간의 딜레이 후 폼 초기화
                setTimeout(() => {
                  setNewTitle({
                    name: "",
                    description: "",
                    emoji: "🏆",
                    rarity: "common",
                    category: "learning",
                    conditions: [],
                    conditionDescription: "",
                    isActive: true,
                    isAutoAward: true,
                    isLimited: false,
                    limitedPeriod: {
                      startDate: new Date(),
                      endDate: new Date(),
                      eventName: ""
                    },
                    expReward: 0,
                    mesoReward: 0
                  });
                  console.log('🔄 칭호 생성 다이얼로그 닫힘 - 폼 초기화 (onOpenChange)');
                }, 100);
              }
            }}
          >
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600">
                <Plus className="w-4 h-4 mr-2" />
                새 칭호 만들기
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>새 칭호 만들기</DialogTitle>
                <DialogDescription>
                  학생들이 달성할 수 있는 새로운 칭호를 만들어보세요.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('📝 Form submit 이벤트 차단됨');
                handleCreateTitle();
              }} className="space-y-4">
                {/* 기본 정보 */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>칭호 이름</Label>
                    <Input
                      value={newTitle.name}
                      onChange={(e) => setNewTitle(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="칭호 이름을 입력하세요"
                    />
                  </div>
                  <div>
                    <Label>이모지</Label>
                    <Input
                      value={newTitle.emoji}
                      onChange={(e) => setNewTitle(prev => ({ ...prev, emoji: e.target.value }))}
                      placeholder="🏆"
                    />
                  </div>
                </div>

                <div>
                  <Label>설명</Label>
                  <Textarea
                    value={newTitle.description}
                    onChange={(e) => setNewTitle(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="칭호에 대한 설명을 입력하세요"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>희귀도</Label>
                    <Select value={newTitle.rarity} onValueChange={(value: any) => setNewTitle(prev => ({ ...prev, rarity: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="common">일반</SelectItem>
                        <SelectItem value="rare">레어</SelectItem>
                        <SelectItem value="epic">에픽</SelectItem>
                        <SelectItem value="legendary">전설</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>카테고리</Label>
                    <Select value={newTitle.category} onValueChange={(value: any) => setNewTitle(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="learning">배움</SelectItem>
                        <SelectItem value="character">인성</SelectItem>
                        <SelectItem value="special">특별</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* 지급 방식 선택 */}
                <div>
                  <Label className="mb-3 block">지급 방식</Label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="auto" 
                        checked={newTitle.isAutoAward}
                        onCheckedChange={(checked) => setNewTitle(prev => ({ 
                          ...prev, 
                          isAutoAward: Boolean(checked),
                          conditions: Boolean(checked) ? prev.conditions : [],
                          conditionDescription: Boolean(checked) ? "" : prev.conditionDescription
                        }))}
                      />
                      <Label htmlFor="auto" className="cursor-pointer">자동 지급 (조건 달성 시 자동 부여)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="manual" 
                        checked={!newTitle.isAutoAward}
                        onCheckedChange={(checked) => setNewTitle(prev => ({ 
                          ...prev, 
                          isAutoAward: !Boolean(checked),
                          conditions: !Boolean(checked) ? prev.conditions : [],
                          conditionDescription: !Boolean(checked) ? "" : prev.conditionDescription
                        }))}
                      />
                      <Label htmlFor="manual" className="cursor-pointer">수동 지급 (선생님이 직접 지급)</Label>
                    </div>
                  </div>
                </div>

                {/* 자동 지급 조건 설정 */}
                {newTitle.isAutoAward && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label>달성 조건</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addCondition}>
                        <Plus className="w-4 h-4 mr-1" />
                        조건 추가
                      </Button>
                    </div>
                    
                    <div className="space-y-3">
                      {newTitle.conditions.map((condition, index) => (
                        <div key={index} className="p-3 border rounded-lg bg-gray-50">
                          <div className="grid grid-cols-12 gap-2 items-end">
                            <div className="col-span-4">
                              <Label className="text-xs">조건 타입</Label>
                              <Select 
                                value={condition.type} 
                                onValueChange={(value: any) => updateCondition(index, { type: value })}
                              >
                                <SelectTrigger className="h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="missionCount">미션 완료 수</SelectItem>
                                  <SelectItem value="levelReached">레벨 달성</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="col-span-2">
                              <Label className="text-xs">연산자</Label>
                              <Select 
                                value={condition.operator || ">="} 
                                onValueChange={(value: any) => updateCondition(index, { operator: value })}
                              >
                                <SelectTrigger className="h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value=">=">{">="}</SelectItem>
                                  <SelectItem value=">">{">"}    </SelectItem>
                                  <SelectItem value="=">{"="}</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="col-span-4">
                              <Label className="text-xs">목표값</Label>
                              <Input
                                type="number"
                                value={condition.target}
                                onChange={(e) => updateCondition(index, { target: parseInt(e.target.value) || 0 })}
                                className="h-8"
                              />
                            </div>
                            <div className="col-span-2">
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="sm" 
                                onClick={() => removeCondition(index)}
                                className="h-8 w-full"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {newTitle.conditions.length === 0 && (
                      <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                        <p className="text-sm text-orange-700">
                          ⚠️ 자동 지급 칭호는 최소 하나의 조건이 필요합니다.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 수동 지급 조건 설명 */}
                {!newTitle.isAutoAward && (
                  <div>
                    <Label>달성 조건 설명</Label>
                    <Textarea
                      value={newTitle.conditionDescription}
                      onChange={(e) => setNewTitle(prev => ({ ...prev, conditionDescription: e.target.value }))}
                      placeholder="수동 지급 칭호의 달성 조건을 설명해주세요 (예: 친구를 도와주는 행동, 창의적인 아이디어 제시 등)"
                    />
                  </div>
                )}

                {/* 보상 */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>경험치 보상</Label>
                    <Input
                      type="number"
                      value={newTitle.expReward}
                      onChange={(e) => setNewTitle(prev => ({ ...prev, expReward: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                  <div>
                    <Label>메소 보상</Label>
                    <Input
                      type="number"
                      value={newTitle.mesoReward}
                      onChange={(e) => setNewTitle(prev => ({ ...prev, mesoReward: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <Button 
                    variant="outline" 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('🚫 취소 버튼 클릭됨');
                      setIsCreateDialogOpen(false);
                    }}
                  >
                    취소
                  </Button>
                  <Button 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('🎯 칭호 생성하기 버튼 클릭됨');
                      handleCreateTitle();
                    }}
                    className="bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    type="button"
                    disabled={isCreating}
                  >
                    {isCreating ? "생성 중..." : "칭호 생성하기"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* 필터 및 통계 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-white shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl mb-2">🏆</div>
            <div className="text-lg font-bold text-purple-800">{totalTitles}</div>
            <div className="text-sm text-purple-600">총 칭호</div>
          </CardContent>
        </Card>
        <Card className="bg-white shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl mb-2">⚡</div>
            <div className="text-lg font-bold text-purple-800">{autoTitles}</div>
            <div className="text-sm text-purple-600">자동 지급</div>
          </CardContent>
        </Card>
        <Card className="bg-white shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl mb-2">👋</div>
            <div className="text-lg font-bold text-purple-800">{totalTitles - autoTitles}</div>
            <div className="text-sm text-purple-600">수동 지급</div>
          </CardContent>
        </Card>
        <Card className="bg-white shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl mb-2">🎁</div>
            <div className="text-lg font-bold text-purple-800">{limitedTitles}</div>
            <div className="text-sm text-purple-600">한정 칭호</div>
          </CardContent>
        </Card>
        <Card className="bg-white shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl mb-2">✨</div>
            <div className="text-lg font-bold text-purple-800">{availableLimitedTitles}</div>
            <div className="text-sm text-purple-600">활성 한정</div>
          </CardContent>
        </Card>
      </div>

      {/* 필터 */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-white shadow-sm">
          <CardContent className="p-4">
            <Label className="text-purple-800 font-semibold">카테고리 필터</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 보기</SelectItem>
                <SelectItem value="learning">배움</SelectItem>
                <SelectItem value="character">인성</SelectItem>
                <SelectItem value="special">특별</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
        
        <Card className="bg-white shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Label className="text-purple-800 font-semibold">한정 칭호만</Label>
              <Checkbox 
                checked={showLimitedOnly}
                onCheckedChange={(checked) => setShowLimitedOnly(Boolean(checked))}
              />
            </div>
            <p className="text-xs text-gray-600 mt-2">기간 제한이 있는 칭호만 표시</p>
          </CardContent>
        </Card>
        
        <Card className="bg-white shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-lg font-bold text-purple-800">{filteredTitles.length}</div>
            <div className="text-sm text-purple-600">필터된 칭호</div>
          </CardContent>
        </Card>
      </div>

      {/* 칭호 목록 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Crown className="w-5 h-5" />
            👑 생성된 칭호 목록 ({filteredTitles.length}개)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTitles.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">🏆</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">생성된 칭호가 없습니다</h3>
              <p className="text-gray-500 mb-4">
                {selectedCategory !== "all" || showLimitedOnly 
                  ? "필터 조건에 맞는 칭호가 없습니다. 필터를 변경해보세요."
                  : "새로운 칭호를 만들어서 학생들에게 동기를 부여해보세요!"
                }
              </p>
              {selectedCategory !== "all" || showLimitedOnly ? (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSelectedCategory("all");
                    setShowLimitedOnly(false);
                  }}
                >
                  <Filter className="w-4 h-4 mr-2" />
                  필터 초기화
                </Button>
              ) : (
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  첫 칭호 만들기
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTitles.map((title) => (
                <Card
                  key={title.id}
                  className="border-2 hover:border-purple-300 transition-colors cursor-pointer"
                  onClick={() => handleTitleClick(title)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{title.emoji}</span>
                        <div>
                          <h3 className="font-semibold text-purple-900">{title.name}</h3>
                          <p className="text-xs text-gray-500 line-clamp-1">{title.description}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditTitle(title);
                          }}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteTitle(title.id);
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <Badge className={getRarityColor(title.rarity)}>
                        {getRarityName(title.rarity)}
                      </Badge>
                      <Badge className={getCategoryColor(title.category)}>
                        {getCategoryIcon(title.category)}
                        <span className="ml-1">{getCategoryName(title.category)}</span>
                      </Badge>
                      {title.isLimited && (
                        <Badge variant="destructive">
                          <Gift className="w-3 h-3 mr-1" />
                          한정
                        </Badge>
                      )}
                      {!title.isActive && (
                        <Badge variant="secondary">
                          비활성
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-4 text-sm">
                        {title.expReward > 0 && (
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-600" />
                            <span>{title.expReward} EXP</span>
                          </div>
                        )}
                        {title.mesoReward > 0 && (
                          <div className="flex items-center gap-1">
                            <span className="text-yellow-600">💰</span>
                            <span>{title.mesoReward} 메소</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <span>{title.isAutoAward ? "🤖 자동지급" : "👤 수동지급"}</span>
                        {title.conditions.length > 0 && (
                          <span>• {title.conditions.length}개 조건</span>
                        )}
                        {title.isLimited && title.limitedPeriod && (
                          <span>• {title.limitedPeriod.eventName}</span>
                        )}
                      </div>

                      {!title.isAutoAward && title.conditionDescription && (
                        <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                          {title.conditionDescription}
                        </p>
                      )}

                      {title.conditions.length > 0 && (
                        <div className="text-xs text-gray-600">
                          <div className="font-medium">달성 조건:</div>
                          {title.conditions.map((condition, index) => (
                            <div key={index} className="ml-2">
                              • {getConditionTypeName(condition.type)} {condition.operator} {condition.target}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t">
                      <Button 
                        size="sm" 
                        className="w-full bg-purple-600 hover:bg-purple-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTitleClick(title);
                        }}
                      >
                        <Award className="w-3 h-3 mr-2" />
                        학생에게 지급하기
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 칭호 수정 Dialog */}
      <Dialog 
        open={isEditDialogOpen} 
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            // 다이얼로그가 닫힐 때 편집 상태 초기화
            setEditingTitle(null);
            setNewTitle({
              name: "",
              description: "",
              emoji: "🏆",
              rarity: "common",
              category: "learning",
              conditions: [],
              conditionDescription: "",
              isActive: true,
              isAutoAward: true,
              isLimited: false,
              limitedPeriod: {
                startDate: new Date(),
                endDate: new Date(),
                eventName: ""
              },
              expReward: 0,
              mesoReward: 0
            });
            console.log('🔄 칭호 수정 다이얼로그 닫힘 - 편집 상태 초기화');
          }
        }}
      >
        <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>칭호 수정하기</DialogTitle>
            <DialogDescription>
              기존 칭호의 정보를 수정할 수 있습니다.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* 기본 정보 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>칭호 이름</Label>
                <Input
                  value={newTitle.name}
                  onChange={(e) => setNewTitle(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="칭호 이름을 입력하세요"
                />
              </div>
              <div>
                <Label>이모지</Label>
                <Input
                  value={newTitle.emoji}
                  onChange={(e) => setNewTitle(prev => ({ ...prev, emoji: e.target.value }))}
                  placeholder="🏆"
                />
              </div>
            </div>

            <div>
              <Label>설명</Label>
              <Textarea
                value={newTitle.description}
                onChange={(e) => setNewTitle(prev => ({ ...prev, description: e.target.value }))}
                placeholder="칭호에 대한 설명을 입력하세요"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>희귀도</Label>
                <Select value={newTitle.rarity} onValueChange={(value: any) => setNewTitle(prev => ({ ...prev, rarity: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="common">일반</SelectItem>
                    <SelectItem value="rare">레어</SelectItem>
                    <SelectItem value="epic">에픽</SelectItem>
                    <SelectItem value="legendary">전설</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>카테고리</Label>
                <Select value={newTitle.category} onValueChange={(value: any) => setNewTitle(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="learning">배움</SelectItem>
                    <SelectItem value="character">인성</SelectItem>
                    <SelectItem value="special">특별</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                취소
              </Button>
              <Button onClick={handleUpdateTitle}>
                칭호 수정하기
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 칭호 지급 Dialog */}
      <Dialog 
        open={isGrantDialogOpen} 
        onOpenChange={(open) => {
          setIsGrantDialogOpen(open);
          if (!open) {
            // 다이얼로그가 닫힐 때 선택된 칭호 초기화
            setSelectedTitleForGrant(null);
            console.log('🔄 칭호 지급 다이얼로그 닫힘 - 선택 상태 초기화');
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              칭호 지급: {selectedTitleForGrant?.name}
            </DialogTitle>
            <DialogDescription>
              이 칭호를 받을 학생을 선택하세요.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedTitleForGrant && (
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{selectedTitleForGrant.emoji}</span>
                  <div>
                    <h3 className="font-semibold text-purple-900">{selectedTitleForGrant.name}</h3>
                    <p className="text-sm text-purple-700">{selectedTitleForGrant.description}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge className={getRarityColor(selectedTitleForGrant.rarity)}>
                    {getRarityName(selectedTitleForGrant.rarity)}
                  </Badge>
                  <Badge className={getCategoryColor(selectedTitleForGrant.category)}>
                    {getCategoryName(selectedTitleForGrant.category)}
                  </Badge>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 max-h-80 overflow-y-auto">
              {students.map((student) => {
                const hasTitle = student.personalData.titles.some(t => t.titleId === selectedTitleForGrant?.id);
                
                return (
                  <Button
                    key={student.id}
                    variant={hasTitle ? "secondary" : "outline"}
                    disabled={hasTitle}
                    onClick={() => handleGrantTitle(student.id)}
                    className="p-4 h-auto justify-start"
                  >
                    <div className="text-left">
                      <div className="font-semibold">{student.name}</div>
                      <div className="text-xs text-gray-500">
                        {hasTitle ? "이미 보유 중" : `Lv.${student.level} • ${student.job}`}
                      </div>
                    </div>
                  </Button>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}