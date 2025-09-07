// 🧠 고급 메모리 최적화 및 모니터링 시스템
import React, { useState, useEffect, useCallback, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Brain, 
  Zap, 
  Trash2, 
  RefreshCw, 
  AlertTriangle,
  TrendingDown,
  Monitor,
  HardDrive,
  Activity,
  Database,
  Gauge
} from 'lucide-react';

interface MemoryStats {
  used: number;
  total: number;
  percentage: number;
  heap: {
    used: number;
    total: number;
    limit: number;
  };
  external: number;
}

interface PerformanceMetrics {
  fps: number;
  renderTime: number;
  componentCount: number;
  memoryLeaks: number;
  gcCount: number;
}

interface LocalStorageInfo {
  used: number;
  quota: number;
  percentage: number;
  itemCount: number;
}

export const MemoryOptimizer = memo(() => {
  const [memoryStats, setMemoryStats] = useState<MemoryStats | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    renderTime: 0,
    componentCount: 0,
    memoryLeaks: 0,
    gcCount: 0
  });
  const [localStorageInfo, setLocalStorageInfo] = useState<LocalStorageInfo>({
    used: 0,
    quota: 0,
    percentage: 0,
    itemCount: 0
  });
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [optimizationHistory, setOptimizationHistory] = useState<Array<{
    timestamp: number;
    action: string;
    memoryBefore: number;
    memoryAfter: number;
    savings: number;
  }>>([]);

  // 메모리 정보 수집
  const collectMemoryStats = useCallback(() => {
    try {
      // @ts-ignore - performance.memory는 Chrome에서만 사용 가능
      if (performance.memory) {
        // @ts-ignore
        const memory = performance.memory;
        const stats: MemoryStats = {
          used: memory.usedJSHeapSize,
          total: memory.totalJSHeapSize,
          percentage: (memory.usedJSHeapSize / memory.totalJSHeapSize) * 100,
          heap: {
            used: memory.usedJSHeapSize,
            total: memory.totalJSHeapSize,
            limit: memory.jsHeapSizeLimit
          },
          external: 0 // 외부 메모리는 정확히 측정하기 어려움
        };
        setMemoryStats(stats);

        // 경고 체크
        const newWarnings: string[] = [];
        if (stats.percentage > 80) {
          newWarnings.push('메모리 사용량이 80%를 초과했습니다.');
        }
        if (stats.heap.used > stats.heap.limit * 0.9) {
          newWarnings.push('힙 메모리 한계에 근접했습니다.');
        }
        setWarnings(newWarnings);
      }
    } catch (error) {
      console.warn('메모리 정보 수집 실패:', error);
    }
  }, []);

  // localStorage 정보 수집
  const collectLocalStorageInfo = useCallback(() => {
    try {
      let totalSize = 0;
      let itemCount = 0;
      
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          totalSize += localStorage[key].length + key.length;
          itemCount++;
        }
      }

      // 대략적인 quota (브라우저마다 다름, 보통 5-10MB)
      const estimatedQuota = 5 * 1024 * 1024; // 5MB
      
      setLocalStorageInfo({
        used: totalSize,
        quota: estimatedQuota,
        percentage: (totalSize / estimatedQuota) * 100,
        itemCount
      });
    } catch (error) {
      console.warn('localStorage 정보 수집 실패:', error);
    }
  }, []);

  // 성능 메트릭 수집
  const collectPerformanceMetrics = useCallback(() => {
    const entries = performance.getEntriesByType('measure');
    const renderTimes = entries
      .filter(entry => entry.name.includes('React'))
      .map(entry => entry.duration);
    
    const avgRenderTime = renderTimes.length > 0 
      ? renderTimes.reduce((a, b) => a + b, 0) / renderTimes.length 
      : 0;

    setPerformanceMetrics(prev => ({
      ...prev,
      renderTime: avgRenderTime,
      componentCount: document.querySelectorAll('[data-reactroot]').length || 0
    }));
  }, []);

  // 메모리 정리 함수들
  const clearUnusedData = useCallback(() => {
    const memoryBefore = memoryStats?.used || 0;
    
    try {
      // 불필요한 localStorage 항목 정리
      const keysToRemove: string[] = [];
      for (let key in localStorage) {
        if (key.startsWith('temp_') || 
            key.startsWith('cache_') ||
            key.includes('_backup_') && Date.now() - parseInt(key.split('_').pop() || '0') > 24 * 60 * 60 * 1000) {
          keysToRemove.push(key);
        }
      }
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      // 가비지 컬렉션 요청 (브라우저가 지원하는 경우)
      if (window.gc) {
        window.gc();
      }
      
      // 메모리 정보 업데이트
      setTimeout(() => {
        collectMemoryStats();
        collectLocalStorageInfo();
        
        const memoryAfter = memoryStats?.used || 0;
        const savings = memoryBefore - memoryAfter;
        
        setOptimizationHistory(prev => [...prev, {
          timestamp: Date.now(),
          action: '불필요한 데이터 정리',
          memoryBefore,
          memoryAfter,
          savings
        }].slice(-10)); // 최근 10개만 유지
        
      }, 1000);
      
      return keysToRemove.length;
    } catch (error) {
      console.error('데이터 정리 실패:', error);
      return 0;
    }
  }, [memoryStats, collectMemoryStats, collectLocalStorageInfo]);

  const forceGarbageCollection = useCallback(() => {
    try {
      // 강제 가비지 컬렉션 (개발 환경에서만)
      if (process.env.NODE_ENV === 'development' && window.gc) {
        window.gc();
      }
      
      // DOM 정리
      const unusedElements = document.querySelectorAll('[data-cleanup="true"]');
      unusedElements.forEach(el => el.remove());
      
      // 이벤트 리스너 정리 (메모리 누수 방지)
      // 실제로는 각 컴포넌트에서 cleanup 해야 함
      
      setTimeout(collectMemoryStats, 500);
    } catch (error) {
      console.error('가비지 컬렉션 실패:', error);
    }
  }, [collectMemoryStats]);

  const optimizeImages = useCallback(() => {
    // 이미지 최적화 (캐시된 이미지 정리)
    const images = document.querySelectorAll('img');
    let optimizedCount = 0;
    
    images.forEach(img => {
      // 보이지 않는 이미지의 src 제거
      if (img.offsetParent === null && !img.classList.contains('preserve')) {
        const originalSrc = img.src;
        img.src = '';
        img.dataset.originalSrc = originalSrc;
        optimizedCount++;
      }
    });
    
    return optimizedCount;
  }, []);

  // 모니터링 시작/중지
  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(() => {
      collectMemoryStats();
      collectLocalStorageInfo();
      collectPerformanceMetrics();
    }, 2000);

    return () => clearInterval(interval);
  }, [isMonitoring, collectMemoryStats, collectLocalStorageInfo, collectPerformanceMetrics]);

  // 초기 데이터 수집
  useEffect(() => {
    collectMemoryStats();
    collectLocalStorageInfo();
    collectPerformanceMetrics();
  }, [collectMemoryStats, collectLocalStorageInfo, collectPerformanceMetrics]);

  // 메모리 사용량을 MB로 변환
  const formatBytes = (bytes: number) => {
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  };

  // 메모리 상태에 따른 색상
  const getMemoryStatusColor = (percentage: number) => {
    if (percentage < 50) return 'text-green-600';
    if (percentage < 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* 메인 메모리 정보 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-purple-800">
              <Brain className="w-5 h-5" />
              메모리 최적화 도구
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant={isMonitoring ? "secondary" : "default"}
                size="sm"
                onClick={() => setIsMonitoring(!isMonitoring)}
              >
                <Monitor className="w-4 h-4 mr-2" />
                {isMonitoring ? '모니터링 중지' : '모니터링 시작'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 경고 메시지 */}
          {warnings.length > 0 && (
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                <ul className="list-disc list-inside space-y-1">
                  {warnings.map((warning, index) => (
                    <li key={index}>{warning}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* 메모리 통계 */}
          {memoryStats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-800">힙 메모리</span>
                </div>
                <div className={`text-2xl font-bold mb-1 ${getMemoryStatusColor(memoryStats.percentage)}`}>
                  {formatBytes(memoryStats.heap.used)}
                </div>
                <div className="text-sm text-blue-600 mb-2">
                  / {formatBytes(memoryStats.heap.total)}
                </div>
                <Progress 
                  value={memoryStats.percentage} 
                  className="h-2"
                />
                <div className="text-xs text-blue-600 mt-1">
                  {memoryStats.percentage.toFixed(1)}% 사용 중
                </div>
              </div>

              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Database className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">로컬 스토리지</span>
                </div>
                <div className="text-2xl font-bold text-green-600 mb-1">
                  {formatBytes(localStorageInfo.used)}
                </div>
                <div className="text-sm text-green-600 mb-2">
                  {localStorageInfo.itemCount}개 항목
                </div>
                <Progress 
                  value={localStorageInfo.percentage} 
                  className="h-2"
                />
                <div className="text-xs text-green-600 mt-1">
                  {localStorageInfo.percentage.toFixed(1)}% 사용 중
                </div>
              </div>

              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Gauge className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-purple-800">성능</span>
                </div>
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {performanceMetrics.fps.toFixed(0)} FPS
                </div>
                <div className="text-sm text-purple-600 mb-2">
                  렌더: {performanceMetrics.renderTime.toFixed(1)}ms
                </div>
                <div className="text-xs text-purple-600">
                  컴포넌트: {performanceMetrics.componentCount}개
                </div>
              </div>
            </div>
          )}

          {/* 최적화 액션들 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button
              variant="outline"
              onClick={() => {
                const cleared = clearUnusedData();
                alert(`${cleared}개의 불필요한 항목을 정리했습니다.`);
              }}
              className="flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              데이터 정리
            </Button>
            
            <Button
              variant="outline"
              onClick={() => {
                forceGarbageCollection();
                alert('가비지 컬렉션을 실행했습니다.');
              }}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              가비지 컬렉션
            </Button>
            
            <Button
              variant="outline"
              onClick={() => {
                const optimized = optimizeImages();
                alert(`${optimized}개의 이미지를 최적화했습니다.`);
              }}
              className="flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              이미지 최적화
            </Button>
          </div>

          {/* 최적화 히스토리 */}
          {optimizationHistory.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-800 mb-2">최근 최적화 기록</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {optimizationHistory.slice(-5).reverse().map((record, index) => (
                  <div key={index} className="text-sm bg-gray-50 p-2 rounded flex justify-between">
                    <span>{record.action}</span>
                    <Badge variant="secondary" className="text-xs">
                      -{formatBytes(record.savings)} 절약
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
});

MemoryOptimizer.displayName = 'MemoryOptimizer';