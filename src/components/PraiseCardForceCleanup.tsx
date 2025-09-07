// 🧹 칭찬카드 강제 정리 도구 - 모든 데이터 삭제
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { AlertTriangle, Trash2, RefreshCw, Database, HardDrive } from "lucide-react";
import { toast } from 'sonner@2.0.3';
import { useState } from "react";
import { StorageCleanup } from "../utils/storageCleanup";

export function PraiseCardForceCleanup() {
  const [isClearing, setIsClearing] = useState(false);

  const forceCleanupAllPraiseCardData = async () => {
    if (!confirm('⚠️ 경고: 모든 칭찬카드 데이터가 영구적으로 삭제됩니다. 계속하시겠습니까?')) {
      return;
    }

    if (!confirm('⚠️ 마지막 확인: 정말로 모든 칭찬카드를 삭제하고 페이지를 새로고침하시겠습니까?')) {
      return;
    }

    setIsClearing(true);
    
    try {
      // 유틸리티 클래스를 사용하여 정리
      await StorageCleanup.clearAllPraiseCardData();
      
      // 메모리 정리
      StorageCleanup.performGarbageCollection();
      
      // 브라우저 캐시 정리
      await StorageCleanup.clearBrowserCache();
      
      toast.success('모든 칭찬카드 데이터가 삭제되었습니다! 페이지를 새로고침합니다.');
      
      // 페이지 강제 새로고침
      setTimeout(() => {
        StorageCleanup.forcePageReload();
      }, 1500);
      
    } catch (error) {
      console.error('🧹 강제 정리 중 오류:', error);
      toast.error('정리 중 오류가 발생했습니다: ' + error.message);
    } finally {
      setIsClearing(false);
    }
  };

  const inspectAllStorageData = () => {
    StorageCleanup.inspectPraiseCardData();
    toast.success('저장소 검사 완료! 콘솔을 확인하세요.');
  };

  const clearBrowserCache = async () => {
    try {
      await StorageCleanup.clearBrowserCache();
      toast.success('브라우저 캐시가 정리되었습니다.');
    } catch (error) {
      console.error('캐시 정리 실패:', error);
      toast.error('캐시 정리 실패');
    }
  };

  return (
    <Card className="bg-red-50 border-red-200 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-800">
          <AlertTriangle className="w-5 h-5" />
          🚨 칭찬카드 강제 정리 도구
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-red-700 bg-red-100 p-3 rounded-lg">
          <strong>⚠️ 위험:</strong> 이 도구는 모든 칭찬카드 데이터를 영구적으로 삭제합니다.
          <br />기본 칭찬카드는 재생성되지만, 사용자 생성 칭찬카드는 복구할 수 없습니다.
        </div>
        
        <div className="space-y-3">
          <Button
            onClick={inspectAllStorageData}
            variant="outline"
            size="sm"
            className="w-full flex items-center gap-2"
          >
            <Database className="w-4 h-4" />
            전체 저장소 검사하기
          </Button>
          
          <Button
            onClick={clearBrowserCache}
            variant="outline"
            size="sm"
            className="w-full flex items-center gap-2"
          >
            <HardDrive className="w-4 h-4" />
            브라우저 캐시 정리
          </Button>
          
          <Button
            onClick={forceCleanupAllPraiseCardData}
            variant="destructive"
            size="sm"
            className="w-full flex items-center gap-2"
            disabled={isClearing}
          >
            <Trash2 className="w-4 h-4" />
            {isClearing ? '정리 중...' : '🚨 모든 칭찬카드 강제 삭제'}
          </Button>
          
          {isClearing && (
            <div className="text-sm text-red-600 text-center">
              삭제 중입니다... 페이지가 자동으로 새로고침됩니다.
            </div>
          )}
        </div>
        
        <div className="text-xs text-red-600 bg-red-50 p-2 rounded border-l-4 border-red-400">
          <div className="font-semibold mb-1">삭제되는 데이터:</div>
          <ul className="list-disc list-inside space-y-1">
            <li>사용자 생성 칭찬카드 템플릿</li>
            <li>칭찬카드 관련 모든 백업</li>
            <li>localStorage/sessionStorage 데이터</li>
            <li>IndexedDB 칭찬카드 데이터</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}