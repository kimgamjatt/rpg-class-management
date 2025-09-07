// 💎 레벨업 다이아 지급 수정 도구
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { useClass } from './ClassContext';
import { fixMissingLevelUpDiamonds, syncAllStudentLevelsAndDiamonds, forceAwardLevelUpDiamonds } from '../utils/emergencyLevelUpFix';
import { getLevelUpStatistics, getStudentLevelUpHistory } from '../utils/levelUpTracker';
import { toast } from 'sonner@2.0.3';

interface LevelUpFixToolProps {
  isVisible: boolean;
  onClose: () => void;
}

export function LevelUpFixTool({ isVisible, onClose }: LevelUpFixToolProps) {
  const { students, updateStudent } = useClass();
  const [levelUpStats, setLevelUpStats] = useState<any>(null);
  const [analyzeResults, setAnalyzeResults] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string>('');

  // 레벨업 통계 로드
  useEffect(() => {
    if (isVisible) {
      const stats = getLevelUpStatistics();
      setLevelUpStats(stats);
      analyzeStudentLevels();
    }
  }, [isVisible, students]);

  // 학생들의 레벨-경험치 불일치 분석
  const analyzeStudentLevels = () => {
    setIsAnalyzing(true);
    const results = students.map(student => {
      const currentExp = student.experience || 0;
      const currentLevel = student.level || 1;
      const currentDiamond = student.personalData?.wallet?.diamond || student.diamond || 0;
      
      // 경험치 기반 예상 레벨
      const expectedLevel = Math.floor(currentExp / 100) + 1;
      const levelMismatch = expectedLevel - currentLevel;
      const missedDiamonds = levelMismatch > 0 ? levelMismatch * 100 : 0;
      
      return {
        id: student.id,
        name: student.name,
        currentLevel,
        expectedLevel,
        currentExp,
        currentDiamond,
        levelMismatch,
        missedDiamonds,
        needsFix: levelMismatch > 0
      };
    });

    setAnalyzeResults(results);
    setIsAnalyzing(false);
  };

  // 개별 학생 수정
  const fixIndividualStudent = (studentData: any) => {
    const student = students.find(s => s.id === studentData.id);
    if (!student) return;

    if (studentData.levelMismatch > 0) {
      forceAwardLevelUpDiamonds(student, studentData.expectedLevel, updateStudent);
    }
  };

  // 모든 학생 레벨업 다이아 수정
  const fixAllStudents = () => {
    const result = fixMissingLevelUpDiamonds(students, updateStudent);
    if (result.fixedCount > 0) {
      setTimeout(() => {
        analyzeStudentLevels();
        const stats = getLevelUpStatistics();
        setLevelUpStats(stats);
      }, 1000);
    }
  };

  // 전체 동기화
  const syncAllStudents = () => {
    syncAllStudentLevelsAndDiamonds(students, updateStudent);
    setTimeout(() => {
      analyzeStudentLevels();
      const stats = getLevelUpStatistics();
      setLevelUpStats(stats);
    }, 1000);
  };

  // 학생별 레벨업 기록 보기
  const viewStudentHistory = (studentId: string) => {
    const history = getStudentLevelUpHistory(studentId, 10);
    console.log(`📊 ${students.find(s => s.id === studentId)?.name} 레벨업 기록:`, history);
    
    if (history.length === 0) {
      toast.info('이 학생의 레벨업 기록이 없습니다.');
    } else {
      const message = history.map(h => 
        `레벨 ${h.newLevel} (다이아 +${h.diamondAwarded})`
      ).join(', ');
      toast.success(`레벨업 기록: ${message}`);
    }
  };

  if (!isVisible) return null;

  const studentsNeedingFix = analyzeResults.filter(r => r.needsFix);
  const totalMissedDiamonds = studentsNeedingFix.reduce((sum, r) => sum + r.missedDiamonds, 0);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl h-full max-h-[90vh] overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              💎 레벨업 다이아 지급 수정 도구
              <Badge variant="outline">DEV</Badge>
            </CardTitle>
            <div className="flex gap-2">
              <Button
                onClick={analyzeStudentLevels}
                disabled={isAnalyzing}
                size="sm"
                variant="outline"
              >
                🔍 재분석
              </Button>
              <Button onClick={onClose} variant="outline" size="sm">
                ✕
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-6">
            {/* 전체 통계 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {students.length}
                  </div>
                  <div className="text-sm text-gray-600">총 학생 수</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {studentsNeedingFix.length}
                  </div>
                  <div className="text-sm text-gray-600">수정 필요</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {totalMissedDiamonds}
                  </div>
                  <div className="text-sm text-gray-600">미지급 다이아</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {levelUpStats?.totalLevelUps || 0}
                  </div>
                  <div className="text-sm text-gray-600">총 레벨업 기록</div>
                </CardContent>
              </Card>
            </div>

            {/* 전체 수정 버튼들 */}
            <div className="flex gap-2 flex-wrap">
              <Button
                onClick={fixAllStudents}
                className="bg-red-600 hover:bg-red-700"
                disabled={studentsNeedingFix.length === 0}
              >
                🚨 누락된 다이아 일괄 지급 ({studentsNeedingFix.length}명)
              </Button>
              
              <Button
                onClick={syncAllStudents}
                className="bg-blue-600 hover:bg-blue-700"
              >
                🔄 전체 학생 동기화
              </Button>
              
              <Button
                onClick={() => {
                  console.log('🔍 레벨업 통계:', levelUpStats);
                  console.log('📊 분석 결과:', analyzeResults);
                }}
                variant="outline"
              >
                📊 콘솔 로그 출력
              </Button>
            </div>

            {/* 학생별 상세 정보 */}
            <Card>
              <CardHeader>
                <CardTitle>학생별 상태</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {isAnalyzing ? (
                      <div className="text-center py-8">분석 중...</div>
                    ) : analyzeResults.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        분석 결과가 없습니다. 재분석 버튼을 클릭하세요.
                      </div>
                    ) : (
                      analyzeResults.map((result) => (
                        <div
                          key={result.id}
                          className={`flex items-center justify-between p-3 rounded-lg border ${
                            result.needsFix 
                              ? 'bg-red-50 border-red-200' 
                              : 'bg-green-50 border-green-200'
                          }`}
                        >
                          <div className="flex-1">
                            <div className="font-medium">{result.name}</div>
                            <div className="text-sm text-gray-600">
                              레벨: {result.currentLevel} → {result.expectedLevel} 
                              ({result.currentExp} EXP) | 
                              다이아: {result.currentDiamond}
                              {result.needsFix && (
                                <span className="text-red-600 ml-2">
                                  +{result.missedDiamonds} 미지급
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex gap-2">
                            {result.needsFix && (
                              <Button
                                size="sm"
                                onClick={() => fixIndividualStudent(result)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                💎 수정
                              </Button>
                            )}
                            
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => viewStudentHistory(result.id)}
                            >
                              📊 기록
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* 레벨업 통계 */}
            {levelUpStats && (
              <Card>
                <CardHeader>
                  <CardTitle>레벨업 통계</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="font-medium">총 레벨업</div>
                      <div className="text-2xl font-bold text-blue-600">
                        {levelUpStats.totalLevelUps}
                      </div>
                    </div>
                    <div>
                      <div className="font-medium">지급된 다이아</div>
                      <div className="text-2xl font-bold text-yellow-600">
                        {levelUpStats.totalDiamondsAwarded}
                      </div>
                    </div>
                    <div>
                      <div className="font-medium">평균 다이아</div>
                      <div className="text-2xl font-bold text-green-600">
                        {levelUpStats.averageDiamondsPerLevelUp.toFixed(1)}
                      </div>
                    </div>
                    <div>
                      <div className="font-medium">활성 학생</div>
                      <div className="text-2xl font-bold text-purple-600">
                        {levelUpStats.uniqueStudents}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}