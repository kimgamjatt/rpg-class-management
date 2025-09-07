// 🛠️ 개발 도구 컴포넌트
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { useClass } from './ClassContext';
import { fixMissingLevelUpDiamonds, syncAllStudentLevelsAndDiamonds, forceAwardLevelUpDiamonds } from '../utils/emergencyLevelUpFix';
import { getLevelUpStatistics } from '../utils/levelUpTracker';
import { toast } from 'sonner@2.0.3';

// Import types only, classes will be mocked
type FileAnalysisResult = {
  fileName: string;
  filePath: string;
  lineCount: number;
  size: number;
  complexity: number;
  issues: string[];
  suggestions: string[];
};

type RefactorSuggestion = {
  type: 'extract_function' | 'split_file' | 'remove_duplicate' | 'simplify_logic';
  priority: 'high' | 'medium' | 'low';
  description: string;
  location: {
    file: string;
    startLine: number;
    endLine: number;
  };
  suggestedAction: string;
  estimatedEffort: 'easy' | 'medium' | 'hard';
};

type FileQualityReport = {
  fileName: string;
  metrics: {
    maintainabilityIndex: number;
    technicalDebt: 'low' | 'medium' | 'high';
    testCoverage: number;
    performance: 'excellent' | 'good' | 'poor';
    security: 'secure' | 'warning' | 'vulnerable';
  };
  issues: Array<{
    type: 'size' | 'complexity' | 'duplication' | 'coupling' | 'performance';
    severity: 'critical' | 'major' | 'minor' | 'info';
    message: string;
    suggestion: string;
  }>;
  recommendations: string[];
  refactorPriority: 1 | 2 | 3;
};

interface DevToolsProps {
  isVisible: boolean;
  onToggle: () => void;
}

