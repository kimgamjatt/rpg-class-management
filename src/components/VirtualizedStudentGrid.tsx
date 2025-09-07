import React, { memo, useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { VirtualizedGrid, useVirtualizationStats } from './VirtualizedGrid';
import { StudentCard } from './StudentCard';
import { PerformanceMonitor } from './PerformanceMonitor';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Search, 
  Filter, 
  Users, 
  TrendingUp, 
  Settings, 
  Monitor,
  Zap,
  Eye,
  Grid3X3,
  Expand
} from 'lucide-react';

interface Student {
  id: string;
  name: string;
  number: number;
  level: number;
  experience: number;
  experienceToNext: number;
  avatarUrl?: string;
  personalData: {
    titles: Array<{
      titleId: string;
      title: {
        emoji: string;
        name: string;
      };
      isEquipped: boolean;
    }>;
    inventory: {
      items: any[];
    };
  };
}

interface VirtualizedStudentGridProps {
  students: Student[];
  onStudentClick: (studentId: string) => void;
  onStudentDelete?: (studentId: string) => void;
  showPerformanceStats?: boolean;
  className?: string;
}

// 필터 및 정렬 옵션
type SortOption = 'name' | 'level' | 'experience' | 'number';
type FilterOption = 'all' | 'high-level' | 'low-level' | 'no-title';
type CardSize = 'small' | 'medium' | 'large' | 'extra-large';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'number', label: '번호순' },
  { value: 'name', label: '이름순' },
  { value: 'level', label: '레벨순' },
  { value: 'experience', label: '경험치순' },
];

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'high-level', label: '고레벨 (Lv.10+)' },
  { value: 'low-level', label: '저레벨 (Lv.1-9)' },
  { value: 'no-title', label: '칭호 없음' },
];

const CARD_SIZE_OPTIONS: { value: CardSize; label: string; width: number; height: number; icon: string }[] = [
  { value: 'small', label: '작게', width: 160, height: 240, icon: '📱' },
  { value: 'medium', label: '보통', width: 200, height: 280, icon: '💻' },
  { value: 'large', label: '크게', width: 240, height: 320, icon: '🖥️' },
  { value: 'extra-large', label: '매우 크게', width: 280, height: 360, icon: '📺' },
];

