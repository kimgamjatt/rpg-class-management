import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { AlertTriangle, Trash2, RefreshCw, Shield } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';

export function DataCleanupUtility() {
  const [isClearing, setIsClearing] = useState(false);

  // 개발 모드에서만 표시
  if (!import.meta.env?.DEV) {
    return null;
  }

  const clearAllData = async () => {
    setIsClearing(true);
    
    try {
      // 1. 학급 관련 데이터 초기화
      const keysToRemove = [
        'studentsData',
        'classTitles', 
        'avatarShopItems',
        'classInfo',
        'classNotifications',
        'classChatMessages',
        'submissionMissionGroup',
        'classSchedule',
        'classCoupons'
      ];

      // 2. 임시 데이터나 캐시 키들도 정리
      const allKeys = Object.keys(localStorage);
      const tempKeys = allKeys.filter(key => 
        key.startsWith('temp_') || 
        key.startsWith('cache_') ||
        key.startsWith('backup_') ||
        key.includes('test')
      );

      // 3. 모든 관련 키 삭제
      [...keysToRemove, ...tempKeys].forEach(key => {
        localStorage.removeItem(key);
        console.log(`🗑️ 삭제됨: ${key}`);
      });

      // 4. Supabase나 기타 저장소 정리 (필요시)
      // sessionStorage도 정리
      sessionStorage.clear();

      console.log('✅ 모든 데이터 정리 완료');
      
      // 5. 페이지 새로고침으로 깨끗한 상태 시작
      setTimeout(() => {
        window.location.reload();
      }, 1000);

    } catch (error) {
      console.error('❌ 데이터 정리 중 오류:', error);
    }

    setIsClearing(false);
  };

  const getStorageInfo = () => {
    const keys = Object.keys(localStorage);
    const classDataKeys = keys.filter(key => 
      ['studentsData', 'classTitles', 'avatarShopItems'].includes(key)
    );
    
    let totalSize = 0;
    const keyInfo = classDataKeys.map(key => {
      const value = localStorage.getItem(key) || '';
      const size = new Blob([value]).size;
      totalSize += size;
      
      let itemCount = 0;
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) {
          itemCount = parsed.length;
        } else if (typeof parsed === 'object') {
          itemCount = Object.keys(parsed).length;
        }
      } catch (e) {
        // 파싱 실패시 기본값
      }

      return {
        key,
        size: (size / 1024).toFixed(2) + ' KB',
        itemCount
      };
    });

    return {
      keyInfo,
      totalSize: (totalSize / 1024).toFixed(2) + ' KB',
      totalKeys: keys.length
    };
  };

  const storageInfo = getStorageInfo();

  return (
    <Card className="fixed bottom-4 left-4 w-80 z-50 shadow-lg border-2 border-orange-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-orange-700">
          <Shield className="w-5 h-5" />
          🚀 개시용 데이터 정리
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm bg-orange-50 p-3 rounded-lg">
          <div className="font-medium text-orange-800 mb-2">현재 저장된 데이터:</div>
          {storageInfo.keyInfo.length > 0 ? (
            <div className="space-y-1 text-orange-700">
              {storageInfo.keyInfo.map(info => (
                <div key={info.key} className="flex justify-between text-xs">
                  <span>{info.key}:</span>
                  <span>{info.itemCount}개 ({info.size})</span>
                </div>
              ))}
              <div className="border-t pt-1 mt-2 flex justify-between font-medium">
                <span>총 용량:</span>
                <span>{storageInfo.totalSize}</span>
              </div>
            </div>
          ) : (
            <div className="text-green-600 text-center">✅ 깨끗한 상태</div>
          )}
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              className="w-full bg-red-600 hover:bg-red-700 text-white"
              disabled={isClearing}
            >
              {isClearing ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  정리 중...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  모든 테스트 데이터 삭제
                </>
              )}
            </Button>
          </AlertDialogTrigger>
          
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                데이터 완전 삭제 확인
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-2">
                <p>다음 데이터가 <strong>완전히 삭제</strong>됩니다:</p>
                <ul className="list-disc list-inside text-sm space-y-1 text-gray-600">
                  <li>모든 학생 데이터 ({storageInfo.keyInfo.find(k => k.key === 'studentsData')?.itemCount || 0}명)</li>
                  <li>학급 정보 및 설정</li>
                  <li>칭호, 아이템, 미션 데이터</li>
                  <li>임시 파일 및 캐시</li>
                </ul>
                <p className="text-red-600 font-medium">이 작업은 되돌릴 수 없습니다!</p>
                <p className="text-green-600 text-sm">✅ 사이트 개시 전 깨끗한 상태로 만들 수 있습니다.</p>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction
                onClick={clearAllData}
                className="bg-red-600 hover:bg-red-700"
              >
                삭제하고 새로 시작
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <div className="text-xs text-gray-500 border-t pt-2">
          🔒 이 도구는 개발 모드에서만 표시됩니다.
          <br />
          ⚠️ 실제 운영 시에는 보이지 않습니다.
        </div>
      </CardContent>
    </Card>
  );
}