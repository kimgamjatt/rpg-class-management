// 🏆 코드 품질 모니터링 시스템
export interface QualityMetrics {
  maintainabilityIndex: number;
  technicalDebt: 'low' | 'medium' | 'high';
  testCoverage: number;
  performance: 'excellent' | 'good' | 'poor';
  security: 'secure' | 'warning' | 'vulnerable';
}

export interface FileQualityReport {
  fileName: string;
  metrics: QualityMetrics;
  issues: QualityIssue[];
  recommendations: string[];
  refactorPriority: 1 | 2 | 3 | 4 | 5;
}

export interface QualityIssue {
  type: 'size' | 'complexity' | 'duplication' | 'coupling' | 'performance';
  severity: 'critical' | 'major' | 'minor' | 'info';
  message: string;
  line?: number;
  suggestion: string;
}

export class CodeQualityAnalyzer {
  private readonly CRITICAL_LINE_COUNT = 800;
  private readonly WARNING_LINE_COUNT = 500;
  private readonly MAX_COMPLEXITY = 20;
  private readonly MAX_COUPLING = 10;

  analyzeFile(content: string, fileName: string): FileQualityReport {
    const lines = content.split('\n');
    const lineCount = lines.length;
    
    const issues: QualityIssue[] = [];
    const recommendations: string[] = [];
    
    // 1. 파일 크기 분석
    this.analyzeFileSize(lineCount, issues, recommendations);
    
    // 2. 복잡도 분석
    const complexity = this.analyzeComplexity(content, issues, recommendations);
    
    // 3. 결합도 분석
    const coupling = this.analyzeCoupling(content, issues, recommendations);
    
    // 4. 중복 코드 분석
    this.analyzeDuplication(content, issues, recommendations);
    
    // 5. 성능 분석
    this.analyzePerformance(content, issues, recommendations);
    
    // 메트릭 계산
    const metrics = this.calculateMetrics(lineCount, complexity, coupling, issues);
    
    // 리팩토링 우선순위 계산
    const refactorPriority = this.calculateRefactorPriority(issues, lineCount, complexity);
    
    return {
      fileName,
      metrics,
      issues,
      recommendations,
      refactorPriority
    };
  }
  
  private analyzeFileSize(lineCount: number, issues: QualityIssue[], recommendations: string[]) {
    if (lineCount > this.CRITICAL_LINE_COUNT) {
      issues.push({
        type: 'size',
        severity: 'critical',
        message: `파일이 너무 큽니다 (${lineCount}줄). 긴급 분할 필요`,
        suggestion: '즉시 파일을 여러 모듈로 분할하세요'
      });
      recommendations.push('🚨 긴급: 파일을 3-4개의 작은 파일로 분할');
      recommendations.push('📦 관련 기능별로 모듈화');
    } else if (lineCount > this.WARNING_LINE_COUNT) {
      issues.push({
        type: 'size',
        severity: 'major',
        message: `파일이 큽니다 (${lineCount}줄). 분할 검토 필요`,
        suggestion: '파일을 논리적 단위로 분할하는 것을 고려하세요'
      });
      recommendations.push('📝 파일 분할 계획 수립');
    }
  }
  
