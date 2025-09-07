// 🧹 칭찬카드 데이터 정리 도구
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { AlertTriangle, Trash2, RefreshCw } from "lucide-react";
import { useClass } from "./ClassContext";
import { toast } from 'sonner@2.0.3';

export function PraiseCardCleanupTool() {
  const { praiseCardTemplates } = useClass();

  const clearAllPraiseCardTemplates = () => {
    try {
      console.log('🧹 모든 칭찬카드 템플릿 삭제 시작');
      
      // localStorage에서 직접 삭제
      localStorage.removeItem('praiseCardTemplates');
      console.log('🧹 localStorage에서 칭찬카드 템플릿 삭제됨');
      
      // 빈 배열로 재설정
      localStorage.setItem('praiseCardTemplates', JSON.stringify([]));
      console.log('🧹 빈 배열로 localStorage 재설정됨');
      
      toast.success('모든 칭찬카드 템플릿이 삭제되었습니다. 페이지를 새로고침하세요.');
      
      // 페이지 자동 새로고침
      setTimeout(() => {
        window.location.reload();
      }, 1500);
      
    } catch (error) {
      console.error('🧹 칭찬카드 정리 중 오류:', error);
      toast.error('칭찬카드 정리 중 오류가 발생했습니다.');
    }
  };

  const inspectLocalStorage = () => {
    try {
      const stored = localStorage.getItem('praiseCardTemplates');
      console.log('🔍 localStorage 칭찬카드 템플릿:', stored);
      
      if (stored) {
        const parsed = JSON.parse(stored);
        console.log('🔍 파싱된 데이터:', parsed);
        toast.success(`localStorage에 ${parsed.length}개의 칭찬카드가 저장되어 있습니다. 콘솔을 확인하세요.`);
      } else {
        console.log('🔍 localStorage에 칭찬카드 데이터 없음');
        toast.info('localStorage에 칭찬카드 데이터가 없습니다.');
      }
      
      console.log('🔍 Context 상태:', praiseCardTemplates);
    } catch (error) {
      console.error('🔍 localStorage 검사 중 오류:', error);
      toast.error('localStorage 검사 중 오류가 발생했습니다.');
    }
  };

  return (
    <Card className="bg-yellow-50 border-yellow-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-yellow-800">
          <AlertTriangle className="w-5 h-5" />
          🧹 칭찬카드 정리 도구
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-yellow-700">
          현재 Context에 {praiseCardTemplates.length}개의 칭찬카드 템플릿이 있습니다.
        </div>
        
        <div className="space-y-2">
          <Button
            onClick={inspectLocalStorage}
            variant="outline"
            size="sm"
            className="w-full"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            localStorage 검사하기
          </Button>
          
          <Button
            onClick={clearAllPraiseCardTemplates}
            variant="destructive"
            size="sm"
            className="w-full"
            disabled={praiseCardTemplates.length === 0}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            모든 칭찬카드 템플릿 삭제
          </Button>
        </div>
        
        <div className="text-xs text-yellow-600 bg-yellow-100 p-2 rounded">
          ⚠️ 주의: 이 도구는 개발/디버깅용입니다. 모든 사용자 생성 칭찬카드가 삭제됩니다.
        </div>
      </CardContent>
    </Card>
  );
}