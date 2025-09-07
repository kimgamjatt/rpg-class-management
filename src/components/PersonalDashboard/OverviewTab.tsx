import React, { memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Trophy, 
  Star, 
  TrendingUp, 
  Gift, 
  Award, 
  Clock, 
  Zap, 
  Coins, 
  Gem 
} from 'lucide-react';

interface PersonalStats {
  totalExp: number;
  totalMeso: number;
  totalDiamond: number;
  completedMissions: number;
  praiseCards: number;
  currentExp: number;
  currentMeso: number;
  currentDiamond: number;
  level: number;
}

interface MissionHistory {
  title: string;
  completedDate?: any;
  gradeLevel?: 'high' | 'medium' | 'low';
  expReward: number;
  mesoReward: number;
}

interface OverviewTabProps {
  stats: PersonalStats;
  missionHistory: MissionHistory[];
  inventoryLength: number;
  formatDate: (dateValue: any) => string;
}

export const OverviewTab = memo<OverviewTabProps>(({ 
  stats, 
  missionHistory, 
  inventoryLength, 
  formatDate 
}) => {
  return (
    <div className="space-y-4">
      {/* 실시간 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 shadow-sm border-2 border-yellow-200">
          <CardContent className="p-4 text-center">
            <Trophy className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-800">
              {stats.completedMissions}
            </div>
            <div className="text-sm text-gray-600">완료한 미션</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-pink-50 to-rose-50 shadow-sm border-2 border-pink-200">
          <CardContent className="p-4 text-center">
            <Star className="w-8 h-8 text-pink-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-800">
              {stats.praiseCards}
            </div>
            <div className="text-sm text-gray-600">칭찬카드</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 shadow-sm border-2 border-green-200">
          <CardContent className="p-4 text-center">
            <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-800">
              {stats.level}
            </div>
            <div className="text-sm text-gray-600">현재 레벨</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 shadow-sm border-2 border-blue-200">
          <CardContent className="p-4 text-center">
            <Gift className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-800">
              {inventoryLength}
            </div>
            <div className="text-sm text-gray-600">보유 아이템</div>
          </CardContent>
        </Card>
      </div>

      {/* 실시간 재화 현황 */}
      <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Award className="w-5 h-5" />
            💰 개인 지갑 (실시간 현황)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
              <div className="flex items-center gap-3 mb-2">
                <Zap className="w-6 h-6 text-blue-600" />
                <span className="font-semibold text-blue-800">경험치</span>
              </div>
              <div className="text-2xl font-bold text-blue-700 mb-1">
                {stats.currentExp.toLocaleString()}
              </div>
              <div className="text-sm text-blue-600">
                총 획득: {stats.totalExp.toLocaleString()} EXP
              </div>
            </div>

            <div className="p-4 bg-yellow-50 rounded-lg border-2 border-yellow-200">
              <div className="flex items-center gap-3 mb-2">
                <Coins className="w-6 h-6 text-yellow-600" />
                <span className="font-semibold text-yellow-800">메소</span>
              </div>
              <div className="text-2xl font-bold text-yellow-700 mb-1">
                {stats.currentMeso.toLocaleString()}
              </div>
              <div className="text-sm text-yellow-600">
                총 획득: {stats.totalMeso.toLocaleString()} 메소
              </div>
            </div>

            <div className="p-4 bg-cyan-50 rounded-lg border-2 border-cyan-200">
              <div className="flex items-center gap-3 mb-2">
                <Gem className="w-6 h-6 text-cyan-600" />
                <span className="font-semibold text-cyan-800">다이아</span>
              </div>
              <div className="text-2xl font-bold text-cyan-700 mb-1">
                {stats.currentDiamond.toLocaleString()}
              </div>
              <div className="text-sm text-cyan-600">
                총 획득: {stats.totalDiamond.toLocaleString()} 다이아
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 최근 활동 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Clock className="w-5 h-5" />
            📋 최근 완료한 미션
          </CardTitle>
        </CardHeader>
        <CardContent>
          {missionHistory.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              완료한 미션이 없습니다.
            </div>
          ) : (
            <ScrollArea className="h-40">
              <div className="space-y-2">
                {missionHistory
                  .slice(-5)
                  .reverse()
                  .map((mission, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <div>
                        <div className="font-medium text-purple-800">{mission.title}</div>
                        <div className="text-sm text-purple-600">
                          {mission.completedDate ? formatDate(mission.completedDate) : '날짜 없음'}
                          {mission.gradeLevel && (
                            <Badge className="ml-2 text-xs">
                              {mission.gradeLevel === 'high' ? '상' : 
                               mission.gradeLevel === 'medium' ? '중' : '하'}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="text-blue-600">+{mission.expReward} EXP</div>
                        <div className="text-yellow-600">+{mission.mesoReward} 메소</div>
                      </div>
                    </div>
                  ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
});

OverviewTab.displayName = 'OverviewTab';