export function DevTools({ isVisible, onToggle }: DevToolsProps) {
  const [analysisResults, setAnalysisResults] = useState<FileAnalysisResult[]>([]);
  const [qualityReports, setQualityReports] = useState<FileQualityReport[]>([]);
  const [refactorSuggestions, setRefactorSuggestions] = useState<RefactorSuggestion[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [levelUpStats, setLevelUpStats] = useState<any>(null);
  
  const { students, updateStudent } = useClass();

  // 개발 환경에서만 표시
  if (!import.meta.env?.DEV) {
    return null;
  }

  const analyzeProject = async () => {
    setIsAnalyzing(true);
    
    try {
      // 실제 프로젝트에서는 파일 시스템 API를 사용해야 하지만
      // 여기서는 알려진 문제 파일들을 시뮬레이션
      const knownIssues = [
        {
          fileName: 'ClassContextFixed_NEW.tsx',
          lineCount: 1200,
          issues: [
            '파일이 너무 큽니다 (1200줄)',
            '복잡도가 높습니다',
            '여러 책임이 섞여있습니다'
          ],
          suggestions: [
            '학생 관리 로직을 StudentManagementContext.tsx로 분리',
            '미션 관리 로직을 MissionManagementContext.tsx로 분리',
            '아이템 관리 로직을 ItemManagementContext.tsx로 분리'
          ]
        },
        {
          fileName: 'VirtualizedStudentGrid.tsx',
          lineCount: 650,
          issues: [
            '파일이 큽니다 (650줄)',
            '학생 카드 렌더링 로직이 복잡합니다'
          ],
          suggestions: [
            'StudentCard 컴포넌트를 별도 파일로 분리',
            'StudentAvatar 컴포넌트를 별도 파일로 분리'
          ]
        },
        {
          fileName: 'TeacherAvatarStudio.tsx',
          lineCount: 580,
          issues: [
            '파일이 큽니다 (580줄)',
            '아이템 업로드 로직이 복잡합니다'
          ],
          suggestions: [
            '아이템 업로드 로직을 hooks로 분리',
            'UI 컴포넌트들을 별도 파일로 분리'
          ]
        }
      ];

      const mockResults: FileAnalysisResult[] = knownIssues.map(item => ({
        fileName: item.fileName,
        filePath: `/components/${item.fileName}`,
        lineCount: item.lineCount,
        size: item.lineCount * 50, // 대략적인 크기
        complexity: Math.floor(item.lineCount / 30),
        issues: item.issues,
        suggestions: item.suggestions
      }));

      setAnalysisResults(mockResults);

      // 리팩토링 제안 생성
      const suggestions: RefactorSuggestion[] = [
        {
          type: 'split_file',
          priority: 'high',
          description: 'ClassContextFixed_NEW.tsx가 너무 큽니다 (1200줄)',
          location: {
            file: 'ClassContextFixed_NEW.tsx',
            startLine: 1,
            endLine: 1200
          },
          suggestedAction: '3개의 별도 Context로 분할하세요',
          estimatedEffort: 'hard'
        },
        {
          type: 'extract_function',
          priority: 'medium',
          description: 'VirtualizedStudentGrid.tsx의 학생 카드 렌더링 로직',
          location: {
            file: 'VirtualizedStudentGrid.tsx',
            startLine: 150,
            endLine: 300
          },
          suggestedAction: 'StudentCard 컴포넌트로 추출하세요',
          estimatedEffort: 'medium'
        },
        {
          type: 'simplify_logic',
          priority: 'medium',
          description: '복잡한 아이템 업로드 로직',
          location: {
            file: 'TeacherAvatarStudio.tsx',
            startLine: 200,
            endLine: 350
          },
          suggestedAction: 'custom hook으로 분리하세요',
          estimatedEffort: 'medium'
        }
      ];

      setRefactorSuggestions(suggestions);

      // 품질 보고서 생성
      const qualityReports: FileQualityReport[] = mockResults.map(result => ({
        fileName: result.fileName,
        metrics: {
          maintainabilityIndex: Math.max(100 - result.lineCount / 10, 20),
          technicalDebt: result.lineCount > 800 ? 'high' : result.lineCount > 500 ? 'medium' : 'low',
          testCoverage: 0,
          performance: result.complexity > 30 ? 'poor' : result.complexity > 15 ? 'good' : 'excellent',
          security: 'secure'
        },
        issues: result.issues.map(issue => ({
          type: 'size' as const,
          severity: 'major' as const,
          message: issue,
          suggestion: result.suggestions[0] || '파일을 분할하세요'
        })),
        recommendations: result.suggestions,
        refactorPriority: result.lineCount > 800 ? 1 : result.lineCount > 500 ? 2 : 3 as 1 | 2 | 3
      }));

      setQualityReports(qualityReports);

    } catch (error) {
      console.error('분석 중 오류 발생:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!isVisible) {
    return (
      <Button
        onClick={onToggle}
        className="fixed bottom-4 right-4 z-50"
        variant="outline"
        size="sm"
      >
        🛠️ 개발도구
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <Card className="w-full max-w-6xl h-full max-h-[90vh] overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              🛠️ 개발 도구
              <Badge variant="outline">DEV</Badge>
            </CardTitle>
            <div className="flex gap-2">
              <Button
                onClick={analyzeProject}
                disabled={isAnalyzing}
                size="sm"
              >
                {isAnalyzing ? '분석 중...' : '🔍 프로젝트 분석'}
              </Button>
              <Button onClick={onToggle} variant="outline" size="sm">
                ✕
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0 h-full">
          <Tabs defaultValue="analysis" className="h-full flex flex-col">
            <TabsList className="mx-6 mb-4">
              <TabsTrigger value="analysis">📊 파일 분석</TabsTrigger>
              <TabsTrigger value="refactor">🔧 리팩토링</TabsTrigger>
              <TabsTrigger value="quality">🏆 품질 보고서</TabsTrigger>
              <TabsTrigger value="tools">🛠️ 도구</TabsTrigger>
            </TabsList>
            
            <div className="flex-1 px-6 pb-6">
              <TabsContent value="analysis" className="h-full">
                <ScrollArea className="h-full">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold text-red-600">
                            {analysisResults.filter(r => r.lineCount > 800).length}
                          </div>
                          <div className="text-sm text-gray-600">긴급 분할 필요</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold text-orange-600">
                            {analysisResults.filter(r => r.lineCount > 500).length}
                          </div>
                          <div className="text-sm text-gray-600">분할 검토 필요</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold text-green-600">
                            {analysisResults.reduce((sum, r) => sum + r.lineCount, 0).toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600">총 라인 수</div>
                        </CardContent>
                      </Card>
                    </div>
                    
                    {analysisResults.map((result, index) => (
                      <Card key={index}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{result.fileName}</CardTitle>
                            <div className="flex gap-2">
                              <Badge variant={result.lineCount > 800 ? 'destructive' : result.lineCount > 500 ? 'default' : 'secondary'}>
                                {result.lineCount}줄
                              </Badge>
                              <Badge variant="outline">
                                복잡도 {result.complexity}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {result.issues.length > 0 && (
                              <div>
                                <h4 className="font-medium text-red-600 mb-2">❌ 문제점:</h4>
                                <ul className="list-disc list-inside space-y-1 text-sm">
                                  {result.issues.map((issue, idx) => (
                                    <li key={idx} className="text-red-700">{issue}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {result.suggestions.length > 0 && (
                              <div>
                                <h4 className="font-medium text-blue-600 mb-2">💡 개선 제안:</h4>
                                <ul className="list-disc list-inside space-y-1 text-sm">
                                  {result.suggestions.map((suggestion, idx) => (
                                    <li key={idx} className="text-blue-700">{suggestion}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="refactor" className="h-full">
                <ScrollArea className="h-full">
                  <div className="space-y-4">
                    <div className="text-lg font-semibold mb-4">🔧 리팩토링 계획</div>
                    
                    {['high', 'medium', 'low'].map(priority => {
                      const prioritySuggestions = refactorSuggestions.filter(s => s.priority === priority);
                      if (prioritySuggestions.length === 0) return null;
                      
                      const priorityConfig = {
                        high: { title: '🚨 우선순위 높음', color: 'destructive' },
                        medium: { title: '⚠️ 우선순위 중간', color: 'default' },
                        low: { title: '📝 우선순위 낮음', color: 'secondary' }
                      }[priority];
                      
                      return (
                        <div key={priority}>
                          <h3 className="font-medium mb-3">{priorityConfig.title}</h3>
                          <div className="space-y-3">
                            {prioritySuggestions.map((suggestion, index) => (
                              <Card key={index}>
                                <CardContent className="p-4">
                                  <div className="flex items-start justify-between mb-2">
                                    <div className="font-medium">{suggestion.description}</div>
                                    <Badge variant={priorityConfig.color as any}>
                                      {suggestion.estimatedEffort}
                                    </Badge>
                                  </div>
                                  <div className="text-sm text-gray-600 mb-2">
                                    📁 {suggestion.location.file}:{suggestion.location.startLine}-{suggestion.location.endLine}
                                  </div>
                                  <div className="text-sm text-blue-700">
                                    💡 {suggestion.suggestedAction}
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="quality" className="h-full">
                <ScrollArea className="h-full">
                  <div className="space-y-4">
                    <div className="text-lg font-semibold mb-4">🏆 코드 품질 보고서</div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold">
                            {Math.round(qualityReports.reduce((sum, r) => sum + r.metrics.maintainabilityIndex, 0) / qualityReports.length || 0)}
                          </div>
                          <div className="text-sm text-gray-600">평균 유지보수성</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold text-red-600">
                            {qualityReports.filter(r => r.metrics.technicalDebt === 'high').length}
                          </div>
                          <div className="text-sm text-gray-600">높은 기술부채</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold text-orange-600">
                            {qualityReports.filter(r => r.refactorPriority <= 2).length}
                          </div>
                          <div className="text-sm text-gray-600">긴급 리팩토링</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold text-green-600">
                            {qualityReports.filter(r => r.metrics.performance === 'excellent').length}
                          </div>
                          <div className="text-sm text-gray-600">우수 성능</div>
                        </CardContent>
                      </Card>
                    </div>
                    
                    {qualityReports.map((report, index) => (
                      <Card key={index}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{report.fileName}</CardTitle>
                            <div className="flex gap-2">
                              <Badge variant={report.refactorPriority <= 2 ? 'destructive' : 'secondary'}>
                                우선순위 {report.refactorPriority}
                              </Badge>
                              <Badge variant={report.metrics.technicalDebt === 'high' ? 'destructive' : 'secondary'}>
                                {report.metrics.technicalDebt} 부채
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div>
                              <div className="text-sm text-gray-600">유지보수성</div>
                              <div className="font-bold">{report.metrics.maintainabilityIndex}/100</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">기술부채</div>
                              <div className="font-bold capitalize">{report.metrics.technicalDebt}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">성능</div>
                              <div className="font-bold capitalize">{report.metrics.performance}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">보안</div>
                              <div className="font-bold capitalize">{report.metrics.security}</div>
                            </div>
                          </div>
                          
                          {report.recommendations.length > 0 && (
                            <div>
                              <h4 className="font-medium text-blue-600 mb-2">💡 개선 권장사항:</h4>
                              <ul className="list-disc list-inside space-y-1 text-sm">
                                {report.recommendations.slice(0, 3).map((rec, idx) => (
                                  <li key={idx} className="text-blue-700">{rec}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="tools" className="h-full">
                <ScrollArea className="h-full">
                  <div className="space-y-4">
                    <div className="text-lg font-semibold mb-4">🛠️ 개발 도구</div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">📊 분석 도구</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <Button className="w-full" variant="outline" size="sm">
                            파일 크기 분석
                          </Button>
                          <Button className="w-full" variant="outline" size="sm">
                            복잡도 측정
                          </Button>
                          <Button className="w-full" variant="outline" size="sm">
                            중복 코드 탐지
                          </Button>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">🔧 데이터 관리</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <Button 
                            className="w-full" 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              if (confirm('모든 학생의 거래 내역을 초기화하시겠습니까?')) {
                                // 학생 데이터에서 거래 내역 초기화
                                const studentsData = JSON.parse(localStorage.getItem('rpg_class_students') || '[]');
                                const updatedStudents = studentsData.map((student: any) => ({
                                  ...student,
                                  personalData: {
                                    ...student.personalData,
                                    transactionHistory: []
                                  }
                                }));
                                localStorage.setItem('rpg_class_students', JSON.stringify(updatedStudents));
                                alert('모든 학생의 거래 내역이 초기화되었습니다. 페이지를 새로고침해주세요.');
                              }
                            }}
                          >
                            💳 거래 내역 초기화
                          </Button>
                          <Button 
                            className="w-full" 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              if (confirm('모든 학생의 지갑을 0으로 초기화하시겠습니까?')) {
                                const studentsData = JSON.parse(localStorage.getItem('rpg_class_students') || '[]');
                                const updatedStudents = studentsData.map((student: any) => ({
                                  ...student,
                                  meso: 0,
                                  diamond: 0,
                                  personalData: {
                                    ...student.personalData,
                                    wallet: {
                                      meso: 0,
                                      diamond: 0,
                                      experience: student.experience || 0
                                    },
                                    transactionHistory: []
                                  }
                                }));
                                localStorage.setItem('rpg_class_students', JSON.stringify(updatedStudents));
                                alert('모든 학생의 지갑이 초기화되었습니다. 페이지를 새로고침해주세요.');
                              }
                            }}
                          >
                            💰 지갑 완전 초기화
                          </Button>
                          <Button 
                            className="w-full" 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              const studentsData = JSON.parse(localStorage.getItem('rpg_class_students') || '[]');
                              console.log('현재 학생 데이터:', studentsData);
                              
                              const newStudentCount = studentsData.filter((student: any) => !student.personalData?.transactionHistory).length;
                              alert(`현재 ${studentsData.length}명의 학생 중 ${newStudentCount}명이 깨끗한 상태입니다.`);
                            }}
                          >
                            📊 학생 상태 체크
                          </Button>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">📈 성능 도구</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <Button className="w-full" variant="outline" size="sm">
                            번들 크기 분석
                          </Button>
                          <Button className="w-full" variant="outline" size="sm">
                            렌더링 최적화
                          </Button>
                          <Button className="w-full" variant="outline" size="sm">
                            메모리 사용량
                          </Button>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">📚 가이드</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm space-y-2">
                            <div><strong>파일 크기 제한:</strong> 500줄 이하</div>
                            <div><strong>함수 크기:</strong> 50줄 이하</div>
                            <div><strong>복잡도:</strong> 15 이하</div>
                            <div><strong>중첩 깊이:</strong> 4 이하</div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle>🎯 즉시 실행 가능한 개선사항</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="p-3 bg-red-50 rounded-lg">
                            <div className="font-medium text-red-800">🚨 긴급 (오늘 처리)</div>
                            <ul className="list-disc list-inside text-sm text-red-700 mt-1">
                              <li>ClassContextFixed_NEW.tsx 분할 (1200줄 → 3개 파일)</li>
                              <li>ESLint 규칙 적용</li>
                            </ul>
                          </div>
                          
                          <div className="p-3 bg-orange-50 rounded-lg">
                            <div className="font-medium text-orange-800">⚠️ 이번 주 처리</div>
                            <ul className="list-disc list-inside text-sm text-orange-700 mt-1">
                              <li>VirtualizedStudentGrid.tsx 컴포넌트 분리</li>
                              <li>중복 코드 제거</li>
                              <li>타입 정의 개선</li>
                            </ul>
                          </div>
                          
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <div className="font-medium text-blue-800">📝 다음 주 계획</div>
                            <ul className="list-disc list-inside text-sm text-blue-700 mt-1">
                              <li>성능 최적화</li>
                              <li>테스트 코드 작성</li>
                              <li>문서화 개선</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}