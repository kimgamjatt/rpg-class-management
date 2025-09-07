import { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

export function ServerStatus() {
  const [isServerOnline, setIsServerOnline] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkServerStatus = async () => {
    setIsChecking(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-45357f6a/health`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        setIsServerOnline(result.status === 'ok');
      } else {
        setIsServerOnline(false);
      }
    } catch (error) {
      console.log('Server health check failed:', error);
      setIsServerOnline(false);
    } finally {
      setIsChecking(false);
      setLastChecked(new Date());
    }
  };

  useEffect(() => {
    // 초기 서버 상태 확인
    checkServerStatus();

    // 5분마다 서버 상태 확인
    const interval = setInterval(checkServerStatus, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    if (isServerOnline === null) return 'bg-gray-500';
    return isServerOnline ? 'bg-green-500' : 'bg-yellow-500';
  };

  const getStatusText = () => {
    if (isServerOnline === null) return '확인 중...';
    return isServerOnline ? '서버 연결됨' : '로컬 모드';
  };

  const getStatusDescription = () => {
    if (isServerOnline === null) return '서버 상태를 확인하고 있습니다.';
    if (isServerOnline) {
      return '서버에 정상적으로 연결되어 모든 기능을 사용할 수 있습니다.';
    }
    return '서버 연결이 불가능하여 로컬 데이터로 작동합니다. 일부 기능이 제한될 수 있습니다.';
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={`${getStatusColor()} text-white border-0`}>
              <div className="flex items-center gap-1">
                {isServerOnline === null ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : isServerOnline ? (
                  <Wifi className="w-3 h-3" />
                ) : (
                  <WifiOff className="w-3 h-3" />
                )}
                <span className="text-xs">{getStatusText()}</span>
              </div>
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={checkServerStatus}
              disabled={isChecking}
              className="h-6 w-6 p-0"
            >
              <RefreshCw className={`w-3 h-3 ${isChecking ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <div className="max-w-xs">
            <p className="font-medium">{getStatusText()}</p>
            <p className="text-sm text-gray-600 mt-1">{getStatusDescription()}</p>
            {lastChecked && (
              <p className="text-xs text-gray-500 mt-2">
                마지막 확인: {lastChecked.toLocaleTimeString()}
              </p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}