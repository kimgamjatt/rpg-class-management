import { useState } from "react";
import { useClass, Mission } from "./ClassContext";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Plus, Target, Brain, BookOpen, Palette, Heart, Zap, MessageSquare, Upload, Image, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface SubmissionMissionCreateDialogProps {
  trigger: React.ReactNode;
}

export function SubmissionMissionCreateDialog({ trigger }: SubmissionMissionCreateDialogProps) {
  const { students, assignMission } = useClass();
  const [open, setOpen] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<{ id: string; url: string; name: string }[]>([]);
  const [newMission, setNewMission] = useState({
    title: "",
    description: "",
    type: "completion" as Mission["type"],
    isRepeatable: false,
    isStudentCheckable: false,
    relatedAbilities: {
      intelligence: 0,
      diligence: 0,
      creativity: 0,
      character: 0,
      fitness: 0,
      communication: 0
    },
    expReward: 50,
    mesoReward: 100,
    attachments: [] as string[] // 첨부파일 URL들
  });

  const abilities = [
    { key: 'intelligence', name: '지력', icon: Brain, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { key: 'diligence', name: '성실성', icon: BookOpen, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { key: 'creativity', name: '창의력', icon: Palette, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { key: 'character', name: '인성', icon: Heart, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { key: 'fitness', name: '체력', icon: Zap, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { key: 'communication', name: '의사소통', icon: MessageSquare, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' }
  ];

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const imageUrl = e.target?.result as string;
          const newImage = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            url: imageUrl,
            name: file.name
          };
          setUploadedImages(prev => [...prev, newImage]);
          setNewMission(prev => ({
            ...prev,
            attachments: [...prev.attachments, imageUrl]
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (imageId: string) => {
    setUploadedImages(prev => {
      const imageToRemove = prev.find(img => img.id === imageId);
      const filteredImages = prev.filter(img => img.id !== imageId);
      
      if (imageToRemove) {
        setNewMission(prevMission => ({
          ...prevMission,
          attachments: prevMission.attachments.filter(url => url !== imageToRemove.url)
        }));
      }
      
      return filteredImages;
    });
  };

  const handleAssignMission = () => {
    if (selectedStudents.length > 0 && newMission.title) {
      console.log('🐛 제출 미션 생성 시작:', {
        title: newMission.title,
        selectedStudents: selectedStudents.length,
        missionData: newMission
      });
      
      selectedStudents.forEach(studentId => {
        const missionToAssign = {
          ...newMission,
          title: newMission.title.includes('📤') ? newMission.title : `📤 ${newMission.title}`, // 제출 미션 식별자 추가
          type: "completion" as Mission["type"], // 제출 미션은 항상 완료형
          isRepeatable: false, // 제출 미션은 반복 불가
          isStudentCheckable: false // 제출 미션은 선생님만 확인 가능
        };
        
        console.log('🐛 학생에게 제출 미션 할당:', {
          studentId,
          originalTitle: newMission.title,
          finalTitle: missionToAssign.title,
          hasSubmissionEmoji: missionToAssign.title.includes('📤')
        });
        
        assignMission(studentId, missionToAssign);
      });
      
      // 폼 초기화 (제출 미션은 반복설정과 자가체크 모두 false)
      setNewMission({
        title: "",
        description: "",
        type: "completion",
        isRepeatable: false,
        isStudentCheckable: false,
        relatedAbilities: {
          intelligence: 0,
          diligence: 0,
          creativity: 0,
          character: 0,
          fitness: 0,
          communication: 0
        },
        expReward: 50,
        mesoReward: 100,
        attachments: []
      });
      setUploadedImages([]);
      setSelectedStudents([]);
      setSelectAll(false);
      setOpen(false);
    }
  };

  const handleSelectAllToggle = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedStudents(students.map(s => s.id));
    } else {
      setSelectedStudents([]);
    }
  };

  const handleStudentToggle = (studentId: string, checked: boolean) => {
    if (checked) {
      setSelectedStudents(prev => [...prev, studentId]);
    } else {
      setSelectedStudents(prev => prev.filter(id => id !== studentId));
      setSelectAll(false);
    }
  };

  const handleAbilityChange = (abilityKey: string, value: number) => {
    setNewMission(prev => ({
      ...prev,
      relatedAbilities: {
        ...prev.relatedAbilities,
        [abilityKey]: value
      }
    }));
  };

  // 선택된 능력치 확인
  const selectedAbilities = Object.entries(newMission.relatedAbilities).filter(([_, value]) => value > 0);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-blue-700">
            <Upload className="w-5 h-5" />
            📤 새 제출 미션 생성
          </DialogTitle>
          <DialogDescription className="text-blue-600">
            학생들이 과제를 제출할 수 있는 미션을 만들어보세요!
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 1단계: 미션 제목 */}
          <div className="space-y-2">
            <Label className="text-blue-800 font-semibold text-base">✨ 미션 제목</Label>
            <Input
              value={newMission.title}
              onChange={(e) => setNewMission(prev => ({ ...prev, title: e.target.value }))}
              placeholder="예: 독서감상문 작성하여 제출하기"
              className="border-blue-200 focus:border-blue-400 text-base"
            />
          </div>

          {/* 2단계: 미션 설명 */}
          <div className="space-y-2">
            <Label className="text-blue-800 font-semibold text-base">📝 미션 설명</Label>
            <Textarea
              value={newMission.description}
              onChange={(e) => setNewMission(prev => ({ ...prev, description: e.target.value }))}
              placeholder="제출 미션의 상세 내용과 제출 방법을 입력하세요..."
              className="border-blue-200 focus:border-blue-400 min-h-20 text-base"
            />
          </div>

          {/* 3단계: 참고 자료 업로드 (미션 유형 대신) */}
          <div className="space-y-4">
            <Label className="text-blue-800 font-semibold text-base">📸 참고 자료 업로드</Label>
            <div className="p-4 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50">
              <div className="text-center">
                <Upload className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <p className="text-blue-700 font-medium mb-2">미션 참고 자료를 업로드하세요</p>
                <p className="text-blue-600 text-sm mb-4">예시 이미지, 양식, 샘플 등을 첨부할 수 있어요</p>
                <label className="cursor-pointer">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    <Image className="w-4 h-4" />
                    이미지 선택하기
                  </div>
                </label>
              </div>
            </div>

            {/* 업로드된 이미지 미리보기 */}
            {uploadedImages.length > 0 && (
              <div className="space-y-3">
                <Label className="text-blue-700 font-medium">📎 업로드된 참고 자료 ({uploadedImages.length}개)</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {uploadedImages.map((image) => (
                    <div key={image.id} className="relative group">
                      <ImageWithFallback
                        src={image.url}
                        alt={image.name}
                        className="w-full aspect-square object-cover rounded-lg border-2 border-blue-200"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeImage(image.id)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white text-xs p-2 rounded-b-lg">
                        {image.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 4단계: 관련 능력치 */}
          <div className="space-y-4">
            <Label className="text-blue-700 font-semibold text-base">🧠 관련 능력치 (다중 선택 가능)</Label>
            <div className="grid grid-cols-3 gap-3">
              {abilities.map(ability => (
                <div key={ability.key} className={`p-3 rounded-lg border-2 ${ability.borderColor} ${ability.bgColor}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <ability.icon className={`w-4 h-4 ${ability.color}`} />
                    <span className={`font-medium ${ability.color} text-sm`}>{ability.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      max="10"
                      value={newMission.relatedAbilities[ability.key as keyof typeof newMission.relatedAbilities]}
                      onChange={(e) => handleAbilityChange(ability.key, parseInt(e.target.value) || 0)}
                      className="w-16 text-center border-gray-200"
                      placeholder="0"
                    />
                    <span className="text-sm text-gray-600">점</span>
                  </div>
                </div>
              ))}
            </div>
            {selectedAbilities.length > 0 && (
              <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                <p className="text-purple-700 font-medium text-sm mb-2">선택된 능력치:</p>
                <div className="flex flex-wrap gap-2">
                  {selectedAbilities.map(([key, value]) => {
                    const ability = abilities.find(a => a.key === key);
                    return ability ? (
                      <Badge key={key} className="bg-purple-100 text-purple-700">
                        {ability.name} +{value}점
                      </Badge>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 5단계: 보상 설정 (제출 미션은 완료형만) */}
          <div className="space-y-4">
            <Label className="text-blue-700 font-semibold text-base">🎁 보상 설정</Label>
            
            <div className="grid grid-cols-2 gap-4 p-4 bg-green-50 rounded-lg border-2 border-green-200">
              <div className="space-y-2">
                <Label className="text-green-600 font-medium flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  ✨ 경험치 (EXP)
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="10"
                    max="500"
                    value={newMission.expReward}
                    onChange={(e) => setNewMission(prev => ({ ...prev, expReward: parseInt(e.target.value) || 50 }))}
                    className="border-green-200 focus:border-green-400"
                  />
                  <span className="text-green-600 text-sm">EXP</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-green-600 font-medium flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  🪙 메소
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    max="1000"
                    value={newMission.mesoReward}
                    onChange={(e) => setNewMission(prev => ({ ...prev, mesoReward: parseInt(e.target.value) || 100 }))}
                    className="border-green-200 focus:border-green-400"
                  />
                  <span className="text-green-600 text-sm">메소</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-gray-200">
              <p className="text-gray-700 font-medium text-sm">
                💰 제출 완료 보상: {newMission.expReward} EXP + {newMission.mesoReward} 메소
                {selectedAbilities.length > 0 && ` + 능력치 ${selectedAbilities.length}개`}
                {uploadedImages.length > 0 && ` + 참고자료 ${uploadedImages.length}개`}
              </p>
            </div>
          </div>

          {/* 6단계: 학생 선택 */}
          <div className="space-y-3">
            <Label className="text-blue-700 font-semibold text-base">👥 대상 학생 선택</Label>
            <div className="flex items-center space-x-2 p-3 bg-white rounded-lg border border-blue-200">
              <Switch 
                checked={selectAll} 
                onCheckedChange={handleSelectAllToggle}
              />
              <span className="font-medium text-blue-600">전체 선택 ({students.length}명)</span>
            </div>
            <div className="grid grid-cols-3 gap-3 max-h-40 overflow-y-auto">
              {students.map(student => (
                <div key={student.id} className="flex items-center space-x-2 p-2 bg-white rounded-lg border border-blue-100">
                  <Switch 
                    checked={selectedStudents.includes(student.id)}
                    onCheckedChange={(checked) => handleStudentToggle(student.id, checked)}
                  />
                  <span className="text-sm text-blue-600">{student.name}</span>
                </div>
              ))}
            </div>
            {selectedStudents.length > 0 && (
              <div className="p-2 bg-blue-100 rounded-lg text-center text-sm text-blue-600 font-medium">
                ✨ {selectedStudents.length}명이 선택되었어요!
              </div>
            )}
          </div>

          {/* 미션 할당 버튼 */}
          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              취소
            </Button>
            <Button 
              onClick={handleAssignMission}
              disabled={selectedStudents.length === 0 || !newMission.title}
              className="flex-1 bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-500 border-2 border-blue-300"
            >
              <Target className="w-4 h-4 mr-2" />
              제출 미션 할당하기 ({selectedStudents.length}명) 📤
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}