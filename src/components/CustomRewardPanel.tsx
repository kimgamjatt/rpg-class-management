import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Label } from "./ui/label";
import { ScrollArea } from "./ui/scroll-area";
import { Checkbox } from "./ui/checkbox";
import { 
  Gift, 
  Star, 
  Heart, 
  Sparkles, 
  Award,
  Users,
  Wand2,
  Plus,
  Send,
  Crown,
  Diamond,
  Coins,
  Trophy,
  Target,
  BookOpen,
  Palette,
  Zap,
  MessageSquare,
  User,
  TrendingDown,
  DollarSign,
  AlertTriangle
} from "lucide-react";

export function CustomRewardPanel() {
  const { students, addItemToStudent, addPraiseCardToStudent, addExperience, addMeso, addDiamond, removeMeso, addNotification } = useClass();
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [bulkRewardType, setBulkRewardType] = useState("");

  // 아이템 생성 상태
  const [itemForm, setItemForm] = useState({
    name: "",
    description: "",
    type: "equipment" as "equipment" | "accessory" | "consumable" | "special",
    rarity: "common" as "common" | "rare" | "epic" | "legendary",
    expBonus: 0,
    mesoBonus: 0,
    abilityBonus: {
      intelligence: 0,
      diligence: 0,
      creativity: 0,
      character: 0,
      fitness: 0,
      communication: 0
    }
  });

  // 칭찬카드 생성 상태
  const [praiseForm, setPraiseForm] = useState({
    title: "",
    description: "",
    category: "academic" as "academic" | "character" | "creativity" | "cooperation" | "leadership",
    rarity: "bronze" as "bronze" | "silver" | "gold" | "diamond",
    message: "",
    givenBy: "선생님"
  });

  // 일괄 보상 상태
  const [bulkReward, setBulkReward] = useState({
    exp: 0,
    meso: 0,
    diamond: 0,
    reason: ""
  });

  // 세금 징수 상태
  const [taxForm, setTaxForm] = useState({
    amount: 0,
    reason: ""
  });

  const handleStudentSelection = (studentId: string, checked: boolean) => {
    if (checked) {
      setSelectedStudents([...selectedStudents, studentId]);
    } else {
      setSelectedStudents(selectedStudents.filter(id => id !== studentId));
    }
  };

  const selectAllStudents = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(s => s.id));
    }
  };

  const giveItemToSelected = () => {
    if (selectedStudents.length === 0 || !itemForm.name) return;

    selectedStudents.forEach(studentId => {
      const student = students.find(s => s.id === studentId);
      if (student) {
        addItemToStudent(studentId, {
          name: itemForm.name,
          description: itemForm.description,
          type: itemForm.type,
          rarity: itemForm.rarity,
          effects: {
            expBonus: itemForm.expBonus > 0 ? itemForm.expBonus : undefined,
            mesoBonus: itemForm.mesoBonus > 0 ? itemForm.mesoBonus : undefined,
            abilityBonus: Object.fromEntries(
              Object.entries(itemForm.abilityBonus).filter(([_, value]) => value > 0)
            )
          }
        });
      }
    });

    addNotification({
      type: "success",
      title: "아이템 지급 완료",
      message: `${selectedStudents.length}명의 학생에게 "${itemForm.name}" 아이템을 지급했습니다.`
    });

    // 폼 초기화
    setItemForm({
      name: "",
      description: "",
      type: "equipment",
      rarity: "common",
      expBonus: 0,
      mesoBonus: 0,
      abilityBonus: {
        intelligence: 0,
        diligence: 0,
        creativity: 0,
        character: 0,
        fitness: 0,
        communication: 0
      }
    });
    setSelectedStudents([]);
  };

  const givePraiseCardToSelected = () => {
    if (selectedStudents.length === 0 || !praiseForm.title) return;

    selectedStudents.forEach(studentId => {
      const student = students.find(s => s.id === studentId);
      if (student) {
        addPraiseCardToStudent(studentId, {
          title: praiseForm.title,
          description: praiseForm.description,
          category: praiseForm.category,
          rarity: praiseForm.rarity,
          message: praiseForm.message,
          givenBy: praiseForm.givenBy
        });
      }
    });

    addNotification({
      type: "success",
      title: "칭찬카드 지급 완료",
      message: `${selectedStudents.length}명의 학생에게 "${praiseForm.title}" 칭찬카드를 지급했습니다.`
    });

    // 폼 초기화
    setPraiseForm({
      title: "",
      description: "",
      category: "academic",
      rarity: "bronze",
      message: "",
      givenBy: "선생님"
    });
    setSelectedStudents([]);
  };

  const giveBulkReward = () => {
    if (selectedStudents.length === 0) return;

    selectedStudents.forEach(studentId => {
      if (bulkReward.exp > 0) addExperience(studentId, bulkReward.exp);
      if (bulkReward.meso > 0) addMeso(studentId, bulkReward.meso);
      if (bulkReward.diamond > 0) addDiamond(studentId, bulkReward.diamond);
    });

    const rewards = [];
    if (bulkReward.exp > 0) rewards.push(`${bulkReward.exp} EXP`);
    if (bulkReward.meso > 0) rewards.push(`${bulkReward.meso} 메소`);
    if (bulkReward.diamond > 0) rewards.push(`${bulkReward.diamond} 다이아`);

    addNotification({
      type: "success",
      title: "일괄 보상 지급 완료",
      message: `${selectedStudents.length}명의 학생에게 ${rewards.join(', ')}를 지급했습니다.${bulkReward.reason ? ` (사유: ${bulkReward.reason})` : ""}`
    });

    // 폼 초기화
    setBulkReward({
      exp: 0,
      meso: 0,
      diamond: 0,
      reason: ""
    });
    setSelectedStudents([]);
  };

  // 세금 징수 함수
  const collectTax = () => {
    if (selectedStudents.length === 0 || taxForm.amount <= 0) return;

    let totalCollected = 0;
    const failedStudents: string[] = [];

    selectedStudents.forEach(studentId => {
      const student = students.find(s => s.id === studentId);
      if (student && student.meso >= taxForm.amount) {
        removeMeso(studentId, taxForm.amount);
        totalCollected += taxForm.amount;
      } else {
        failedStudents.push(student?.name || '알 수 없는 학생');
      }
    });

    if (failedStudents.length > 0) {
      addNotification({
        type: "warning",
        title: "세금 징수 부분 완료",
        message: `${selectedStudents.length - failedStudents.length}명에게서 세금을 징수했습니다. ${failedStudents.length}명은 잔액 부족으로 실패했습니다.${taxForm.reason ? ` (사유: ${taxForm.reason})` : ""}`
      });
    } else {
      addNotification({
        type: "success",
        title: "세금 징수 완료",
        message: `${selectedStudents.length}명에게서 총 ${totalCollected.toLocaleString()} 메소를 징수했습니다.${taxForm.reason ? ` (사유: ${taxForm.reason})` : ""}`
      });
    }

    // 폼 초기화
    setTaxForm({
      amount: 0,
      reason: ""
    });
    setSelectedStudents([]);
  };

  // 잔액 부족 학생 확인
  const getInsufficientFundsStudents = () => {
    return selectedStudents.filter(studentId => {
      const student = students.find(s => s.id === studentId);
      return student && student.meso < taxForm.amount;
    });
  };

  const insufficientFundsStudents = getInsufficientFundsStudents();

  const abilities = [
    { key: 'intelligence', name: '지력', icon: BookOpen },
    { key: 'diligence', name: '성실성', icon: Target },
    { key: 'creativity', name: '창의력', icon: Palette },
    { key: 'character', name: '인성', icon: Heart },
    { key: 'fitness', name: '체력', icon: Zap },
    { key: 'communication', name: '의사소통', icon: MessageSquare }
  ];

  const rarityColors = {
    common: "bg-gray-100 text-gray-800 border-gray-300",
    rare: "bg-blue-100 text-blue-800 border-blue-300",
    epic: "bg-purple-100 text-purple-800 border-purple-300",
    legendary: "bg-yellow-100 text-yellow-800 border-yellow-300"
  };

  const rarityIcons = {
    bronze: "🥉",
    silver: "🥈", 
    gold: "🥇",
    diamond: "💎"
  };

  return (
    <div className="space-y-6">
      {/* 헤더 영역 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Gift className="w-6 h-6 text-emerald-600" />
          <h1 className="text-emerald-800 text-center font-semibold text-xl">
            🎁 맞춤형 관리 시스템
          </h1>
          <Gift className="w-6 h-6 text-emerald-600" />
        </div>
        <p className="text-emerald-700 text-center font-medium">
          학생들에게 특별한 아이템과 칭찬카드를 맞춤 제작하여 지급하고, 세금도 징수해보세요! ✨
        </p>
      </div>

      {/* 학생 선택 영역 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-800">
            <Users className="w-5 h-5" />
            학생 선택 ({selectedStudents.length}/{students.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 mb-4">
            <Button
              variant="outline"
              onClick={selectAllStudents}
              className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
            >
              {selectedStudents.length === students.length ? "전체 해제" : "전체 선택"}
            </Button>
            <span className="text-emerald-600 text-sm">
              {selectedStudents.length > 0 ? `${selectedStudents.length}명 선택됨` : "학생을 선택해주세요"}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {students.map(student => (
              <div
                key={student.id}
                className={`p-3 rounded-lg border-2 transition-all cursor-pointer ${
                  selectedStudents.includes(student.id)
                    ? "border-emerald-300 bg-emerald-50"
                    : "border-gray-200 bg-gray-50 hover:border-emerald-200"
                }`}
                onClick={() => handleStudentSelection(student.id, !selectedStudents.includes(student.id))}
              >
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedStudents.includes(student.id)}
                    onChange={() => {}}
                    className="data-[state=checked]:bg-emerald-600"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-emerald-800">{student.name}</div>
                    <div className="text-sm text-emerald-600 flex items-center gap-1">
                      Lv.{student.level} | <Coins className="w-3 h-3" /> {student.meso}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="items" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-emerald-100">
          <TabsTrigger value="items" className="data-[state=active]:bg-emerald-200">맞춤 아이템</TabsTrigger>
          <TabsTrigger value="praise" className="data-[state=active]:bg-emerald-200">칭찬카드</TabsTrigger>
          <TabsTrigger value="bulk" className="data-[state=active]:bg-emerald-200">일괄 보상</TabsTrigger>
          <TabsTrigger value="tax" className="data-[state=active]:bg-emerald-200">세금 징수</TabsTrigger>
        </TabsList>

        {/* 맞춤 아이템 탭 */}
        <TabsContent value="items" className="space-y-4">
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-800">
                <Wand2 className="w-5 h-5" />
                맞춤 아이템 제작
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-emerald-700 font-medium">아이템 이름</Label>
                  <Input
                    value={itemForm.name}
                    onChange={(e) => setItemForm({...itemForm, name: e.target.value})}
                    placeholder="예: 지혜의 펜, 용기의 배지"
                    className="border-emerald-200 focus:border-emerald-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-emerald-700 font-medium">아이템 유형</Label>
                  <Select value={itemForm.type} onValueChange={(value: any) => setItemForm({...itemForm, type: value})}>
                    <SelectTrigger className="border-emerald-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="equipment">⚔️ 장비</SelectItem>
                      <SelectItem value="accessory">💍 액세서리</SelectItem>
                      <SelectItem value="consumable">🧪 소모품</SelectItem>
                      <SelectItem value="special">✨ 특수</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-emerald-700 font-medium">아이템 설명</Label>
                <Textarea
                  value={itemForm.description}
                  onChange={(e) => setItemForm({...itemForm, description: e.target.value})}
                  placeholder="아이템의 특별한 효과나 의미를 설명해주세요..."
                  className="border-emerald-200 focus:border-emerald-400"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-emerald-700 font-medium">희귀도</Label>
                  <Select value={itemForm.rarity} onValueChange={(value: any) => setItemForm({...itemForm, rarity: value})}>
                    <SelectTrigger className="border-emerald-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="common">⚪ 일반</SelectItem>
                      <SelectItem value="rare">🔵 레어</SelectItem>
                      <SelectItem value="epic">🟣 에픽</SelectItem>
                      <SelectItem value="legendary">🟡 전설</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-emerald-700 font-medium">미리보기</Label>
                  <div className={`p-3 rounded-lg border-2 ${rarityColors[itemForm.rarity]}`}>
                    <div className="font-medium">{itemForm.name || "아이템 이름"}</div>
                    <div className="text-sm opacity-80">{itemForm.description || "아이템 설명"}</div>
                  </div>
                </div>
              </div>

              <Button
                onClick={giveItemToSelected}
                disabled={selectedStudents.length === 0 || !itemForm.name}
                className="w-full bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-500 hover:to-teal-500 border-2 border-emerald-300"
              >
                <Gift className="w-4 h-4 mr-2" />
                선택된 학생들에게 아이템 지급하기 🎁
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 칭찬카드 탭 */}
        <TabsContent value="praise" className="space-y-4">
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-800">
                <Heart className="w-5 h-5" />
                맞춤 칭찬카드 제작
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-emerald-700 font-medium">칭찬카드 제목</Label>
                  <Input
                    value={praiseForm.title}
                    onChange={(e) => setPraiseForm({...praiseForm, title: e.target.value})}
                    placeholder="예: 최고의 리더, 창의적 아티스트"
                    className="border-emerald-200 focus:border-emerald-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-emerald-700 font-medium">카테고리</Label>
                  <Select value={praiseForm.category} onValueChange={(value: any) => setPraiseForm({...praiseForm, category: value})}>
                    <SelectTrigger className="border-emerald-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="academic">📚 학업</SelectItem>
                      <SelectItem value="character">❤️ 인성</SelectItem>
                      <SelectItem value="creativity">🎨 창의성</SelectItem>
                      <SelectItem value="cooperation">🤝 협력</SelectItem>
                      <SelectItem value="leadership">👑 리더십</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-emerald-700 font-medium">칭찬 내용</Label>
                <Textarea
                  value={praiseForm.description}
                  onChange={(e) => setPraiseForm({...praiseForm, description: e.target.value})}
                  placeholder="이 학생의 어떤 점이 훌륭한지 구체적으로 적어주세요..."
                  className="border-emerald-200 focus:border-emerald-400"
                />
              </div>

              <Button
                onClick={givePraiseCardToSelected}
                disabled={selectedStudents.length === 0 || !praiseForm.title}
                className="w-full bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 border-2 border-pink-300"
              >
                <Heart className="w-4 h-4 mr-2" />
                선택된 학생들에게 칭찬카드 지급하기 💖
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 일괄 보상 탭 */}
        <TabsContent value="bulk" className="space-y-4">
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-800">
                <Sparkles className="w-5 h-5" />
                일괄 보상 지급
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-emerald-700 font-medium flex items-center gap-2">
                    <Star className="w-4 h-4" />
                    경험치 (EXP)
                  </Label>
                  <Input
                    type="number"
                    value={bulkReward.exp}
                    onChange={(e) => setBulkReward({...bulkReward, exp: parseInt(e.target.value) || 0})}
                    min="0"
                    placeholder="0"
                    className="border-emerald-200 focus:border-emerald-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-emerald-700 font-medium flex items-center gap-2">
                    <Coins className="w-4 h-4" />
                    메소
                  </Label>
                  <Input
                    type="number"
                    value={bulkReward.meso}
                    onChange={(e) => setBulkReward({...bulkReward, meso: parseInt(e.target.value) || 0})}
                    min="0"
                    placeholder="0"
                    className="border-emerald-200 focus:border-emerald-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-emerald-700 font-medium flex items-center gap-2">
                    <Diamond className="w-4 h-4" />
                    다이아
                  </Label>
                  <Input
                    type="number"
                    value={bulkReward.diamond}
                    onChange={(e) => setBulkReward({...bulkReward, diamond: parseInt(e.target.value) || 0})}
                    min="0"
                    placeholder="0"
                    className="border-emerald-200 focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-emerald-700 font-medium">지급 사유</Label>
                <Textarea
                  value={bulkReward.reason}
                  onChange={(e) => setBulkReward({...bulkReward, reason: e.target.value})}
                  placeholder="보상 지급 사유를 입력해주세요... (예: 체육대회 참가상, 월말 우수학생 보상)"
                  className="border-emerald-200 focus:border-emerald-400"
                />
              </div>

              <Button
                onClick={giveBulkReward}
                disabled={selectedStudents.length === 0 || (bulkReward.exp === 0 && bulkReward.meso === 0 && bulkReward.diamond === 0)}
                className="w-full bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500 border-2 border-emerald-300"
              >
                <Send className="w-4 h-4 mr-2" />
                선택된 학생들에게 보상 지급하기 ✨
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 세금 징수 탭 */}
        <TabsContent value="tax" className="space-y-4">
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-800">
                <TrendingDown className="w-5 h-5" />
                세금 징수
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 세금 설정 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-red-700 font-medium flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    징수할 금액 (메소)
                  </Label>
                  <Input
                    type="number"
                    value={taxForm.amount}
                    onChange={(e) => setTaxForm({...taxForm, amount: parseInt(e.target.value) || 0})}
                    min="0"
                    placeholder="0"
                    className="border-red-200 focus:border-red-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-red-700 font-medium">예상 총 징수액</Label>
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <span className="text-red-800 font-semibold">
                      {((selectedStudents.length - insufficientFundsStudents.length) * taxForm.amount).toLocaleString()} 메소
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-red-700 font-medium">징수 사유</Label>
                <Textarea
                  value={taxForm.reason}
                  onChange={(e) => setTaxForm({...taxForm, reason: e.target.value})}
                  placeholder="세금 징수 사유를 입력해주세요... (예: 학급 기금 모금, 체험 활동비)"
                  className="border-red-200 focus:border-red-400"
                />
              </div>

              {/* 경고 메시지 */}
              {insufficientFundsStudents.length > 0 && taxForm.amount > 0 && (
                <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                    <span className="font-medium text-orange-800">잔액 부족 경고</span>
                  </div>
                  <p className="text-sm text-orange-700">
                    {insufficientFundsStudents.length}명의 학생이 잔액이 부족합니다. 
                    이 학생들은 세금 징수에서 제외됩니다.
                  </p>
                </div>
              )}

              {/* 징수 미리보기 */}
              <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                <Label className="text-red-700 font-medium mb-2 block">징수 미리보기</Label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-red-700">선택된 학생 수:</span>
                    <span className="font-semibold">{selectedStudents.length}명</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-red-700">학생당 징수액:</span>
                    <span className="font-semibold">{taxForm.amount.toLocaleString()} 메소</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-red-700">예상 총 징수액:</span>
                    <span className="font-semibold text-red-800">
                      {((selectedStudents.length - insufficientFundsStudents.length) * taxForm.amount).toLocaleString()} 메소
                    </span>
                  </div>
                  {insufficientFundsStudents.length > 0 && (
                    <div className="flex items-center justify-between text-orange-600">
                      <span>잔액 부족으로 제외:</span>
                      <span className="font-semibold">{insufficientFundsStudents.length}명</span>
                    </div>
                  )}
                </div>
                {taxForm.reason && (
                  <div className="mt-2 text-sm text-red-600 bg-red-100 p-2 rounded">
                    📝 사유: {taxForm.reason}
                  </div>
                )}
              </div>

              <Button
                onClick={collectTax}
                disabled={selectedStudents.length === 0 || taxForm.amount <= 0}
                className="w-full bg-gradient-to-r from-red-400 to-orange-400 hover:from-red-500 hover:to-orange-500 border-2 border-red-300"
              >
                <Send className="w-4 h-4 mr-2" />
                선택된 학생들에게서 세금 징수하기 💸
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}