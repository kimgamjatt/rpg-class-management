// 🚨 긴급 데이터 삭제 버튼 - 언제든지 사용할 수 있는 응급 도구
import { Button } from "./ui/button";
import { AlertTriangle } from "lucide-react";
import { StorageCleanup } from "../utils/storageCleanup";
import { toast } from 'sonner@2.0.3';

export function EmergencyDataClearButton() {
  const handleEmergencyClear = async () => {
    if (!confirm('🚨 긴급 칭찬카드 삭제를 실행하시겠습니까? 모든 칭찬카드가 즉시 삭제됩니다.')) {
      return;
    }

    try {
      console.log('🚨 긴급 칭찬카드 삭제 실행');
      
      // 모든 칭찬카드 데이터 즉시 삭제
      await StorageCleanup.clearAllPraiseCardData();
      
      toast.success('긴급 삭제 완료! 3초 후 페이지가 새로고침됩니다.');
      
      // 강제 새로고침
      setTimeout(() => {
        StorageCleanup.forcePageReload();
      }, 3000);
      
    } catch (error) {
      console.error('긴급 삭제 실패:', error);
      toast.error('긴급 삭제 실패: ' + error.message);
    }
  };

  // 개발 환경에서만 표시
  if (!import.meta.env?.DEV) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      <Button
        onClick={handleEmergencyClear}
        variant="destructive"
        size="sm"
        className="bg-red-600 hover:bg-red-700 shadow-lg border-2 border-red-400"
      >
        <AlertTriangle className="w-4 h-4 mr-2" />
        🚨 긴급삭제
      </Button>
    </div>
  );
}