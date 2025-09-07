import React, { useMemo, useCallback, useRef, useEffect, useState } from 'react';

interface VirtualizedGridProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  itemWidth: number;
  itemHeight: number;
  gap?: number;
  className?: string;
  overscanRowCount?: number;
  overscanColumnCount?: number;
  onItemClick?: (item: T, index: number) => void;
}

// 네이티브 가상화 그리드 구현
export function VirtualizedGrid<T>({
  items,
  renderItem,
  itemWidth,
  itemHeight,
  gap = 16,
  className = '',
  overscanRowCount = 2,
  overscanColumnCount = 2,
}: VirtualizedGridProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 600 });
  const [scrollTop, setScrollTop] = useState(0);

  // 컨테이너 크기 감지
  useEffect(() => {
    if (!containerRef.current) return;

    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };

    // 초기 크기 설정
    updateSize();

    // ResizeObserver가 지원되는 경우 사용, 아니면 window resize 이벤트 사용
    if (typeof ResizeObserver !== 'undefined') {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          setContainerSize({ width, height });
        }
      });

      resizeObserver.observe(containerRef.current);

      return () => {
        resizeObserver.disconnect();
      };
    } else {
      // Fallback for older browsers
      window.addEventListener('resize', updateSize);
      return () => {
        window.removeEventListener('resize', updateSize);
      };
    }
  }, []);

  // 스크롤 이벤트 핸들러
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  // 그리드 계산 - 학생 관리에서 한 줄에 정확히 7명씩 표시되도록 완전히 고정
  const gridConfig = useMemo(() => {
    const availableWidth = containerSize.width - gap;
    
    // 학생 관리에서는 무조건 7개 컬럼으로 고정 (사용자 요청)
    // 반응형: 모바일(640px 이하) = 2개, 작은 태블릿(900px 이하) = 3개, 중간 태블릿(1100px 이하) = 4개, 큰 태블릿(1300px 이하) = 5개, 넓은 스크린(1500px 이하) = 6개, 매우 넓은 데스크톱 = 7개
    let FIXED_COLUMNS = 7;
    
    if (typeof window !== 'undefined') {
      const windowWidth = window.innerWidth;
      if (windowWidth <= 640) {
        FIXED_COLUMNS = 2; // 모바일
      } else if (windowWidth <= 900) {
        FIXED_COLUMNS = 3; // 작은 태블릿
      } else if (windowWidth <= 1100) {
        FIXED_COLUMNS = 4; // 중간 태블릿
      } else if (windowWidth <= 1300) {
        FIXED_COLUMNS = 5; // 큰 태블릿
      } else if (windowWidth <= 1500) {
        FIXED_COLUMNS = 6; // 넓은 스크린
      } else {
        FIXED_COLUMNS = 7; // 매우 넓은 데스크톱
      }
    }
    
    // 항상 고정된 컬럼 수 사용 (availableWidth 무시)
    const columnsPerRow = FIXED_COLUMNS;
    const rowCount = Math.ceil(items.length / columnsPerRow);
    const totalHeight = rowCount * (itemHeight + gap);
    
    return {
      columnsPerRow,
      rowCount,
      totalHeight,
      itemWidthWithGap: itemWidth + gap,
      itemHeightWithGap: itemHeight + gap,
    };
  }, [containerSize.width, itemWidth, itemHeight, gap, items.length]);

  // 가시 영역 계산
  const visibleRange = useMemo(() => {
    const { rowCount, itemHeightWithGap } = gridConfig;
    
    const startRow = Math.max(0, Math.floor(scrollTop / itemHeightWithGap) - overscanRowCount);
    const endRow = Math.min(
      rowCount - 1,
      Math.ceil((scrollTop + containerSize.height) / itemHeightWithGap) + overscanRowCount
    );
    
    return { startRow, endRow };
  }, [scrollTop, containerSize.height, gridConfig, overscanRowCount]);

  // 렌더링할 아이템들
  const visibleItems = useMemo(() => {
    const { startRow, endRow } = visibleRange;
    const { columnsPerRow } = gridConfig;
    const renderedItems: Array<{
      item: T;
      index: number;
      x: number;
      y: number;
    }> = [];

    for (let row = startRow; row <= endRow; row++) {
      for (let col = 0; col < columnsPerRow; col++) {
        const index = row * columnsPerRow + col;
        if (index >= items.length) break;
        
        const item = items[index];
        const x = col * gridConfig.itemWidthWithGap + gap / 2;
        const y = row * gridConfig.itemHeightWithGap + gap / 2;
        
        renderedItems.push({ item, index, x, y });
      }
    }
    
    return renderedItems;
  }, [items, visibleRange, gridConfig, gap]);

  // 빈 상태 처리
  if (items.length === 0) {
    return (
      <div 
        ref={containerRef}
        className={`flex items-center justify-center min-h-[400px] ${className}`}
      >
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-4">📝</div>
          <p>표시할 항목이 없습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className={`w-full h-full overflow-auto ${className}`}
      style={{ minHeight: '400px' }}
      onScroll={handleScroll}
    >
      <div 
        className="relative"
        style={{ 
          height: gridConfig.totalHeight,
          width: '100%'
        }}
      >
        {visibleItems.map(({ item, index, x, y }) => (
          <div
            key={index}
            className="absolute"
            style={{
              left: x,
              top: y,
              width: itemWidth,
              height: itemHeight,
            }}
          >
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    </div>
  );
}

// 성능 통계를 위한 Hook
export function useVirtualizationStats<T>(items: T[]) {
  const [stats, setStats] = useState({
    totalItems: 0,
    renderTime: 0,
    memoryUsage: 0,
  });

  useEffect(() => {
    const startTime = performance.now();
    
    setStats(prev => ({
      ...prev,
      totalItems: items.length,
      renderTime: performance.now() - startTime,
    }));

    // 메모리 사용량 추정 (대략적)
    if ('memory' in performance) {
      setStats(prev => ({
        ...prev,
        memoryUsage: (performance as any).memory?.usedJSHeapSize || 0,
      }));
    }
  }, [items]);

  return stats;
}

// 가상화된 리스트를 위한 유틸리티 함수들
export const VirtualizationUtils = {
  // 아이템이 보이는 영역에 있는지 확인
  isItemVisible: (
    itemIndex: number,
    startIndex: number,
    endIndex: number
  ): boolean => {
    return itemIndex >= startIndex && itemIndex <= endIndex;
  },

  // 그리드에서 특정 아이템의 위치 계산
  getItemPosition: (
    itemIndex: number,
    columnsPerRow: number,
    itemWidth: number,
    itemHeight: number,
    gap: number
  ) => {
    const row = Math.floor(itemIndex / columnsPerRow);
    const col = itemIndex % columnsPerRow;
    
    return {
      x: col * (itemWidth + gap),
      y: row * (itemHeight + gap),
      row,
      col,
    };
  },

  // 성능 최적화를 위한 디바운스 함수
  debounce: <T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): T => {
    let timeout: NodeJS.Timeout;
    return ((...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(null, args), wait);
    }) as T;
  },

  // 스로틀 함수
  throttle: <T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): T => {
    let inThrottle: boolean;
    return ((...args: any[]) => {
      if (!inThrottle) {
        func.apply(null, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    }) as T;
  },
};