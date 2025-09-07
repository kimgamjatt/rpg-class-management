import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  BookOpen,
  Target,
  Palette,
  Heart,
  Zap,
  MessageSquare,
  TrendingUp,
  BarChart3,
  Star,
  Award,
  LineChart
} from "lucide-react";

interface AbilityGrowthChartProps {
  student: any;
}

export function AbilityGrowthChart({ student }: AbilityGrowthChartProps) {
  const abilities = [
    { key: 'intelligence', name: '지력', icon: BookOpen, color: '#4285f4', bgColor: 'from-blue-400 to-blue-600' },
    { key: 'diligence', name: '성실성', icon: Target, color: '#34a853', bgColor: 'from-green-400 to-green-600' },
    { key: 'creativity', name: '창의력', icon: Palette, color: '#9c27b0', bgColor: 'from-purple-400 to-purple-600' },
    { key: 'character', name: '인성', icon: Heart, color: '#e91e63', bgColor: 'from-pink-400 to-pink-600' },
    { key: 'fitness', name: '체력', icon: Zap, color: '#ff9800', bgColor: 'from-orange-400 to-orange-600' },
    { key: 'communication', name: '의사소통', icon: MessageSquare, color: '#00bcd4', bgColor: 'from-cyan-400 to-cyan-600' }
  ];

  // 능력치 성장 데이터 시뮬레이션 (실제로는 히스토리에서 가져와야 함)
  const generateGrowthData = (abilityKey: string) => {
    const currentValue = student.abilities[abilityKey] || 0;
    const baseGrowth = Math.floor(currentValue / 10); // 대략적인 성장 단계
    const data = [];
    
    for (let i = 0; i <= baseGrowth; i++) {
      data.push({
        week: `${i + 1}주차`,
        value: Math.min(Math.floor((i + 1) * (currentValue / (baseGrowth + 1)) + Math.random() * 3), 50)
      });
    }
    
    return data;
  };

  // 능력치 등급 계산
  const getAbilityGrade = (value: number) => {
    if (value >= 40) return { grade: 'S', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    if (value >= 30) return { grade: 'A', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    if (value >= 20) return { grade: 'B', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (value >= 10) return { grade: 'C', color: 'text-orange-600', bgColor: 'bg-orange-100' };
    return { grade: 'D', color: 'text-red-600', bgColor: 'bg-red-100' };
  };

  // 성장률 계산
  const calculateGrowthRate = (abilityKey: string) => {
    const data = generateGrowthData(abilityKey);
    if (data.length < 2) return 0;
    const lastWeek = data[data.length - 1].value;
    const firstWeek = data[0].value || 1;
    return Math.round(((lastWeek - firstWeek) / firstWeek) * 100);
  };

  // 능력치 균형 점수 계산
  const calculateBalanceScore = () => {
    const values = abilities.map(ability => student.abilities[ability.key] || 0);
    const average = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / values.length;
    const balance = Math.max(0, 100 - Math.sqrt(variance) * 2);
    return Math.round(balance);
  };

  // 추천 능력치 계산
  const getRecommendedAbility = () => {
    const sortedAbilities = abilities
      .map(ability => ({
        ...ability,
        value: student.abilities[ability.key] || 0
      }))
      .sort((a, b) => a.value - b.value);
    
    return sortedAbilities[0]; // 가장 낮은 능력치 반환
  };

  const balanceScore = calculateBalanceScore();
  const recommendedAbility = getRecommendedAbility();

  return (
    <div className="space-y-6">
      {/* 능력치 개요 - 모바일에서 3칸 한줄 */}
      <div className="grid grid-cols-3 gap-2 md:gap-6">
        <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
          <CardContent className="p-3 md:p-6 text-center mobile-compact">
            <div className="w-8 h-8 md:w-12 md:h-12 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full flex items-center justify-center mx-auto mb-2 md:mb-4">
              <BarChart3 className="w-4 h-4 md:w-6 md:h-6 text-white" />
            </div>
            <div className="text-lg md:text-2xl font-bold text-indigo-800 mb-1">
              {Math.round(abilities.reduce((sum, ability) => sum + (student.abilities[ability.key] || 0), 0) / 6)}
            </div>
            <div className="text-xs md:text-sm text-indigo-600">평균 능력치</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-3 md:p-6 text-center mobile-compact">
            <div className="w-8 h-8 md:w-12 md:h-12 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full flex items-center justify-center mx-auto mb-2 md:mb-4">
              <TrendingUp className="w-4 h-4 md:w-6 md:h-6 text-white" />
            </div>
            <div className="text-lg md:text-2xl font-bold text-green-800 mb-1">
              {balanceScore}%
            </div>
            <div className="text-xs md:text-sm text-green-600">균형 점수</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
          <CardContent className="p-3 md:p-6 text-center mobile-compact">
            <div className="w-8 h-8 md:w-12 md:h-12 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-2 md:mb-4">
              <Star className="w-4 h-4 md:w-6 md:h-6 text-white" />
            </div>
            <div className="text-xs md:text-sm text-orange-800 font-bold mb-1">
              {recommendedAbility.name}
            </div>
            <div className="text-xs text-orange-600">집중 추천</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-indigo-100">
          <TabsTrigger value="overview" className="data-[state=active]:bg-indigo-200">능력치 현황</TabsTrigger>
          <TabsTrigger value="growth" className="data-[state=active]:bg-indigo-200">성장 분석</TabsTrigger>
          <TabsTrigger value="comparison" className="data-[state=active]:bg-indigo-200">비교 분석</TabsTrigger>
        </TabsList>

        {/* 능력치 현황 탭 - 모바일에서 3칸 한줄 */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4">
            {abilities.map((ability) => {
              const value = student.abilities[ability.key] || 0;
              
              return (
                <Card key={ability.key} className="hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-3 md:p-6 mobile-compact">
                    <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 mb-2 md:mb-4">
                      <div className={`w-8 h-8 md:w-12 md:h-12 bg-gradient-to-r ${ability.bgColor} rounded-full flex items-center justify-center`}>
                        <ability.icon className="w-4 h-4 md:w-6 md:h-6 text-white" />
                      </div>
                      <div className="flex-1 text-center md:text-left">
                        <div className="font-semibold text-gray-800 text-xs md:text-sm">{ability.name}</div>
                        <div className="flex items-center justify-center md:justify-start gap-1 md:gap-2 mt-1">
                          <span className="text-lg md:text-2xl font-bold" style={{ color: ability.color }}>
                            {value}
                          </span>
                          <span className="text-xs md:text-sm text-gray-500">/50</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-1 md:space-y-2">
                      <Progress value={(value / 50) * 100} className="h-2 md:h-3" />
                      <div className="flex justify-between text-xs text-gray-600">
                        <span className="text-xs">{Math.round((value / 50) * 100)}%</span>
                        <span className="text-xs">+{calculateGrowthRate(ability.key)}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* 성장 분석 탭 */}
        <TabsContent value="growth" className="space-y-6">
          {abilities.map((ability) => {
            const value = student.abilities[ability.key] || 0;
            const growthData = generateGrowthData(ability.key);
            const growthRate = calculateGrowthRate(ability.key);
            
            return (
              <Card key={ability.key}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <ability.icon className="w-5 h-5" style={{ color: ability.color }} />
                    {ability.name} 성장 추이
                    <Badge className={growthRate > 0 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
                      {growthRate > 0 ? '+' : ''}{growthRate}%
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* 현재 상태 */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="text-center mb-3">
                        <div className="text-2xl font-bold" style={{ color: ability.color }}>
                          {value}
                        </div>
                        <div className="text-sm text-gray-600">현재 수치</div>
                      </div>
                      <Progress value={(value / 50) * 100} className="h-2 mb-2" />
                      <div className="text-xs text-center text-gray-500">
                        다음 단계까지 {Math.ceil(value / 10) * 10 - value}포인트
                      </div>
                    </div>

                    {/* 성장 그래프 시뮬레이션 */}
                    <div className="lg:col-span-2">
                      <div className="h-32 flex items-end justify-between gap-1">
                        {growthData.map((data, index) => (
                          <div key={index} className="flex-1 flex flex-col items-center">
                            <div 
                              className="w-full rounded-t"
                              style={{ 
                                height: `${(data.value / 50) * 100}%`,
                                backgroundColor: ability.color,
                                opacity: 0.7,
                                minHeight: '4px'
                              }}
                            ></div>
                            <div className="text-xs text-gray-500 mt-1 transform -rotate-45">
                              {data.week}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <div className="text-sm text-blue-800">
                          📈 <strong>성장 분석:</strong> 
                          {growthRate > 10 ? ' 빠른 성장을 보이고 있어요!' :
                           growthRate > 0 ? ' 꾸준한 성장을 보이고 있어요.' :
                           ' 더 많은 관련 활동이 필요해요.'}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* 비교 분석 탭 */}
        <TabsContent value="comparison" className="space-y-6">
          {/* 능력치 레이더 차트 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="w-5 h-5 text-indigo-600" />
                종합 능력치 분석
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <svg width="300" height="300" className="overflow-visible">
                    {/* 배경 격자 */}
                    {[10, 20, 30, 40, 50].map((level) => {
                      const radius = (level / 50) * 100;
                      const points = abilities.map((_, index) => {
                        const angle = index * (2 * Math.PI / 6) - Math.PI / 2;
                        return {
                          x: 150 + Math.cos(angle) * radius,
                          y: 150 + Math.sin(angle) * radius
                        };
                      });
                      const pathData = points.map((point, index) => 
                        `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
                      ).join(' ') + ' Z';
                      
                      return (
                        <path
                          key={level}
                          d={pathData}
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="1"
                          opacity="0.5"
                        />
                      );
                    })}
                    
                    {/* 축선 */}
                    {abilities.map((ability, index) => {
                      const angle = index * (2 * Math.PI / 6) - Math.PI / 2;
                      const outerX = 150 + Math.cos(angle) * 100;
                      const outerY = 150 + Math.sin(angle) * 100;
                      
                      return (
                        <line
                          key={index}
                          x1="150"
                          y1="150"
                          x2={outerX}
                          y2={outerY}
                          stroke="#d1d5db"
                          strokeWidth="1"
                        />
                      );
                    })}
                    
                    {/* 데이터 영역 */}
                    {(() => {
                      const radarPoints = abilities.map((ability, index) => {
                        const value = student.abilities[ability.key] || 0;
                        const radius = (value / 50) * 100;
                        const angle = index * (2 * Math.PI / 6) - Math.PI / 2;
                        
                        return {
                          x: 150 + Math.cos(angle) * radius,
                          y: 150 + Math.sin(angle) * radius,
                          value,
                          angle,
                          ability
                        };
                      });
                      
                      const pathData = radarPoints.map((point, index) => 
                        `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
                      ).join(' ') + ' Z';
                      
                      return (
                        <>
                          <path
                            d={pathData}
                            fill="rgba(99, 102, 241, 0.2)"
                            stroke="#6366f1"
                            strokeWidth="2"
                          />
                          
                          {/* 데이터 포인트 */}
                          {radarPoints.map((point, index) => (
                            <circle
                              key={index}
                              cx={point.x}
                              cy={point.y}
                              r="4"
                              fill="#6366f1"
                              stroke="white"
                              strokeWidth="2"
                            />
                          ))}
                          
                          {/* 능력치 라벨 */}
                          {radarPoints.map((point, index) => {
                            const labelX = 150 + Math.cos(point.angle) * 120;
                            const labelY = 150 + Math.sin(point.angle) * 120;
                            
                            return (
                              <g key={index}>
                                <text
                                  x={labelX}
                                  y={labelY}
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  className="text-xs font-semibold fill-gray-700"
                                >
                                  {point.ability.name}
                                </text>
                                <text
                                  x={labelX}
                                  y={labelY + 12}
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  className="text-xs font-bold fill-indigo-600"
                                >
                                  {point.value}
                                </text>
                              </g>
                            );
                          })}
                        </>
                      );
                    })()}
                  </svg>
                </div>
              </div>

              {/* 분석 결과 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg text-center">
                  <Award className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="font-semibold text-blue-800">가장 높은 능력치</div>
                  <div className="text-sm text-blue-600">
                    {abilities.reduce((max, ability) => 
                      (student.abilities[ability.key] || 0) > (student.abilities[max.key] || 0) ? ability : max
                    ).name}
                  </div>
                </div>
                
                <div className="p-4 bg-orange-50 rounded-lg text-center">
                  <TrendingUp className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <div className="font-semibold text-orange-800">성장 가능성</div>
                  <div className="text-sm text-orange-600">
                    {recommendedAbility.name}
                  </div>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <BarChart3 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="font-semibold text-green-800">균형 지수</div>
                  <div className="text-sm text-green-600">
                    {balanceScore}점
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}