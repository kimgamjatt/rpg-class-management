import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import { Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { useClass } from "./ClassContext";

interface ClassEditDialogProps {
  children: React.ReactNode;
}

export function ClassEditDialog({ children }: ClassEditDialogProps) {
  const { classInfo, updateClassInfo, error, clearError, isLoading } = useClass();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    schoolName: classInfo.schoolName,
    className: classInfo.className,
    studentCount: classInfo.studentCount
  });
  const [localError, setLocalError] = useState<string>("");
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 실시간으로 classInfo 변경사항 반영
  useEffect(() => {
    if (!open) {
      setFormData({
        schoolName: classInfo.schoolName,
        className: classInfo.className,
        studentCount: classInfo.studentCount
      });
    }
  }, [classInfo, open]);

  // 변경사항 감지
  useEffect(() => {
    const changed = 
      formData.schoolName !== classInfo.schoolName ||
      formData.className !== classInfo.className ||
      formData.studentCount !== classInfo.studentCount;
    setHasChanges(changed);
  }, [formData, classInfo]);

  // 실시간 유효성 검사
  useEffect(() => {
    let errorMsg = "";
    
    if (formData.schoolName.trim().length === 0) {
      errorMsg = "학교명을 입력해주세요.";
    } else if (formData.schoolName.trim().length > 50) {
      errorMsg = "학교명은 50자 이내로 입력해주세요.";
    } else if (formData.className.trim().length === 0) {
      errorMsg = "학급명을 입력해주세요.";
    } else if (formData.className.trim().length > 30) {
      errorMsg = "학급명은 30자 이내로 입력해주세요.";
    } else if (formData.studentCount < 0) {
      errorMsg = "학생 수는 0 이상이어야 합니다.";
    } else if (formData.studentCount > 100) {
      errorMsg = "학생 수는 100명 이하여야 합니다.";
    }
    
    setLocalError(errorMsg);
  }, [formData]);

  const handleSave = async () => {
    if (localError) return;
    
    setIsSaving(true);
    clearError();
    
    try {
      const success = await updateClassInfo({
        schoolName: formData.schoolName.trim(),
        className: formData.className.trim(),
        studentCount: formData.studentCount
      });
      
      if (success) {
        setOpen(false);
        setHasChanges(false);
      }
    } catch (err) {
      console.error('저장 실패:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      const confirmCancel = window.confirm('변경사항이 저장되지 않습니다. 정말 취소하시겠습니까?');
      if (!confirmCancel) return;
    }
    
    setFormData({
      schoolName: classInfo.schoolName,
      className: classInfo.className,
      studentCount: classInfo.studentCount
    });
    setHasChanges(false);
    setLocalError("");
    clearError();
    setOpen(false);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && hasChanges) {
      const confirmClose = window.confirm('변경사항이 저장되지 않습니다. 정말 닫으시겠습니까?');
      if (!confirmClose) return;
    }
    
    if (newOpen) {
      // 다이얼로그가 열릴 때 현재 정보로 폼 초기화
      setFormData({
        schoolName: classInfo.schoolName,
        className: classInfo.className,
        studentCount: classInfo.studentCount
      });
      setHasChanges(false);
      setLocalError("");
      clearError();
    }
    setOpen(newOpen);
  };

  const isFormValid = !localError && hasChanges;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="w-[600px] max-w-[90vw]">
        <DialogHeader>
          <DialogTitle className="text-center flex items-center justify-center gap-2">
            🏫 학급 정보 수정
            {hasChanges && <span className="text-yellow-600 text-sm">(변경됨)</span>}
          </DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            학급의 기본 정보를 수정할 수 있습니다. 변경사항은 실시간으로 반영됩니다.
          </DialogDescription>
        </DialogHeader>
        
        {/* 에러 표시 */}
        {(localError || (error.hasError && error.type === "validation")) && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {localError || error.message}
            </AlertDescription>
          </Alert>
        )}

        {/* 시스템 에러 표시 */}
        {error.hasError && error.type !== "validation" && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error.message}
            </AlertDescription>
          </Alert>
        )}
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="schoolName" className="flex items-center gap-2">
              학교명
              {formData.schoolName !== classInfo.schoolName && (
                <CheckCircle className="h-3 w-3 text-blue-500" />
              )}
            </Label>
            <Input
              id="schoolName"
              value={formData.schoolName}
              onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
              placeholder="학교명을 입력하세요"
              maxLength={50}
              disabled={isSaving}
              className={formData.schoolName !== classInfo.schoolName ? "border-blue-300" : ""}
            />
            <div className="text-xs text-gray-500">
              {formData.schoolName.length}/50자
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="className" className="flex items-center gap-2">
              학급명
              {formData.className !== classInfo.className && (
                <CheckCircle className="h-3 w-3 text-blue-500" />
              )}
            </Label>
            <Input
              id="className"
              value={formData.className}
              onChange={(e) => setFormData({ ...formData, className: e.target.value })}
              placeholder="학급명을 입력하세요"
              maxLength={30}
              disabled={isSaving}
              className={formData.className !== classInfo.className ? "border-blue-300" : ""}
            />
            <div className="text-xs text-gray-500">
              {formData.className.length}/30자
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="studentCount" className="flex items-center gap-2">
              학생수
              {formData.studentCount !== classInfo.studentCount && (
                <CheckCircle className="h-3 w-3 text-blue-500" />
              )}
            </Label>
            <Input
              id="studentCount"
              type="number"
              value={formData.studentCount}
              onChange={(e) => setFormData({ ...formData, studentCount: parseInt(e.target.value) || 0 })}
              placeholder="학생수를 입력하세요"
              min="0"
              max="100"
              disabled={isSaving}
              className={formData.studentCount !== classInfo.studentCount ? "border-blue-300" : ""}
            />
            <div className="text-xs text-gray-500">
              현재 등록된 학생: {classInfo.studentCount}명
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <div className="text-xs text-gray-500">
            {isLoading && "저장 중..."}
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
            >
              취소
            </Button>
            <Button
              onClick={handleSave}
              disabled={!isFormValid || isSaving}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  저장 중...
                </>
              ) : (
                "저장"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}