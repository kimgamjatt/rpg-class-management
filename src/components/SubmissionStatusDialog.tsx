import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Card, CardContent } from "./ui/card";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useClass } from "./ClassContextFixed_NEW";
import { useRewardedFunctions } from "./RewardedFunctions";
import { 
  X, 
  Upload, 
  FileText, 
  Download, 
  Eye, 
  CheckCircle2, 
  Clock,
  User,
  Calendar,
  Award,
  Star
} from "lucide-react";

interface SubmissionStatusDialogProps {
  isOpen: boolean;
  onClose: () => void;
  missionGroup: any;
}

export function SubmissionStatusDialog({ 
  isOpen, 
  onClose, 
  missionGroup 
}: SubmissionStatusDialogProps) {
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [gradeLevel, setGradeLevel] = useState<'high' | 'medium' | 'low'>('medium');
  
  const { students, addNotification, updateStudent } = useClass();
  const { completeSubmissionWithRewards, completeMissionWithRewards } = useRewardedFunctions();

  if (!missionGroup) return null;

  // 임시 제출 데이터 (실제로는 API에서 가져올 데이터)
  const submissions = [
    {
      id: 1,
      studentId: 1,
      studentName: "김민수",
      submitDate: "2024.03.15 14:30",
      files: [
        {
          id: 1,
          name: "수학숙제_김민수.pdf",
          type: "pdf",
          url: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&h=200&fit=crop",
          size: "2.3MB"
        }
      ],
      images: [
        {
          id: 1,
          name: "과제사진1.jpg",
          url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300&h=200&fit=crop",
          description: "수학 문제 풀이 과정"
        },
        {
          id: 2,
          name: "과제사진2.jpg", 
          url: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=300&h=200&fit=crop",
          description: "최종 답안"
        }
      ],
      comment: "열심히 풀었습니다! 어려운 문제도 있었지만 끝까지 완료했어요.",
      status: "submitted"
    },
    {
      id: 2,
      studentId: 2,
      studentName: "이서연",
      submitDate: "2024.03.14 16:45",
      files: [],
      images: [
        {
          id: 3,
          name: "독서감상문.jpg",
          url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=200&fit=crop",
          description: "손으로 쓴 독서감상문"
        }
      ],
      comment: "책이 정말 재미있었어요! 주인공의 모험이 흥미진진했습니다.",
      status: "submitted"
    },
    {
      id: 3,
      studentId: 3,
      studentName: "박준호",
      submitDate: null,
      files: [],
      images: [],
      comment: "",
      status: "pending"
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "submitted":
        return <Badge className="bg-green-100 text-green-800 border-green-200">✅ 제출완료</Badge>;
      case "completed":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">🏆 달성완료</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">⏳ 미제출</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">-</Badge>;
    }
  };

  // 🏆 제출 미션 달성 완료 처리
  const handleCompleteSubmission = (studentName: string) => {
    if (!selectedSubmission || !missionGroup) return;

    const student = students.find(s => s.name === studentName);
    if (!student) {
      addNotification({
        type: "error",
        title: "학생을 찾을 수 없습니다",
        message: `${studentName} 학생을 찾을 수 없습니다.`
      });
      return;
    }

    // 해당 제출 미션 찾기
    const mission = student.missions.find(m => m.title === missionGroup.mission.title);
    if (!mission) {
      addNotification({
        type: "error",
        title: "미션을 찾을 수 없습니다",
        message: `${studentName} 학생의 해당 미션을 찾을 수 없습니다.`
      });
      return;
    }

    console.log('📤 제출 미션 달성 완료 처리 시작:', {
      studentName,
      missionTitle: mission.title,
      gradeLevel,
      expReward: mission.expReward,
      mesoReward: mission.mesoReward
    });

    // 🎁 새로운 보상 시스템 사용 - 제출 미션 완료
    const success = completeMissionWithRewards(student.id, mission.id, gradeLevel);
    
    if (success) {
      // 제출 현황 업데이트 (임시 데이터이므로 실제로는 서버에서 처리)
      setSelectedSubmission(prev => ({
        ...prev,
        status: 'completed',
        gradeLevel: gradeLevel,
        completedDate: new Date().toISOString()
      }));

      addNotification({
        type: "success",
        title: "제출 미션 달성 완료!",
        message: `${studentName}님의 "${mission.title}" 제출 미션이 ${gradeLevel === 'high' ? '상' : gradeLevel === 'medium' ? '중' : '하'}등급으로 완료 처리되었습니다! 🎉`
      });

      console.log('📤 제출 미션 달성 완료 처리 완료');
    } else {
      addNotification({
        type: "error",
        title: "완료 처리 실패",
        message: "제출 미션 완료 처리 중 오류가 발생했습니다."
      });
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case "pdf":
        return "📄";
      case "doc":
      case "docx":
        return "📝";
      case "image":
        return "🖼️";
      default:
        return "📁";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-blue-800">
            <Upload className="w-5 h-5" />
            📤 제출 현황: {missionGroup?.mission?.title}
          </DialogTitle>
          <DialogDescription>
            학생들의 미션 제출 현황을 확인하고 제출물을 검토할 수 있습니다.
          </DialogDescription>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="absolute right-4 top-4 h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[60vh]">
          {/* 제출자 목록 */}
          <div className="lg:col-span-1">
            <div className="bg-blue-50 rounded-lg p-3 mb-4">
              <h3 className="font-semibold text-blue-800 mb-2">📋 제출 현황</h3>
              <div className="flex gap-2 text-sm">
                <span className="text-green-700">✅ 제출: {submissions.filter(s => s.status === 'submitted').length}명</span>
                <span className="text-yellow-700">⏳ 미제출: {submissions.filter(s => s.status === 'pending').length}명</span>
              </div>
            </div>

            <ScrollArea className="h-[45vh]">
              <div className="space-y-2">
                {submissions.map((submission) => (
                  <Card 
                    key={submission.id} 
                    className={`cursor-pointer transition-colors ${
                      selectedSubmission?.id === submission.id 
                        ? 'bg-blue-100 border-blue-300' 
                        : 'bg-white hover:bg-blue-50'
                    }`}
                    onClick={() => setSelectedSubmission(submission)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-blue-600" />
                          <span className="font-medium text-blue-800">{submission.studentName}</span>
                        </div>
                        {getStatusBadge(submission.status)}
                      </div>
                      
                      {submission.submitDate && (
                        <div className="flex items-center gap-1 text-xs text-blue-600 mb-2">
                          <Calendar className="w-3 h-3" />
                          {submission.submitDate}
                        </div>
                      )}

                      <div className="flex gap-2 text-xs text-blue-600">
                        {submission.files.length > 0 && (
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            파일 {submission.files.length}개
                          </span>
                        )}
                        {submission.images.length > 0 && (
                          <span className="flex items-center gap-1">
                            🖼️ 이미지 {submission.images.length}개
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* 제출물 상세보기 */}
          <div className="lg:col-span-2">
            {selectedSubmission ? (
              <div className="h-full">
                <div className="bg-blue-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-blue-800 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {selectedSubmission.studentName}의 제출물
                    </h3>
                    {getStatusBadge(selectedSubmission.status)}
                  </div>
                  
                  {selectedSubmission.submitDate && (
                    <div className="flex items-center gap-2 text-sm text-blue-700 mb-2">
                      <Calendar className="w-4 h-4" />
                      제출일시: {selectedSubmission.submitDate}
                    </div>
                  )}

                  {selectedSubmission.comment && (
                    <div className="bg-white rounded-lg p-3 mt-3">
                      <h4 className="font-medium text-blue-800 mb-2">💬 학생 코멘트</h4>
                      <p className="text-blue-700 text-sm">{selectedSubmission.comment}</p>
                    </div>
                  )}

                  {/* 🎯 달성 완료 처리 영역 */}
                  {selectedSubmission.status === 'submitted' && (
                    <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-4 mt-4 border-2 border-orange-200">
                      <h4 className="font-semibold text-orange-800 mb-3 flex items-center gap-2">
                        <Award className="w-4 h-4" />
                        🏆 달성 완료 처리
                      </h4>
                      
                      <div className="flex items-center gap-3 mb-3">
                        <label className="text-sm font-medium text-orange-700">평가 등급:</label>
                        <Select value={gradeLevel} onValueChange={(value: any) => setGradeLevel(value)}>
                          <SelectTrigger className="w-32 h-8 bg-white border-orange-300">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="high">
                              <div className="flex items-center gap-2">
                                <Star className="w-3 h-3 text-yellow-500" />
                                🥇 상
                              </div>
                            </SelectItem>
                            <SelectItem value="medium">
                              <div className="flex items-center gap-2">
                                <Star className="w-3 h-3 text-gray-400" />
                                🥈 중
                              </div>
                            </SelectItem>
                            <SelectItem value="low">
                              <div className="flex items-center gap-2">
                                <Star className="w-3 h-3 text-orange-400" />
                                🥉 하
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                        onClick={() => handleCompleteSubmission(selectedSubmission.studentName)}
                        className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white font-semibold rounded-xl"
                        size="sm"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        달성 완료 처리하기 ✨
                      </Button>
                    </div>
                  )}

                  {selectedSubmission.status === 'completed' && (
                    <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-4 mt-4 border-2 border-blue-200">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                        <h4 className="font-semibold text-blue-800">🏆 달성 완료됨</h4>
                      </div>
                      <p className="text-sm text-blue-700">
                        이 제출 미션은 이미 달성 완료 처리되었습니다.
                        {selectedSubmission.gradeLevel && (
                          <span className="ml-2">
                            (등급: {selectedSubmission.gradeLevel === 'high' ? '🥇 상' : 
                                   selectedSubmission.gradeLevel === 'medium' ? '🥈 중' : '🥉 하'})
                          </span>
                        )}
                      </p>
                    </div>
                  )}
                </div>

                <ScrollArea className="h-[35vh]">
                  {selectedSubmission.status === 'pending' ? (
                    <div className="text-center py-8">
                      <Clock className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
                      <p className="text-yellow-700 font-medium">아직 제출하지 않았어요</p>
                      <p className="text-yellow-600 text-sm mt-1">제출을 기다리고 있습니다</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* 업로드된 이미지들 */}
                      {selectedSubmission.images.length > 0 && (
                        <div>
                          <h4 className="font-medium text-blue-800 mb-3 flex items-center gap-2">
                            🖼️ 업로드된 이미지 ({selectedSubmission.images.length}개)
                          </h4>
                          <div className="grid grid-cols-2 gap-3">
                            {selectedSubmission.images.map((image: any) => (
                              <div key={image.id} className="bg-white rounded-lg p-3 border-2 border-blue-200">
                                <ImageWithFallback
                                  src={image.url}
                                  alt={image.name}
                                  className="w-full aspect-[4/3] object-cover rounded-lg mb-2"
                                />
                                <p className="text-xs font-medium text-blue-800 mb-1">{image.name}</p>
                                {image.description && (
                                  <p className="text-xs text-blue-600">{image.description}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 업로드된 파일들 */}
                      {selectedSubmission.files.length > 0 && (
                        <div>
                          <h4 className="font-medium text-blue-800 mb-3 flex items-center gap-2">
                            📁 업로드된 파일 ({selectedSubmission.files.length}개)
                          </h4>
                          <div className="space-y-2">
                            {selectedSubmission.files.map((file: any) => (
                              <div key={file.id} className="bg-white rounded-lg p-3 border-2 border-blue-200">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <span className="text-2xl">{getFileIcon(file.type)}</span>
                                    <div>
                                      <p className="font-medium text-blue-800 text-sm">{file.name}</p>
                                      <p className="text-xs text-blue-600">{file.size}</p>
                                    </div>
                                  </div>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <Download className="w-4 h-4 text-blue-600" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </ScrollArea>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-center">
                <div>
                  <Eye className="w-12 h-12 text-blue-400 mx-auto mb-3" />
                  <p className="text-blue-700 font-medium">학생을 선택해주세요</p>
                  <p className="text-blue-600 text-sm mt-1">제출물을 확인할 학생을 왼쪽에서 선택하세요</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}