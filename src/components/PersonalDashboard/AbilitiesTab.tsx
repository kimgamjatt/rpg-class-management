import React, { memo, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { 
  BarChart3, 
  BookOpen, 
  Target, 
  Palette, 
  Heart, 
  Zap, 
  MessageSquare 
} from 'lucide-react';

interface Abilities {
  intelligence: number;
  diligence: number;
  creativity: number;
  character: number;
  fitness: number;
  communication: number;
}

interface AbilitiesTabProps {
  abilities: Abilities;
}

const abilityConfig = [
  { key: 'intelligence', name: '지력', icon: BookOpen, color: '#4285f4', bgColor: 'bg-blue-50' },
  { key: 'diligence', name: '성실성', icon: Target, color: '#34a853', bgColor: 'bg-green-50' },
  { key: 'creativity', name: '창의력', icon: Palette, color: '#9c27b0', bgColor: 'bg-purple-50' },
  { key: 'character', name: '인성', icon: Heart, color: '#e91e63', bgColor: 'bg-pink-50' },
  { key: 'fitness', name: '체력', icon: Zap, color: '#ff9800', bgColor: 'bg-orange-50' },
  { key: 'communication', name: '의사소통', icon: MessageSquare, color: '#00bcd4', bgColor: 'bg-cyan-50' }
] as const;

export const AbilitiesTab = memo<AbilitiesTabProps>(({ abilities }) => {
  // 육각형 레이더 차트를 위한 계산
  const radarPoints = useMemo(() => {
    const center = { x: 150, y: 150 };
    const maxRadius = 100;
    const angleStep = (2 * Math.PI) / 6;
    const maxAbilityValue = 50;
    
    return abilityConfig.map((ability, index) => {
      const value = abilities[ability.key as keyof Abilities];
      const radius = (value / maxAbilityValue) * maxRadius;
      const angle = index * angleStep - Math.PI / 2;
      
      return {
        x: center.x + Math.cos(angle) * radius,
        y: center.y + Math.sin(angle) * radius,
        outerX: center.x + Math.cos(angle) * maxRadius,
        outerY: center.y + Math.sin(angle) * maxRadius,
        value,
        angle,
        ability
      };
    });
  }, [abilities]);

  const pathData = useMemo(() => {
    return radarPoints.map((point, index) => 
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ') + ' Z';
  }, [radarPoints]);

  return (
    <div className="space-y-4">
      {/* 육각형 레이더 차트 */}
      <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 shadow-sm">
        <CardHeader>
          <CardTitle className="text-center text-purple-800">
            <div className="flex items-center justify-center gap-2 mb-2">
              <BarChart3 className="w-6 h-6" />
              📊 능력치 통합 분석
            </div>
            <p className="text-sm text-purple-600 font-normal">
              육각형 데이터 차트로 한눈에 확인하세요
            </p>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center mb-6">
            <div className="relative">
              <svg width="300" height="300" className="overflow-visible">
                {/* 배경 원 */}
                <circle
                  cx="150"
                  cy="150"
                  r="110"
                  fill="white"
                  stroke="#e2e8f0"
                  strokeWidth="2"
                />
                
                {/* 격자선 */}
                {[10, 20, 30, 40, 50].map((level) => {
                  const radius = (level / 50) * 100;
                  const points = abilityConfig.map((_, index) => {
                    const angle = index * (2 * Math.PI / 6) - Math.PI / 2;
                    return {
                      x: 150 + Math.cos(angle) * radius,
                      y: 150 + Math.sin(angle) * radius
                    };
                  });
                  const gridPathData = points.map((point, index) => 
                    `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
                  ).join(' ') + ' Z';
                  
                  return (
                    <path
                      key={level}
                      d={gridPathData}
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="1"
                      opacity="0.4"
                    />
                  );
                })}
                
                {/* 축선 */}
                {radarPoints.map((point, index) => (
                  <line
                    key={index}
                    x1="150"
                    y1="150"
                    x2={point.outerX}
                    y2={point.outerY}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                    opacity="0.5"
                  />
                ))}
                
                {/* 데이터 영역 */}
                <path
                  d={pathData}
                  fill="rgba(139, 92, 246, 0.2)"
                  stroke="#8b5cf6"
                  strokeWidth="2"
                />
                
                {/* 데이터 포인트 */}
                {radarPoints.map((point, index) => (
                  <circle
                    key={index}
                    cx={point.x}
                    cy={point.y}
                    r="4"
                    fill="#8b5cf6"
                    stroke="white"
                    strokeWidth="2"
                  />
                ))}
                
                {/* 능력치 라벨 */}
                {radarPoints.map((point, index) => {
                  const labelX = point.outerX + (point.outerX > 150 ? 20 : -50);
                  const labelY = point.outerY + (point.outerY > 150 ? 15 : -5);
                  
                  return (
                    <g key={index}>
                      <text
                        x={labelX}
                        y={labelY}
                        textAnchor={point.outerX > 150 ? "start" : "end"}
                        className="text-xs font-medium fill-purple-700"
                      >
                        {point.ability.name}
                      </text>
                      <text
                        x={labelX}
                        y={labelY + 12}
                        textAnchor={point.outerX > 150 ? "start" : "end"}
                        className="text-xs font-bold fill-purple-600"
                      >
                        {point.value}/50
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* 능력치 상세 목록 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {abilityConfig.map((ability) => {
              const IconComponent = ability.icon;
              const value = abilities[ability.key as keyof Abilities];
              const percentage = (value / 50) * 100;
              
              return (
                <div
                  key={ability.key}
                  className={`p-4 rounded-lg border-2 ${ability.bgColor} border-opacity-30`}
                  style={{ borderColor: ability.color + '40' }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <IconComponent 
                      className="w-6 h-6" 
                      style={{ color: ability.color }}
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span 
                          className="font-semibold"
                          style={{ color: ability.color }}
                        >
                          {ability.name}
                        </span>
                        <span 
                          className="text-sm font-bold"
                          style={{ color: ability.color }}
                        >
                          {value}/50
                        </span>
                      </div>
                      <Progress 
                        value={percentage} 
                        className="h-2"
                        style={{
                          backgroundColor: ability.color + '20'
                        }}
                      />
                    </div>
                  </div>
                  
                  {/* 능력치 등급 표시 */}
                  <div className="text-center">
                    <span 
                      className="text-xs px-2 py-1 rounded-full font-medium"
                      style={{
                        backgroundColor: ability.color + '20',
                        color: ability.color
                      }}
                    >
                      {value >= 40 ? '매우 우수' : 
                       value >= 30 ? '우수' : 
                       value >= 20 ? '보통' : 
                       value >= 10 ? '노력 필요' : '시작 단계'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
});

AbilitiesTab.displayName = 'AbilitiesTab';