export const VirtualizedStudentGrid = memo<VirtualizedStudentGridProps>(({
  students,
  onStudentClick,
  onStudentDelete,
  showPerformanceStats = false,
  className = '',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('number');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  const [cardSize, setCardSize] = useState<CardSize>('medium');
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [isPerformanceExpanded, setIsPerformanceExpanded] = useState(false);
  
  // FPS 계산을 위한 상태
  const [fps, setFps] = useState(60);
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  // 필터링 및 정렬된 학생 목록
  const filteredAndSortedStudents = useMemo(() => {
    let filtered = students.filter(student => 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.number.toString().includes(searchTerm)
    );

    // 필터 적용
    switch (filterBy) {
      case 'high-level':
        filtered = filtered.filter(student => student.level >= 10);
        break;
      case 'low-level':
        filtered = filtered.filter(student => student.level < 10);
        break;
      case 'no-title':
        filtered = filtered.filter(student => 
          !student.personalData.titles.some(title => title.isEquipped)
        );
        break;
    }

    // 정렬 적용
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'level':
          return b.level - a.level;
        case 'experience':
          return b.experience - a.experience;
        case 'number':
        default:
          return a.number - b.number;
      }
    });

    return filtered;
  }, [students, searchTerm, sortBy, filterBy]);

  // 성능 통계
  const performanceStats = useVirtualizationStats(filteredAndSortedStudents);

  // FPS 계산
  useEffect(() => {
    const calculateFPS = () => {
      frameCount.current++;
      const currentTime = performance.now();
      const delta = currentTime - lastTime.current;
      
      if (delta >= 1000) {
        setFps((frameCount.current * 1000) / delta);
        frameCount.current = 0;
        lastTime.current = currentTime;
      }
      
      requestAnimationFrame(calculateFPS);
    };
    
    const animationId = requestAnimationFrame(calculateFPS);
    return () => cancelAnimationFrame(animationId);
  }, []);

  // 스크롤 감지
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollPosition(e.currentTarget.scrollTop);
    setIsScrolling(true);
    
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 150);
  }, []);

  // 정리
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  // 현재 카드 크기 설정 가져오기
  const currentCardConfig = useMemo(() => 
    CARD_SIZE_OPTIONS.find(option => option.value === cardSize) || CARD_SIZE_OPTIONS[1],
    [cardSize]
  );

  // 학생 카드 렌더링 함수
  const renderStudentCard = useCallback((student: Student, index: number) => {
    return (
      <StudentCard
        key={student.id}
        id={student.id}
        name={student.name}
        number={student.number}
        level={student.level}
        experience={student.experience}
        experienceToNext={student.experienceToNext}
        avatarUrl={student.avatarUrl}
        size={cardSize}
        onClick={() => onStudentClick(student.id)}
        onDelete={onStudentDelete ? (e) => {
          e.stopPropagation();
          onStudentDelete(student.id);
        } : undefined}
      />
    );
  }, [onStudentClick, onStudentDelete, cardSize]);

  // 검색 핸들러
  const handleSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  // 현재 성능 통계 객체
  const currentPerformanceStats = useMemo(() => ({
    fps,
    memoryUsage: performanceStats.memoryUsage / 1024 / 1024, // MB로 변환
    renderTime: performanceStats.renderTime,
    itemsRendered: Math.min(20, filteredAndSortedStudents.length), // 대략적인 가시 아이템 수
    totalItems: filteredAndSortedStudents.length,
    scrollPosition,
    isScrolling,
  }), [fps, performanceStats, filteredAndSortedStudents.length, scrollPosition, isScrolling]);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 상단 컨트롤 패널 */}
      <Card className="bg-white shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-purple-800">
              <Users className="w-5 h-5" />
              학생 목록 ({filteredAndSortedStudents.length}명)
            </CardTitle>
            
            {/* 성능 통계 토글 */}
            {showPerformanceStats && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPerformanceExpanded(!isPerformanceExpanded)}
                className="flex items-center gap-2"
              >
                <Monitor className="w-4 h-4" />
                성능 정보
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {/* 검색 및 필터 */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* 검색 */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="이름 또는 번호로 검색..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* 정렬 */}
            <Select value={sortBy} onValueChange={(value: SortOption) => setSortBy(value)}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* 필터 */}
            <Select value={filterBy} onValueChange={(value: FilterOption) => setFilterBy(value)}>
              <SelectTrigger className="w-full sm:w-36">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                {FILTER_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* 카드 크기 선택 */}
            <Select value={cardSize} onValueChange={(value: CardSize) => setCardSize(value)}>
              <SelectTrigger className="w-full sm:w-32">
                <div className="flex items-center gap-2">
                  <Grid3X3 className="w-4 h-4" />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                {CARD_SIZE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      <span>{option.icon}</span>
                      <span>{option.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 성능 통계 패널 */}
          {showPerformanceStats && (
            <PerformanceMonitor
              stats={currentPerformanceStats}
              isExpanded={isPerformanceExpanded}
              onToggleExpanded={() => setIsPerformanceExpanded(!isPerformanceExpanded)}
            />
          )}

          {/* 필터 결과 및 카드 크기 표시 */}
          {(searchTerm || filterBy !== 'all' || cardSize !== 'medium') && (
            <div className="flex items-center gap-2 flex-wrap">
              {searchTerm && (
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  검색: {searchTerm}
                </Badge>
              )}
              {filterBy !== 'all' && (
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  필터: {FILTER_OPTIONS.find(opt => opt.value === filterBy)?.label}
                </Badge>
              )}
              {cardSize !== 'medium' && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                  크기: {currentCardConfig.label} ({currentCardConfig.width}×{currentCardConfig.height})
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchTerm('');
                  setFilterBy('all');
                  setCardSize('medium');
                }}
                className="h-6 px-2 text-xs"
              >
                초기화
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 가상화된 학생 그리드 - PC에서 7개 컬럼 */}
      <div className="bg-white rounded-2xl shadow-sm p-4 min-h-[600px] student-grid-container">
        <div onScroll={handleScroll}>
          <VirtualizedGrid
            items={filteredAndSortedStudents}
            renderItem={renderStudentCard}
            itemWidth={currentCardConfig.width}
            itemHeight={currentCardConfig.height}
            gap={16}
            className="w-full h-full student-grid-7cols"
            overscanRowCount={1}
            overscanColumnCount={1}
          />
        </div>
      </div>
    </div>
  );
});

VirtualizedStudentGrid.displayName = 'VirtualizedStudentGrid';