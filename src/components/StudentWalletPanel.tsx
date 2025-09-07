import { useState } from "react";
import { useClass } from "./ClassContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { 
  Wallet, 
  Coins, 
  Gem, 
  Star,
  TrendingUp,
  Calendar,
  Gift,
  History,
  Plus
} from "lucide-react";

interface StudentWalletPanelProps {
  student: any;
}

export function StudentWalletPanel({ student }: StudentWalletPanelProps) {
  const { students } = useClass();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('week');

  // 현재 학생의 미션들 가져오기
  const currentStudent = students.find(s => s.id === student?.id);
  const studentMissions = currentStudent?.missions || [];

  // 학생 정보 방어 코드
  if (!student) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-4xl mb-4">🤔</div>
          <p className="text-gray-500">학생 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // 학생의 현재 지갑 상태 - 실제 학생 데이터에서 가져오기
  const wallet = {
    meso: student?.meso || 0,
    diamond: student?.diamond || 0,
    experience: student?.experience || 0
  };
  
  // 거래 내역 - 학생의 실제 거래 내역 가져오기 (없으면 빈 배열)
  const transactions = student?.personalData?.transactionHistory || [];

  // 기간별 필터링
  const getFilteredTransactions = () => {
    const now = new Date();
    let cutoffDate: Date;

    switch (selectedPeriod) {
      case 'week':
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        return transactions;
    }

    return transactions.filter(t => new Date(t.date) >= cutoffDate);
  };

  const filteredTransactions = getFilteredTransactions();

  // 수익 통계 계산
  const calculateStats = () => {
    const earned = filteredTransactions
      .filter(t => t.type === 'earn')
      .reduce((acc, t) => ({
        meso: acc.meso + t.amount.meso,
        diamond: acc.diamond + t.amount.diamond
      }), { meso: 0, diamond: 0 });

    const spent = filteredTransactions
      .filter(t => t.type === 'spend')
      .reduce((acc, t) => ({
        meso: acc.meso + t.amount.meso,
        diamond: acc.diamond + t.amount.diamond
      }), { meso: 0, diamond: 0 });

    return { earned, spent };
  };

  const stats = calculateStats();



  // 가능한 미션들의 총 보상 (학생이 완료하지 않은 미션들)
  const availableMissions = studentMissions.filter(mission => 
    !mission.isCompleted
  );
  
  const totalAvailableReward = availableMissions.reduce((acc, mission) => ({
    meso: acc.meso + (mission?.mesoReward || 0),
    diamond: acc.diamond + (mission?.diamondReward || 0)
  }), { meso: 0, diamond: 0 });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* 지갑 개요 */}
      <Card className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">내 지갑 💰</h2>
              <p className="text-emerald-100">
                열심히 모은 소중한 재화들
              </p>
            </div>
            <div className="text-right">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/20 p-4 rounded-lg text-center">
                  <div className="flex justify-center mb-1">
                    <Coins className="w-8 h-8 text-amber-300" />
                  </div>
                  <div className="text-3xl font-bold">{wallet?.meso || 0}</div>
                  <div className="text-emerald-100">메소</div>
                </div>
                <div className="bg-white/20 p-4 rounded-lg text-center">
                  <div className="text-3xl mb-1">💎</div>
                  <div className="text-3xl font-bold">{wallet?.diamond || 0}</div>
                  <div className="text-emerald-100">다이아</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 수익 통계 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-purple-800">
                <TrendingUp className="w-5 h-5" />
                수익 현황
              </CardTitle>
              <div className="flex gap-1">
                {(['week', 'month', 'all'] as const).map((period) => (
                  <Button
                    key={period}
                    variant={selectedPeriod === period ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedPeriod(period)}
                    className="text-xs"
                  >
                    {period === 'week' ? '주간' : period === 'month' ? '월간' : '전체'}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 획득 */}
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Plus className="w-4 h-4 text-green-600" />
                <span className="font-semibold text-green-800">획득</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.earned.meso}</div>
                  <div className="text-sm text-green-700">메소</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.earned.diamond}</div>
                  <div className="text-sm text-green-700">다이아</div>
                </div>
              </div>
            </div>

            {/* 지출 */}
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Coins className="w-4 h-4 text-red-600" />
                <span className="font-semibold text-red-800">지출</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{stats.spent.meso}</div>
                  <div className="text-sm text-red-700">메소</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{stats.spent.diamond}</div>
                  <div className="text-sm text-red-700">다이아</div>
                </div>
              </div>
            </div>

            {/* 순수익 */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="w-4 h-4 text-blue-600" />
                <span className="font-semibold text-blue-800">순수익</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {stats.earned.meso - stats.spent.meso}
                  </div>
                  <div className="text-sm text-blue-700">메소</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {stats.earned.diamond - stats.spent.diamond}
                  </div>
                  <div className="text-sm text-blue-700">다이아</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 획득 가능한 보상 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-800">
              <Gift className="w-5 h-5" />
              획득 가능한 보상
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 미션 보상 */}
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="font-semibold text-yellow-800 mb-3">미션으로 얻을 수 있는 보상</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-xl font-bold text-yellow-600">{totalAvailableReward.meso}</div>
                  <div className="text-sm text-yellow-700">메소</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-yellow-600">{totalAvailableReward.diamond}</div>
                  <div className="text-sm text-yellow-700">다이아</div>
                </div>
              </div>
              <p className="text-xs text-yellow-600 text-center mt-2">
                {availableMissions.length}개의 미션 완료 시
              </p>
            </div>

            {/* 재화 모으기 팁 */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">💡 재화 모으기 팁</h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• 매일 미션을 완료하세요</li>
                <li>• 어려운 미션일수록 보상이 커요</li>
                <li>• 출석 보너스를 놓치지 마세요</li>
                <li>• 친구와 협력하면 더 많이 얻을 수 있어요</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 거래 내역 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <History className="w-5 h-5" />
            거래 내역
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length > 0 ? (
            <div className="space-y-3">
              {filteredTransactions.map((transaction) => (
                <div 
                  key={transaction.id}
                  className={`flex items-center gap-4 p-4 rounded-lg border ${
                    transaction.type === 'earn' 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="text-2xl">{transaction.emoji}</div>
                  
                  <div className="flex-1">
                    <div className="font-medium text-purple-900">{transaction.description}</div>
                    <div className="text-sm text-purple-600">{formatDate(transaction.date)}</div>
                  </div>
                  
                  <div className="text-right">
                    <div className={`font-bold ${
                      transaction.type === 'earn' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'earn' ? '+' : '-'}
                      {transaction.amount.meso > 0 && `${transaction.amount.meso} 메소`}
                      {transaction.amount.meso > 0 && transaction.amount.diamond > 0 && ', '}
                      {transaction.amount.diamond > 0 && `${transaction.amount.diamond} 다이아`}
                    </div>
                    <Badge className={`${
                      transaction.source === 'mission' ? 'bg-blue-200 text-blue-800' :
                      transaction.source === 'shop' ? 'bg-purple-200 text-purple-800' :
                      transaction.source === 'achievement' ? 'bg-yellow-200 text-yellow-800' :
                      'bg-green-200 text-green-800'
                    }`}>
                      {transaction.source === 'mission' ? '미션' :
                       transaction.source === 'shop' ? '상점' :
                       transaction.source === 'achievement' ? '업적' :
                       '보너스'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">
                {selectedPeriod === 'week' ? '이번 주' : 
                 selectedPeriod === 'month' ? '이번 달' : ''}
                거래 내역이 없습니다
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 재화 관리 팁 */}
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-800">
            <Gift className="w-5 h-5" />
            현명한 재화 관리 💰
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">📈</div>
              <div className="font-semibold text-indigo-800">계획적 소비</div>
              <div className="text-sm text-indigo-600">필요한 것부터 구매하기</div>
            </div>
            <div className="bg-white p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">🎯</div>
              <div className="font-semibold text-indigo-800">목표 설정</div>
              <div className="text-sm text-indigo-600">구매하고 싶은 아이템 정하기</div>
            </div>
            <div className="bg-white p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">💪</div>
              <div className="font-semibold text-indigo-800">꾸준한 활동</div>
              <div className="text-sm text-indigo-600">매일 조금씩 모으기</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}