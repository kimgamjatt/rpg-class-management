// 🔍 파일 크기 및 복잡도 분석 도구
export interface FileAnalysisResult {
  fileName: string;
  filePath: string;
  lineCount: number;
  size: number;
  complexity: number;
  issues: string[];
  suggestions: string[];
}

export class FileAnalyzer {
  private readonly MAX_LINES = 500;
  private readonly MAX_COMPLEXITY = 15;
  private readonly LARGE_FILE_THRESHOLD = 50000; // 50KB

  analyzeFileContent(content: string, fileName: string, filePath: string): FileAnalysisResult {
    const lines = content.split('\n');
    const lineCount = lines.length;
    const size = new Blob([content]).size;
    
    const issues: string[] = [];
    const suggestions: string[] = [];
    
    // 파일 크기 검사
    if (lineCount > this.MAX_LINES) {
      issues.push(`파일이 너무 큽니다 (${lineCount}줄). 권장: ${this.MAX_LINES}줄 이하`);
      suggestions.push('파일을 여러 개의 작은 모듈로 분할하세요');
    }
    
    if (size > this.LARGE_FILE_THRESHOLD) {
      issues.push(`파일 크기가 너무 큽니다 (${Math.round(size/1024)}KB). 권장: ${this.LARGE_FILE_THRESHOLD/1024}KB 이하`);
      suggestions.push('큰 함수나 객체를 별도 파일로 분리하세요');
    }
    
    // 복잡도 분석
    const complexity = this.calculateComplexity(content);
    if (complexity > this.MAX_COMPLEXITY) {
      issues.push(`복잡도가 너무 높습니다 (${complexity}). 권장: ${this.MAX_COMPLEXITY} 이하`);
      suggestions.push('함수를 더 작은 단위로 분할하세요');
    }
    
    // 특정 패턴 검사
    this.checkPatterns(content, issues, suggestions);
    
    return {
      fileName,
      filePath,
      lineCount,
      size,
      complexity,
      issues,
      suggestions
    };
  }
  
  private calculateComplexity(content: string): number {
    let complexity = 0;
    
    // 함수 개수
    const functions = content.match(/(function\s+\w+|const\s+\w+\s*=\s*\(|=>\s*{)/g) || [];
    complexity += functions.length * 2;
    
    // 조건문
    const conditionals = content.match(/(if\s*\(|switch\s*\(|case\s+|catch\s*\()/g) || [];
    complexity += conditionals.length;
    
    // 반복문
    const loops = content.match(/(for\s*\(|while\s*\(|forEach|map\s*\()/g) || [];
    complexity += loops.length * 2;
    
    // useEffect, useCallback 등
    const hooks = content.match(/use\w+\s*\(/g) || [];
    complexity += hooks.length;
    
    return complexity;
  }
  
  private checkPatterns(content: string, issues: string[], suggestions: string[]) {
    // 중복 코드 패턴
    const duplicateImports = content.match(/import.*from\s+['"](.+)['"]/g);
    if (duplicateImports) {
      const imports = duplicateImports.map(imp => imp.match(/from\s+['"](.+)['"]/)?.[1]);
      const duplicates = imports.filter((imp, idx) => imports.indexOf(imp) !== idx);
      if (duplicates.length > 0) {
        issues.push('중복된 import가 발견되었습니다');
        suggestions.push('중복 import를 제거하세요');
      }
    }
    
    // 긴 함수 검출
    const functionMatches = content.match(/(?:function\s+\w+|const\s+\w+\s*=[\s\S]*?(?=\n\s*(?:function|const|export|$)))/g) || [];
    functionMatches.forEach(func => {
      if (func.split('\n').length > 50) {
        issues.push('50줄을 초과하는 긴 함수가 있습니다');
        suggestions.push('긴 함수를 여러 개의 작은 함수로 분할하세요');
      }
    });
    
    // 깊은 중첩 검출
    const maxNesting = this.findMaxNesting(content);
    if (maxNesting > 4) {
      issues.push(`중첩 깊이가 너무 깊습니다 (${maxNesting}). 권장: 4 이하`);
      suggestions.push('조건문을 early return 패턴으로 리팩토링하세요');
    }
  }
  
  private findMaxNesting(content: string): number {
    let maxNesting = 0;
    let currentNesting = 0;
    
    for (let i = 0; i < content.length; i++) {
      if (content[i] === '{') {
        currentNesting++;
        maxNesting = Math.max(maxNesting, currentNesting);
      } else if (content[i] === '}') {
        currentNesting--;
      }
    }
    
    return maxNesting;
  }
  
  generateReport(results: FileAnalysisResult[]): string {
    let report = '📊 파일 분석 보고서\n';
    report += '='.repeat(50) + '\n\n';
    
    // 요약 정보
    const totalFiles = results.length;
    const problemFiles = results.filter(r => r.issues.length > 0).length;
    const totalLines = results.reduce((sum, r) => sum + r.lineCount, 0);
    const avgComplexity = Math.round(results.reduce((sum, r) => sum + r.complexity, 0) / totalFiles);
    
    report += `📈 전체 요약:\n`;
    report += `- 분석된 파일: ${totalFiles}개\n`;
    report += `- 문제가 있는 파일: ${problemFiles}개\n`;
    report += `- 총 라인 수: ${totalLines.toLocaleString()}줄\n`;
    report += `- 평균 복잡도: ${avgComplexity}\n\n`;
    
    // 가장 큰 파일들
    const largestFiles = results
      .sort((a, b) => b.lineCount - a.lineCount)
      .slice(0, 5);
      
    report += `📏 가장 큰 파일들:\n`;
    largestFiles.forEach((file, idx) => {
      report += `${idx + 1}. ${file.fileName} (${file.lineCount}줄, ${Math.round(file.size/1024)}KB)\n`;
    });
    report += '\n';
    
    // 문제가 있는 파일들
    const problemFilesList = results.filter(r => r.issues.length > 0);
    if (problemFilesList.length > 0) {
      report += `⚠️  문제가 있는 파일들:\n`;
      problemFilesList.forEach(file => {
        report += `\n📁 ${file.fileName}\n`;
        file.issues.forEach(issue => {
          report += `  ❌ ${issue}\n`;
        });
        file.suggestions.forEach(suggestion => {
          report += `  💡 ${suggestion}\n`;
        });
      });
    }
    
    return report;
  }
}

// 파일 분석 실행 함수
export function analyzeProject(): void {
  console.log('🔍 프로젝트 파일 분석을 시작합니다...');
  
  // 이 함수는 개발 환경에서만 실행됩니다
  if (typeof window !== 'undefined' && import.meta.env?.DEV) {
    console.log('📊 파일 분석 결과는 개발자 도구 콘솔에서 확인하세요.');
    console.log('실제 분석을 위해서는 빌드 도구나 별도 스크립트를 사용하세요.');
  }
}