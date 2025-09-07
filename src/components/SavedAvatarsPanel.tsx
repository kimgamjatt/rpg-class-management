import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { 
  History,
  Eye,
  Trash2,
  Download,
  Image as ImageIcon,
  Calendar
} from 'lucide-react';
import { useClass } from './ClassContext';
import { toast } from 'sonner@2.0.3';

interface AvatarComposition {
  id: string;
  name: string;
  timestamp: number;
  layers: any[];
  preview: string;
}

interface SavedAvatarsPanelProps {
  student: any;
}

export function SavedAvatarsPanel({ student }: SavedAvatarsPanelProps) {
  const { students, updateStudentData } = useClass();
  const [savedAvatars, setSavedAvatars] = useState<AvatarComposition[]>([]);
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarComposition | null>(null);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);

  // 저장된 아바타 로드 - students 배열에서 최신 데이터를 실시간으로 가져오기
  useEffect(() => {
    console.log('SavedAvatarsPanel useEffect 실행:', {
      studentId: student?.id,
      studentsArrayLength: students.length,
      studentExists: !!student
    });
    
    // students 배열에서 현재 학생의 최신 데이터 찾기
    const currentStudent = students.find(s => s.id === student?.id);
    
    console.log('SavedAvatarsPanel - 학생 데이터 상세 확인:', {
      studentId: student?.id,
      studentName: student?.name,
      foundCurrentStudent: !!currentStudent,
      personalData: !!currentStudent?.personalData,
      savedAvatars: currentStudent?.personalData?.savedAvatars?.length || 0,
      savedAvatarsRaw: currentStudent?.personalData?.savedAvatars,
      currentStudentKeys: currentStudent ? Object.keys(currentStudent) : []
    });
    
    if (currentStudent?.personalData?.savedAvatars && Array.isArray(currentStudent.personalData.savedAvatars)) {
      console.log('저장된 아바타 배열 확인됨:', currentStudent.personalData.savedAvatars);
      setSavedAvatars(currentStudent.personalData.savedAvatars);
      console.log('setSavedAvatars 호출 완료 - 새로운 개수:', currentStudent.personalData.savedAvatars.length);
    } else {
      console.log('저장된 아바타 없음 또는 배열이 아님:', {
        exists: !!currentStudent?.personalData?.savedAvatars,
        isArray: Array.isArray(currentStudent?.personalData?.savedAvatars),
        type: typeof currentStudent?.personalData?.savedAvatars
      });
      setSavedAvatars([]);
    }
  }, [student?.id, students]); // student 객체 전체가 아닌 ID만 감지하도록 변경

  // 아바타 적용 (학생의 기본 캐릭터로 설정)
  const handleApplyAvatar = (avatar: AvatarComposition) => {
    if (!student) return;

    console.log('아바타 적용 시작:', {
      avatarId: avatar.id,
      avatarName: avatar.name,
      studentId: student.id,
      studentName: student.name
    });

    // 학생 데이터 업데이트 - 기본 캐릭터 이미지로 설정
    const updatedPersonalData = {
      ...student.personalData,
      characterImage: avatar.preview, // 캐릭터 이미지 업데이트
      currentAvatarId: avatar.id, // 현재 적용된 아바타 ID 저장
      characterEquipment: avatar.layers.reduce((acc: any, layer: any) => {
        acc[layer.category] = layer.id;
        return acc;
      }, {})
    };

    console.log('학생 데이터 업데이트:', {
      characterImage: updatedPersonalData.characterImage,
      currentAvatarId: updatedPersonalData.currentAvatarId
    });

    // personalData 업데이트
    updateStudentData(student.id, 'personalData', updatedPersonalData);
    
    // 학생 기본 아바타 URL도 업데이트 (모든 카드에서 표시될 이미지)
    updateStudentData(student.id, 'avatarUrl', avatar.preview);
    
    // 강제로 UI 새로고침을 위한 다중 이벤트 발생
    setTimeout(() => {
      // 다양한 이벤트를 발생시켜 모든 컴포넌트가 업데이트되도록 함
      window.dispatchEvent(new CustomEvent('avatarUpdated', { 
        detail: { 
          studentId: student.id, 
          avatarUrl: avatar.preview,
          characterImage: avatar.preview,
          currentAvatarId: avatar.id
        } 
      }));
      
      window.dispatchEvent(new CustomEvent('studentAvatarChanged', { 
        detail: { 
          studentId: student.id, 
          avatarUrl: avatar.preview,
          characterImage: avatar.preview
        } 
      }));
      
      // 학생 데이터 직접 변경 강제 감지
      window.dispatchEvent(new CustomEvent('studentDataUpdated', { 
        detail: { 
          studentId: student.id, 
          dataType: 'avatar',
          newValue: avatar.preview
        } 
      }));
    }, 50);
    
    // 추가 강제 업데이트 - 더 늦은 시점에서도 한 번 더
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('forceAvatarRefresh', { 
        detail: { 
          studentId: student.id, 
          avatarUrl: avatar.preview
        } 
      }));
    }, 200);
    
    toast.success(`🎉 \"${avatar.name}\" 아바타 적용 완료!`, {
      description: '모든 화면의 캐릭터가 새로운 아바타로 변경됩니다.',
      duration: 4000,
    });
  };

  // 아바타 삭제
  const handleDeleteAvatar = (avatarId: string) => {
    if (!student) return;
    
    if (!confirm('정말 이 아바타를 삭제하시겠습니까?')) {
      return;
    }

    const updatedAvatars = savedAvatars.filter(avatar => avatar.id !== avatarId);
    setSavedAvatars(updatedAvatars);

    // 학생 데이터 업데이트
    const updatedPersonalData = {
      ...student.personalData,
      savedAvatars: updatedAvatars
    };

    updateStudentData(student.id, 'personalData', updatedPersonalData);
    
    toast.success('아바타가 삭제되었습니다.');
  };

  // 아바타 다운로드
  const handleDownloadAvatar = (avatar: AvatarComposition) => {
    const link = document.createElement('a');
    link.href = avatar.preview;
    link.download = `${avatar.name}_${student.name}.png`;
    link.click();
    toast.success('아바타가 다운로드되었습니다!');
  };

  const currentAvatarId = student?.personalData?.currentAvatarId;

  if (savedAvatars.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <History className="w-5 h-5" />
            저장된 아바타
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 mb-2">저장된 아바타가 없습니다</p>
          <p className="text-sm text-gray-400">
            아바타를 만들고 저장해보세요!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <History className="w-5 h-5" />
            저장된 아바타 ({savedAvatars.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {savedAvatars.map((avatar) => {
              const isCurrentAvatar = currentAvatarId === avatar.id;
              
              return (
                <div
                  key={avatar.id}
                  className={`relative p-3 border rounded-lg hover:shadow-lg transition-all cursor-pointer ${
                    isCurrentAvatar 
                      ? 'ring-2 ring-purple-500 bg-purple-50 border-purple-300' 
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                  onClick={() => {
                    setSelectedAvatar(avatar);
                    setShowPreviewDialog(true);
                  }}
                >
                  {/* 현재 적용 중 표시 */}
                  {isCurrentAvatar && (
                    <Badge className="absolute -top-2 -right-2 bg-purple-500 text-white text-xs">
                      적용중
                    </Badge>
                  )}
                  
                  {/* 아바타 이미지 */}
                  <div className="aspect-square mb-2 overflow-hidden rounded border bg-white">
                    <img 
                      src={avatar.preview} 
                      alt={avatar.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {/* 아바타 정보 */}
                  <div className="space-y-1">
                    <h4 className="font-medium text-sm truncate">{avatar.name}</h4>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Calendar className="w-3 h-3" />
                      {new Date(avatar.timestamp).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <ImageIcon className="w-3 h-3" />
                      {avatar.layers.length}개 아이템
                    </div>
                  </div>
                  
                  {/* 액션 버튼 */}
                  <div className="mt-2 flex gap-1">
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyAvatar(avatar);
                      }}
                      disabled={isCurrentAvatar}
                      className="flex-1 text-xs"
                    >
                      {isCurrentAvatar ? '적용됨' : '적용하기'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 아바타 상세보기 다이얼로그 */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedAvatar?.name}</DialogTitle>
          </DialogHeader>
          
          {selectedAvatar && (
            <div className="space-y-4">
              {/* 아바타 이미지 */}
              <div className="flex justify-center">
                <img 
                  src={selectedAvatar.preview} 
                  alt={selectedAvatar.name}
                  className="w-48 h-48 object-cover border rounded-lg"
                />
              </div>
              
              {/* 아바타 정보 */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  생성일: {new Date(selectedAvatar.timestamp).toLocaleString()}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <ImageIcon className="w-4 h-4" />
                  사용된 아이템: {selectedAvatar.layers.length}개
                </div>
              </div>
              
              {/* 액션 버튼들 */}
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    handleApplyAvatar(selectedAvatar);
                    setShowPreviewDialog(false);
                  }}
                  disabled={currentAvatarId === selectedAvatar.id}
                  className="flex-1"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  {currentAvatarId === selectedAvatar.id ? '적용됨' : '적용하기'}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => {
                    handleDownloadAvatar(selectedAvatar);
                  }}
                >
                  <Download className="w-4 h-4" />
                </Button>
                
                <Button
                  variant="destructive"
                  onClick={() => {
                    handleDeleteAvatar(selectedAvatar.id);
                    setShowPreviewDialog(false);
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}