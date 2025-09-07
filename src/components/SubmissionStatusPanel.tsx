import { useState } from "react";
import { useClass } from "./ClassContext";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { safeToLocaleString } from "../utils/dateUtils";
import { 
  ArrowLeft, 
  Upload, 
  FileText, 
  Download, 
  Eye, 
  CheckCircle2, 
  Clock,
  User,
  Calendar
} from "lucide-react";

interface SubmissionStatusPanelProps {
  missionGroup: any;
  onBack: () => void;
}

export function SubmissionStatusPanel({ missionGroup, onBack }: SubmissionStatusPanelProps) {
  const { students } = useClass();
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);

  if (!missionGroup) return null;

  console.log('📤 제출 현황 패널:', {
    missionGroup,
    missionTitle: missionGroup?.mission?.title,
    assignedStudents: missionGroup?.assignedStudents?.length,
    studentsTotal: students.length
  });

  // 실제 학생 제출 데이터 생성
  const submissions = missionGroup?.assignedStudents?.map((assignedStudent: any) => {
    const student = students.find(s => s.id === assignedStudent.studentId);
    if (!student) return null;

    // 해당 미션 찾기
    const mission = student.missions.find(m => m.title === missionGroup.mission.title);
    const isSubmitted = mission?.isCompleted;
    
    // 학생의 제출 기록 찾기 (personalData.submissionHistory)
    const submissionHistory = student.personalData?.submissionHistory || [];
    const relatedSubmission = submissionHistory.find(sub => 
      sub.missionTitle === missionGroup.mission.title || 
      sub.title === missionGroup.mission.title
    );

    return {
      id: student.id,
      studentId: student.id,
      studentName: student.name,
      submitDate: safeToLocaleString(
        relatedSubmission?.submittedDate || mission?.completedDate,
        'ko-KR',
        undefined,
        null
      ),
      files: relatedSubmission?.files || [],
      images: relatedSubmission?.images || [],
      comment: relatedSubmission?.content || relatedSubmission?.comment || '',
      status: isSubmitted ? 'submitted' : 'pending',
      missionData: mission
    };
  }).filter(Boolean) || [];

  console.log('📤 생성된 제출 현황:', {
    submissionsCount: submissions.length,
    submittedCount: submissions.filter(s => s.status === 'submitted').length,
    submissions: submissions.map(s => ({
      name: s.studentName,
      status: s.status,
      hasFiles: s.files.length > 0,
      hasImages: s.images.length > 0
    }))
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "submitted":
        return <Badge className="bg-green-100 text-green-800 border-green-200">✅ 제출완료</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">⏳ 미제출</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">-</Badge>;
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
    <div className="space-y-6">
      {/* 헤더 영역 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center gap-4 mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="h-10 w-10 p-0 bg-blue-100 hover:bg-blue-200 text-blue-700"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <Upload className="w-6 h-6 text-blue-600" />
            <h1 className="text-blue-800 font-semibold text-xl">
              📤 제출 현황: {missionGroup?.mission?.title}
            </h1>
          </div>
        </div>
        
        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 mb-2">📋 제출 현황 요약</h3>
          <div className="flex gap-4 text-sm">
            <span className="text-green-700 font-medium">✅ 제출완료: {submissions.filter(s => s.status === 'submitted').length}명</span>
            <span className="text-yellow-700 font-medium">⏳ 미제출: {submissions.filter(s => s.status === 'pending').length}명</span>
            <span className="text-blue-700 font-medium">📊 제출률: {Math.round((submissions.filter(s => s.status === 'submitted').length / submissions.length) * 100)}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 제출자 목록 */}
        <div className="lg:col-span-1">
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-blue-800 text-lg">👥 학생 목록</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[60vh]">
                <div className="space-y-3">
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
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-blue-600" />
                            <span className="font-medium text-blue-800">{submission.studentName}</span>
                          </div>
                          {getStatusBadge(submission.status)}
                        </div>
                        
                        {submission.submitDate && (
                          <div className="flex items-center gap-1 text-xs text-blue-600 mb-3">
                            <Calendar className="w-3 h-3" />
                            {submission.submitDate}
                          </div>
                        )}

                        <div className="flex gap-3 text-xs text-blue-600">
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
            </CardContent>
          </Card>
        </div>

        {/* 제출물 상세보기 */}
        <div className="lg:col-span-2">
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-blue-800 text-lg">
                {selectedSubmission ? `📋 ${selectedSubmission.studentName}의 제출물` : "📋 제출물 상세보기"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedSubmission ? (
                <div className="space-y-6">
                  {/* 학생 정보 */}
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-blue-800 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {selectedSubmission.studentName}
                      </h3>
                      {getStatusBadge(selectedSubmission.status)}
                    </div>
                    
                    {selectedSubmission.submitDate && (
                      <div className="flex items-center gap-2 text-sm text-blue-700 mb-3">
                        <Calendar className="w-4 h-4" />
                        제출일시: {selectedSubmission.submitDate}
                      </div>
                    )}

                    {selectedSubmission.comment && (
                      <div className="bg-white rounded-lg p-3">
                        <h4 className="font-medium text-blue-800 mb-2">💬 학생 코멘트</h4>
                        <p className="text-blue-700 text-sm">{selectedSubmission.comment}</p>
                      </div>
                    )}
                  </div>

                  <ScrollArea className="h-[40vh]">
                    {selectedSubmission.status === 'pending' ? (
                      <div className="text-center py-12">
                        <Clock className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                        <p className="text-yellow-700 font-medium text-lg">아직 제출하지 않았어요</p>
                        <p className="text-yellow-600 text-sm mt-2">제출을 기다리고 있습니다</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* 업로드된 이미지들 */}
                        {selectedSubmission.images.length > 0 && (
                          <div>
                            <h4 className="font-medium text-blue-800 mb-4 flex items-center gap-2">
                              🖼️ 업로드된 이미지 ({selectedSubmission.images.length}개)
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {selectedSubmission.images.map((image: any) => (
                                <div key={image.id} className="bg-blue-50 rounded-lg p-3 border-2 border-blue-200">
                                  <ImageWithFallback
                                    src={image.url}
                                    alt={image.name}
                                    className="w-full aspect-[4/3] object-cover rounded-lg mb-3"
                                  />
                                  <p className="text-sm font-medium text-blue-800 mb-1">{image.name}</p>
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
                            <h4 className="font-medium text-blue-800 mb-4 flex items-center gap-2">
                              📁 업로드된 파일 ({selectedSubmission.files.length}개)
                            </h4>
                            <div className="space-y-3">
                              {selectedSubmission.files.map((file: any) => (
                                <div key={file.id} className="bg-blue-50 rounded-lg p-4 border-2 border-blue-200">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <span className="text-3xl">{getFileIcon(file.type)}</span>
                                      <div>
                                        <p className="font-medium text-blue-800">{file.name}</p>
                                        <p className="text-sm text-blue-600">{file.size}</p>
                                      </div>
                                    </div>
                                    <Button variant="ghost" size="sm" className="h-10 w-10 p-0">
                                      <Download className="w-5 h-5 text-blue-600" />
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
                <div className="flex items-center justify-center h-[50vh] text-center">
                  <div>
                    <Eye className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                    <p className="text-blue-700 font-medium text-lg">학생을 선택해주세요</p>
                    <p className="text-blue-600 text-sm mt-2">제출물을 확인할 학생을 왼쪽에서 선택하세요</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}