  private analyzeComplexity(content: string, issues: QualityIssue[], recommendations: string[]): number {
    let complexity = 0;
    
    // 순환 복잡도 계산
    const decisions = [
      /if\s*\(/g,
      /else\s*if\s*\(/g,
      /while\s*\(/g,
      /for\s*\(/g,
      /case\s+/g,
      /catch\s*\(/g,
      /&&/g,
      /\|\|/g
    ];
    
    decisions.forEach(pattern => {
      const matches = content.match(pattern) || [];
      complexity += matches.length;
    });
    
    if (complexity > this.MAX_COMPLEXITY) {
      issues.push({
        type: 'complexity',
        severity: complexity > 30 ? 'critical' : 'major',
        message: `복잡도가 너무 높습니다 (${complexity}). 권장: ${this.MAX_COMPLEXITY} 이하`,
        suggestion: '조건문을 단순화하고 함수를 분할하세요'
      });
      recommendations.push('🔧 복잡한 로직을 작은 함수로 분할');
      recommendations.push('📐 Early return 패턴 적용');
    }
    
    return complexity;
  }
  
  private analyzeCoupling(content: string, issues: QualityIssue[], recommendations: string[]): number {
    const imports = content.match(/import.*from\s+['"](.+)['"]/g) || [];
    const coupling = imports.length;
    
    if (coupling > this.MAX_COUPLING) {
      issues.push({
        type: 'coupling',
        severity: 'major',
        message: `결합도가 높습니다 (${coupling}개 의존성). 권장: ${this.MAX_COUPLING}개 이하`,
        suggestion: '의존성을 줄이고 인터페이스를 단순화하세요'
      });
      recommendations.push('🔗 의존성 주입 패턴 적용');
      recommendations.push('🏗️ 인터페이스 추상화');
    }
    
    // 순환 참조 감지
    const relativeImports = imports.filter(imp => imp.includes('./') || imp.includes('../'));
    if (relativeImports.length > 5) {
      issues.push({
        type: 'coupling',
        severity: 'minor',
        message: '상대 경로 import가 많습니다',
        suggestion: '절대 경로 import를 사용하세요'
      });
    }
    
    return coupling;
  }
  
  private analyzeDuplication(content: string, issues: QualityIssue[], recommendations: string[]) {
    const lines = content.split('\n');
    const lineMap = new Map<string, number[]>();
    
    // 의미있는 코드 라인만 검사
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('//') && !trimmed.startsWith('/*') && trimmed.length > 10) {
        if (!lineMap.has(trimmed)) {
          lineMap.set(trimmed, []);
        }
        lineMap.get(trimmed)!.push(index + 1);
      }
    });
    
    let duplicateCount = 0;
    lineMap.forEach((lineNumbers, line) => {
      if (lineNumbers.length > 1) {
        duplicateCount++;
      }
    });
    
    if (duplicateCount > 5) {
      issues.push({
        type: 'duplication',
        severity: duplicateCount > 15 ? 'major' : 'minor',
        message: `중복 코드가 발견되었습니다 (${duplicateCount}개 라인)`,
        suggestion: '중복 코드를 함수나 상수로 추출하세요'
      });
      recommendations.push('♻️ 중복 코드 리팩토링');
      recommendations.push('🧩 공통 유틸리티 함수 생성');
    }
  }
  
  private analyzePerformance(content: string, issues: QualityIssue[], recommendations: string[]) {
    // 성능 안티패턴 검사
    const performanceIssues = [
      {
        pattern: /useState\([^)]*\[\]/g,
        message: '큰 배열을 useState에 직접 저장',
        suggestion: 'useMemo나 useCallback 사용 고려'
      },
      {
        pattern: /useEffect\(\(\)\s*=>\s*{[\s\S]*?},\s*\[\]\)/g,
        message: 'useEffect에서 무거운 연산',
        suggestion: '초기화 로직을 별도 함수로 분리'
      },
      {
        pattern: /\.map\([^)]*\.map\(/g,
        message: '중첩된 map 연산',
        suggestion: '단일 map으로 최적화하거나 useMemo 사용'
      }
    ];
    
    performanceIssues.forEach(({ pattern, message, suggestion }) => {
      if (pattern.test(content)) {
        issues.push({
          type: 'performance',
          severity: 'minor',
          message,
          suggestion
        });
      }
    });
    
    // React 관련 성능 검사
    if (content.includes('useEffect') && !content.includes('useCallback')) {
      recommendations.push('⚡ useCallback/useMemo 사용 검토');
    }
    
    if (content.includes('useState') && content.match(/useState/g)!.length > 5) {
      recommendations.push('🏪 useState를 useReducer로 통합 고려');
    }
  }
  
  private calculateMetrics(
    lineCount: number, 
    complexity: number, 
    coupling: number, 
    issues: QualityIssue[]
  ): QualityMetrics {
    // 유지보수 지수 계산 (0-100)
    let maintainabilityIndex = 100;
    maintainabilityIndex -= Math.min(lineCount / 10, 50); // 파일 크기 패널티
    maintainabilityIndex -= Math.min(complexity * 2, 30); // 복잡도 패널티
    maintainabilityIndex -= Math.min(coupling * 3, 20); // 결합도 패널티
    
    // 기술 부채 계산
    const criticalIssues = issues.filter(i => i.severity === 'critical').length;
    const majorIssues = issues.filter(i => i.severity === 'major').length;
    
    let technicalDebt: 'low' | 'medium' | 'high';
    if (criticalIssues > 0 || majorIssues > 3) {
      technicalDebt = 'high';
    } else if (majorIssues > 0 || issues.length > 5) {
      technicalDebt = 'medium';
    } else {
      technicalDebt = 'low';
    }
    
    // 성능 등급
    const performanceIssues = issues.filter(i => i.type === 'performance').length;
    let performance: 'excellent' | 'good' | 'poor';
    if (performanceIssues === 0 && complexity < 10) {
      performance = 'excellent';
    } else if (performanceIssues < 3 && complexity < 20) {
      performance = 'good';
    } else {
      performance = 'poor';
    }
    
    return {
      maintainabilityIndex: Math.max(maintainabilityIndex, 0),
      technicalDebt,
      testCoverage: 0, // 실제 테스트 커버리지는 별도 도구 필요
      performance,
      security: 'secure' // 보안 분석은 별도 도구 필요
    };
  }
  
  private calculateRefactorPriority(
    issues: QualityIssue[], 
    lineCount: number, 
    complexity: number
  ): 1 | 2 | 3 | 4 | 5 {
    const criticalIssues = issues.filter(i => i.severity === 'critical').length;
    const majorIssues = issues.filter(i => i.severity === 'major').length;
    
    if (criticalIssues > 0 || lineCount > 1000) return 1; // 긴급
    if (majorIssues > 2 || complexity > 25) return 2; // 높음
    if (majorIssues > 0 || lineCount > 500) return 3; // 보통
    if (issues.length > 3) return 4; // 낮음
    return 5; // 최소
  }
  
  generateQualityReport(reports: FileQualityReport[]): string {
    let report = '🏆 코드 품질 보고서\n';
    report += '='.repeat(50) + '\n\n';
    
    // 전체 요약
    const avgMaintainability = Math.round(
      reports.reduce((sum, r) => sum + r.metrics.maintainabilityIndex, 0) / reports.length
    );
    
    const highDebtFiles = reports.filter(r => r.metrics.technicalDebt === 'high').length;
    const urgentRefactors = reports.filter(r => r.refactorPriority <= 2).length;
    
    report += `📊 전체 요약:\n`;
    report += `- 평균 유지보수 지수: ${avgMaintainability}/100\n`;
    report += `- 높은 기술부채 파일: ${highDebtFiles}개\n`;
    report += `- 긴급 리팩토링 필요: ${urgentRefactors}개\n\n`;
    
    // 우선순위별 파일 목록
    const priorityFiles = reports
      .filter(r => r.refactorPriority <= 3)
      .sort((a, b) => a.refactorPriority - b.refactorPriority);
    
    if (priorityFiles.length > 0) {
      report += `🚨 리팩토링 우선순위:\n`;
      priorityFiles.forEach((file, idx) => {
        const priority = ['🔥 긴급', '⚠️ 높음', '📝 보통'][file.refactorPriority - 1];
        report += `${idx + 1}. ${priority} - ${file.fileName}\n`;
        report += `   유지보수성: ${file.metrics.maintainabilityIndex}/100\n`;
        report += `   기술부채: ${file.metrics.technicalDebt}\n`;
        
        if (file.recommendations.length > 0) {
          report += `   💡 ${file.recommendations[0]}\n`;
        }
        report += '\n';
      });
    }
    
    // 품질 등급 분포
    const excellent = reports.filter(r => r.metrics.maintainabilityIndex >= 80).length;
    const good = reports.filter(r => r.metrics.maintainabilityIndex >= 60 && r.metrics.maintainabilityIndex < 80).length;
    const poor = reports.filter(r => r.metrics.maintainabilityIndex < 60).length;
    
    report += `📈 품질 등급 분포:\n`;
    report += `- 우수 (80+): ${excellent}개 파일\n`;
    report += `- 양호 (60-79): ${good}개 파일\n`;
    report += `- 개선필요 (<60): ${poor}개 파일\n\n`;
    
    // 개선 제안
    report += `🔧 개선 제안:\n`;
    if (highDebtFiles > 0) {
      report += `- 기술부채가 높은 ${highDebtFiles}개 파일을 우선 리팩토링\n`;
    }
    if (urgentRefactors > 0) {
      report += `- ${urgentRefactors}개 파일의 긴급 분할 작업 진행\n`;
    }
    report += `- 새 코드 작성 시 ESLint 규칙 준수\n`;
    report += `- 주간 코드 품질 리뷰 도입\n`;
    
    return report;
  }
}

// 프로젝트 품질 개선 가이드
export const qualityImprovementGuide = {
  immediateActions: [
    '🚨 800줄 이상 파일 즉시 분할',
    '🔧 복잡도 20 이상 함수 리팩토링',
    '♻️ 중복 코드 제거',
    '📐 ESLint 규칙 적용'
  ],
  
  weeklyTasks: [
    '📊 코드 품질 메트릭 검토',
    '🧹 사용하지 않는 코드 정리',
    '📝 타입 정의 개선',
    '⚡ 성능 최적화 검토'
  ],
  
  monthlyGoals: [
    '🏆 전체 유지보수 지수 80+ 달성',
    '📈 기술부채 "low" 등급 달성',
    '🧪 테스트 커버리지 향상',
    '📚 코딩 컨벤션 문서화'
  ]
};