import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { 
  Monitor, 
  Cpu, 
  HardDrive, 
  Zap, 
  Clock, 
  Eye, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Maximize2,
  Minimize2
} from 'lucide-react';

interface PerformanceStats {
  fps: number;
  memoryUsage: number;
  renderTime: number;
  itemsRendered: number;
  totalItems: number;
  scrollPosition: number;
  isScrolling: boolean;
}

interface PerformanceMonitorProps {
  stats: PerformanceStats;
  isExpanded?: boolean;
  onToggleExpanded?: () => void;
  className?: string;
}

export function PerformanceMonitor({ 
  stats, 
  isExpanded = false, 
  onToggleExpanded,
  className = '' 
}: PerformanceMonitorProps) {
  const [history, setHistory] = useState<PerformanceStats[]>([]);
  const [isRecording, setIsRecording] = useState(true);

  // 성능 데이터 히스토리 관리
  useEffect(() => {
    if (isRecording) {
      setHistory(prev => {
        const newHistory = [...prev, { ...stats, timestamp: Date.now() as any }];
        // 최근 50개 데이터만 유지
        return newHistory.slice(-50);
      });
    }
  }, [stats, isRecording]);

  // 성능 등급 계산
  const getPerformanceGrade = (fps: number, memoryUsage: number, renderTime: number) => {
    if (fps >= 55 && memoryUsage < 50 && renderTime < 16) {
      return { grade: 'A', color: 'green', label: '우수' };
    } else if (fps >= 45 && memoryUsage < 100 && renderTime < 32) {
      return { grade: 'B', color: 'blue', label: '양호' };
    } else if (fps >= 30 && memoryUsage < 200 && renderTime < 50) {
      return { grade: 'C', color: 'yellow', label: '보통' };
    } else {
      return { grade: 'D', color: 'red', label: '개선 필요' };
    }
  };

  const performanceGrade = getPerformanceGrade(stats.fps, stats.memoryUsage, stats.renderTime);

  // 히스토리 평균 계산
  const avgStats = history.length > 0 ? {
    fps: history.reduce((sum, s) => sum + s.fps, 0) / history.length,
    memoryUsage: history.reduce((sum, s) => sum + s.memoryUsage, 0) / history.length,
    renderTime: history.reduce((sum, s) => sum + s.renderTime, 0) / history.length,
  } : { fps: 0, memoryUsage: 0, renderTime: 0 };

  // 성능 개선 제안
  const getPerformanceTips = () => {
    const tips = [];
    
    if (stats.fps < 30) {
      tips.push('⚡ FPS가 낮습니다. 스크롤 속도를 줄이거나 아이템 크기를 조정해보세요.');
    }
    
    if (stats.memoryUsage > 150) {
      tips.push('💾 메모리 사용량이 높습니다. 브라우저 탭을 정리하거나 새로고침해보세요.');
    }
    
    if (stats.renderTime > 50) {
      tips.push('🎨 렌더링 시간이 깁니다. 복잡한 스타일을 단순화해보세요.');
    }
    
    if (stats.itemsRendered > stats.totalItems * 0.8) {
      tips.push('👁️ 많은 아이템이 동시에 렌더링되고 있습니다. 화면 크기를 조정해보세요.');
    }

    if (tips.length === 0) {
      tips.push('✨ 성능이 좋습니다! 현재 상태를 유지하세요.');
    }
    
    return tips;
  };

  const performanceTips = getPerformanceTips();

  // 축약 버전
  if (!isExpanded) {
    return (
      <Card className={`bg-white shadow-sm border-2 ${performanceGrade.color === 'green' ? 'border-green-200' : 
        performanceGrade.color === 'blue' ? 'border-blue-200' : 
        performanceGrade.color === 'yellow' ? 'border-yellow-200' : 'border-red-200'} ${className}`}>
        <CardContent className="p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Monitor className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">성능</span>
              <Badge 
                className={`text-xs ${performanceGrade.color === 'green' ? 'bg-green-100 text-green-800' : 
                  performanceGrade.color === 'blue' ? 'bg-blue-100 text-blue-800' : 
                  performanceGrade.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}
              >
                {performanceGrade.grade}
              </Badge>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span>{stats.fps.toFixed(0)} FPS</span>
              <span>{stats.memoryUsage.toFixed(0)}MB</span>
              {onToggleExpanded && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onToggleExpanded}
                  className="h-6 w-6 p-0"
                >
                  <Maximize2 className="w-3 h-3" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // 확장 버전
  return (
    <Card className={`bg-white shadow-sm ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Monitor className="w-5 h-5" />
            성능 모니터
            <Badge 
              className={`${performanceGrade.color === 'green' ? 'bg-green-100 text-green-800' : 
                performanceGrade.color === 'blue' ? 'bg-blue-100 text-blue-800' : 
                performanceGrade.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}
            >
              등급 {performanceGrade.grade} - {performanceGrade.label}
            </Badge>
          </CardTitle>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsRecording(!isRecording)}
              className="flex items-center gap-2"
            >
              {isRecording ? (
                <>
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  기록 중
                </>
              ) : (
                <>
                  <div className="w-2 h-2 bg-gray-400 rounded-full" />
                  일시정지
                </>
              )}
            </Button>
            
            {onToggleExpanded && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onToggleExpanded}
                className="flex items-center gap-2"
              >
                <Minimize2 className="w-4 h-4" />
                축소
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 실시간 통계 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">FPS</span>
            </div>
            <div className="text-lg font-bold text-blue-700">{stats.fps.toFixed(1)}</div>
            <div className="text-xs text-blue-600">평균: {avgStats.fps.toFixed(1)}</div>
          </div>

          <div className="p-3 bg-purple-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <HardDrive className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-800">메모리</span>
            </div>
            <div className="text-lg font-bold text-purple-700">{stats.memoryUsage.toFixed(0)}MB</div>
            <div className="text-xs text-purple-600">평균: {avgStats.memoryUsage.toFixed(0)}MB</div>
          </div>

          <div className="p-3 bg-green-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">렌더링</span>
            </div>
            <div className="text-lg font-bold text-green-700">{stats.renderTime.toFixed(1)}ms</div>
            <div className="text-xs text-green-600">평균: {avgStats.renderTime.toFixed(1)}ms</div>
          </div>

          <div className="p-3 bg-orange-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Eye className="w-4 h-4 text-orange-600" />
              <span className="text-sm font-medium text-orange-800">가시 아이템</span>
            </div>
            <div className="text-lg font-bold text-orange-700">{stats.itemsRendered}</div>
            <div className="text-xs text-orange-600">전체: {stats.totalItems}개</div>
          </div>
        </div>

        {/* 성능 진행률 */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>FPS (목표: 60)</span>
              <span>{stats.fps.toFixed(1)}/60</span>
            </div>
            <Progress value={(stats.fps / 60) * 100} className="h-2" />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>렌더링 효율 (목표: 16ms 이하)</span>
              <span>{stats.renderTime.toFixed(1)}ms</span>
            </div>
            <Progress 
              value={Math.max(0, 100 - (stats.renderTime / 16) * 100)} 
              className="h-2" 
            />
          </div>
        </div>

        {/* 성능 개선 제안 */}
        <div className="p-3 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-800 mb-2 flex items-center gap-2">
            {performanceGrade.color === 'red' ? 
              <AlertTriangle className="w-4 h-4 text-red-500" /> : 
              <CheckCircle className="w-4 h-4 text-green-500" />
            }
            성능 제안
          </h4>
          <div className="space-y-1">
            {performanceTips.map((tip, index) => (
              <div key={index} className="text-xs text-gray-600">
                {tip}
              </div>
            ))}
          </div>
        </div>

        {/* 스크롤 상태 */}
        {stats.isScrolling && (
          <div className="p-2 bg-yellow-50 rounded-lg border border-yellow-200">
            <div className="flex items-center gap-2 text-sm text-yellow-800">
              <RefreshCw className="w-4 h-4 animate-spin" />
              스크롤 중... (위치: {Math.round(stats.scrollPosition)}px)
            </div>
          </div>
        )}

        {/* 히스토리 정리 */}
        <div className="flex justify-between items-center pt-2 border-t border-gray-200">
          <span className="text-xs text-gray-500">
            {history.length}개 샘플 기록됨
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setHistory([])}
            className="text-xs h-6 px-2"
          >
            히스토리 지우기
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}