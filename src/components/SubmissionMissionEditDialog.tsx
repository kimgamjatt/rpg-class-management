import { useState, useEffect } from "react";
import { useClass } from "./ClassContext";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Edit, Brain, BookOpen, Palette, Heart, Zap, MessageSquare, Upload, Image, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Label } from "./ui/label";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface SubmissionMissionEditDialogProps {
  trigger: React.ReactNode;
  mission: any;
  onClose: () => void;
}

export function SubmissionMissionEditDialog({ trigger, mission, onClose }: SubmissionMissionEditDialogProps) {
  const { students, setStudents } = useClass();
  const [open, setOpen] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<{ id: string; url: string; name: string }[]>([]);
  const [editedMission, setEditedMission] = useState({
    title: "",
    description: "",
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
    attachments: [] as string[]
  });

  const abilities = [
    { key: 'intelligence', name: '지력', icon: Brain, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { key: 'diligence', name: '성실성', icon: BookOpen, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { key: 'creativity', name: '창의력', icon: Palette, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { key: 'character', name: '인성', icon: Heart, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { key: 'fitness', name: '체력', icon: Zap, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { key: 'communication', name: '의사소통', icon: MessageSquare, color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' }
  ];

  useEffect(() => {
    if (mission && open) {
      setEditedMission({
        title: mission.title || "",
        description: mission.description || "",
        relatedAbilities: mission.relatedAbilities || {
          intelligence: 0,
          diligence: 0,
          creativity: 0,
          character: 0,
          fitness: 0,
          communication: 0
        },
        expReward: mission.expReward || 50,
        mesoReward: mission.mesoReward || 100,
        attachments: mission.attachments || []
      });
      // 기존 첨부파일이 있다면 이미지로 변환
      if (mission.attachments) {
        const existingImages = mission.attachments.map((url: string, index: number) => ({
          id: `existing-${index}`,
          url: url,
          name: `기존 이미지 ${index + 1}`
        }));
        setUploadedImages(existingImages);
      }
    }
  }, [mission, open]);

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
          setEditedMission(prev => ({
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
        setEditedMission(prevMission => ({
          ...prevMission,
          attachments: prevMission.attachments.filter(url => url !== imageToRemove.url)
        }));
      }
      
      return filteredImages;
    });
  };

  const handleUpdateMission = () => {
    if (editedMission.title && mission) {
      try {
        let updatedCount = 0;
        
        setStudents(prevStudents => {
          return prevStudents.map(student => {
            const updatedMissions = student.missions.map(m => {
              if (m.title === mission.title) {
                updatedCount++;
                return {
                  ...m,
                  title: editedMission.title,
                  description: editedMission.description,
                  relatedAbilities: editedMission.relatedAbilities,
                  expReward: editedMission.expReward,
                  mesoReward: editedMission.mesoReward,
                  attachments: editedMission.attachments
                };
              }
              return m;
            });
            
            return {
              ...student,
              missions: updatedMissions
            };
          });
        });
        
        if (updatedCount > 0) {
          // 성공 토스트는 Context 함수에서 처리하지 않으므로 여기서 처리
          const { toast } = require('sonner@2.0.3');
          toast.success(`"${mission.title}" 미션이 "${editedMission.title}"로 업데이트되었습니다. (총 ${updatedCount}개)`);
        }
        
        setOpen(false);
        onClose();
      } catch (error) {
        console.error('제출 미션 업데이트 실패:', error);
        const { toast } = require('sonner@2.0.3');
        toast.error('미션 업데이트 중 오류가 발생했습니다.');
      }
    }
  };

  const handleAbilityChange = (abilityKey: string, value: number) => {
    setEditedMission(prev => ({
      ...prev,
      relatedAbilities: {
        ...prev.relatedAbilities,
        [abilityKey]: value
      }
    }));
  };

  // 선택된 능력치 확인
  const selectedAbilities = Object.entries(editedMission.relatedAbilities).filter(([_, value]) => value > 0);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-blue-700">
            <Edit className="w-5 h-5" />
            📝 제출 미션 수정
          </DialogTitle>
          <DialogDescription className="text-blue-600">
            제출 미션의 내용을 수정해보세요!
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 미션 제목 */}
          <div className="space-y-2">
            <Label className="text-blue-800 font-semibold text-base">✨ 미션 제목</Label>
            <Input
              value={editedMission.title}
              onChange={(e) => setEditedMission(prev => ({ ...prev, title: e.target.value }))}
              placeholder="제출 미션 제목을 입력하세요"
              className="border-blue-200 focus:border-blue-400 text-base"
            />
          </div>

          {/* 미션 설명 */}
          <div className="space-y-2">
            <Label className="text-blue-800 font-semibold text-base">📝 미션 설명</Label>
            <Textarea
              value={editedMission.description}
              onChange={(e) => setEditedMission(prev => ({ ...prev, description: e.target.value }))}
              placeholder="제출 미션의 상세 내용과 제출 방법을 입력하세요..."
              className="border-blue-200 focus:border-blue-400 min-h-20 text-base"
            />
          </div>

          {/* 참고 자료 */}
          <div className="space-y-4">
            <Label className="text-blue-800 font-semibold text-base">📸 참고 자료</Label>
            <div className="p-4 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50">
              <div className="text-center">
                <Upload className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <p className="text-blue-700 font-medium mb-2">추가 참고 자료를 업로드하세요</p>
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
                    이미지 추가하기
                  </div>
                </label>
              </div>
            </div>

            {/* 업로드된 이미지 미리보기 */}
            {uploadedImages.length > 0 && (
              <div className="space-y-3">
                <Label className="text-blue-700 font-medium">📎 참고 자료 ({uploadedImages.length}개)</Label>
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

          {/* 관련 능력치 */}
          <div className="space-y-4">
            <Label className="text-blue-700 font-semibold text-base">🧠 관련 능력치</Label>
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
                      value={editedMission.relatedAbilities[ability.key as keyof typeof editedMission.relatedAbilities]}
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

          {/* 보상 설정 */}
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
                    value={editedMission.expReward}
                    onChange={(e) => setEditedMission(prev => ({ ...prev, expReward: parseInt(e.target.value) || 50 }))}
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
                    value={editedMission.mesoReward}
                    onChange={(e) => setEditedMission(prev => ({ ...prev, mesoReward: parseInt(e.target.value) || 100 }))}
                    className="border-green-200 focus:border-green-400"
                  />
                  <span className="text-green-600 text-sm">메소</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-gray-200">
              <p className="text-gray-700 font-medium text-sm">
                💰 수정된 보상: {editedMission.expReward} EXP + {editedMission.mesoReward} 메소
                {selectedAbilities.length > 0 && ` + 능력치 ${selectedAbilities.length}개`}
                {uploadedImages.length > 0 && ` + 참고자료 ${uploadedImages.length}개`}
              </p>
            </div>
          </div>

          {/* 수정 버튼 */}
          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              취소
            </Button>
            <Button 
              onClick={handleUpdateMission}
              disabled={!editedMission.title}
              className="flex-1 bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-500 border-2 border-blue-300"
            >
              <Edit className="w-4 h-4 mr-2" />
              미션 수정하기 📝
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}