// 🔧 자동 리팩토링 도우미
export interface RefactorSuggestion {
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
}

export class RefactorHelper {
  generateSuggestions(content: string, fileName: string): RefactorSuggestion[] {
    const suggestions: RefactorSuggestion[] = [];
    const lines = content.split('\n');
    
    // 1. 긴 함수 분할 제안
    this.findLongFunctions(content, fileName, suggestions);
    
    // 2. 중복 코드 제거 제안
    this.findDuplicateCode(content, fileName, suggestions);
    
    // 3. 복잡한 조건문 단순화 제안
    this.findComplexConditionals(content, fileName, suggestions);
    
    // 4. 파일 분할 제안
    this.suggestFileSplit(content, fileName, suggestions);
    
    return suggestions.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }
  
  private findLongFunctions(content: string, fileName: string, suggestions: RefactorSuggestion[]) {
    const lines = content.split('\n');
    let inFunction = false;
    let functionStart = 0;
    let braceCount = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // 함수 시작 감지
      if (line.match(/(function\s+\w+|const\s+\w+\s*=.*=>|const\s+\w+\s*=.*function)/)) {
        inFunction = true;
        functionStart = i;
        braceCount = 0;
      }
      
      if (inFunction) {
        braceCount += (line.match(/{/g) || []).length;
        braceCount -= (line.match(/}/g) || []).length;
        
        if (braceCount === 0 && i > functionStart) {
          const functionLength = i - functionStart + 1;
          
          if (functionLength > 30) {
            suggestions.push({
              type: 'extract_function',
              priority: functionLength > 50 ? 'high' : 'medium',
              description: `긴 함수 발견 (${functionLength}줄)`,
              location: {
                file: fileName,
                startLine: functionStart + 1,
                endLine: i + 1
              },
              suggestedAction: '함수를 더 작은 단위로 분할하세요',
              estimatedEffort: functionLength > 100 ? 'hard' : 'medium'
            });
          }
          
          inFunction = false;
        }
      }
    }
  }
  
  private findDuplicateCode(content: string, fileName: string, suggestions: RefactorSuggestion[]) {
    const lines = content.split('\n');
    const codeBlocks = new Map<string, number[]>();
    
    // 3줄 이상의 코드 블록 찾기
    for (let i = 0; i < lines.length - 2; i++) {
      const block = lines.slice(i, i + 3).join('\n').trim();
      if (block && !block.startsWith('//') && !block.startsWith('/*')) {
        if (!codeBlocks.has(block)) {
          codeBlocks.set(block, []);
        }
        codeBlocks.get(block)!.push(i);
      }
    }
    
    // 중복 블록 찾기
    codeBlocks.forEach((lineNumbers, block) => {
      if (lineNumbers.length > 1) {
        suggestions.push({
          type: 'remove_duplicate',
          priority: 'medium',
          description: `중복 코드 발견 (${lineNumbers.length}개 위치)`,
          location: {
            file: fileName,
            startLine: lineNumbers[0] + 1,
            endLine: lineNumbers[0] + 3
          },
          suggestedAction: '중복 코드를 함수로 추출하세요',
          estimatedEffort: 'easy'
        });
      }
    });
  }
  
  private findComplexConditionals(content: string, fileName: string, suggestions: RefactorSuggestion[]) {
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // 복잡한 조건문 패턴
      const complexPatterns = [
        /if\s*\([^)]*&&[^)]*&&[^)]*\)/,  // 3개 이상의 && 조건
        /if\s*\([^)]*\|\|[^)]*\|\|[^)]*\)/,  // 3개 이상의 || 조건
        /if\s*\([^)]{50,}\)/  // 50자 이상의 긴 조건
      ];
      
      complexPatterns.forEach(pattern => {
        if (pattern.test(line)) {
          suggestions.push({
            type: 'simplify_logic',
            priority: 'medium',
            description: '복잡한 조건문 발견',
            location: {
              file: fileName,
              startLine: i + 1,
              endLine: i + 1
            },
            suggestedAction: '조건문을 변수로 추출하거나 early return 패턴을 사용하세요',
            estimatedEffort: 'easy'
          });
        }
      });
    }
  }
  
  private suggestFileSplit(content: string, fileName: string, suggestions: RefactorSuggestion[]) {
    const lines = content.split('\n');
    const lineCount = lines.length;
    
    if (lineCount > 300) {
      // 컴포넌트나 클래스 개수 확인
      const components = content.match(/(export\s+(?:default\s+)?(?:function|const)\s+\w+|class\s+\w+)/g) || [];
      const interfaces = content.match(/(?:interface|type)\s+\w+/g) || [];
      const contexts = content.match(/createContext|useContext/g) || [];
      
      let splitReason = '';
      let suggestedSplit = '';
      
      if (components.length > 3) {
        splitReason = `여러 컴포넌트가 한 파일에 있음 (${components.length}개)`;
        suggestedSplit = '각 컴포넌트를 별도 파일로 분리하세요';
      } else if (interfaces.length > 5) {
        splitReason = `많은 타입 정의 (${interfaces.length}개)`;
        suggestedSplit = '타입 정의를 types.ts 파일로 분리하세요';
      } else if (contexts.length > 0) {
        splitReason = 'Context와 다른 로직이 섞여있음';
        suggestedSplit = 'Context를 별도 파일로 분리하세요';
      } else {
        splitReason = `파일이 너무 큼 (${lineCount}줄)`;
        suggestedSplit = '관련 기능별로 파일을 분할하세요';
      }
      
      suggestions.push({
        type: 'split_file',
        priority: lineCount > 500 ? 'high' : 'medium',
        description: splitReason,
        location: {
          file: fileName,
          startLine: 1,
          endLine: lineCount
        },
        suggestedAction: suggestedSplit,
        estimatedEffort: lineCount > 800 ? 'hard' : 'medium'
      });
    }
  }
  
  generateRefactorPlan(suggestions: RefactorSuggestion[]): string {
    let plan = '🔧 리팩토링 계획\n';
    plan += '='.repeat(40) + '\n\n';
    
    const highPriority = suggestions.filter(s => s.priority === 'high');
    const mediumPriority = suggestions.filter(s => s.priority === 'medium');
    const lowPriority = suggestions.filter(s => s.priority === 'low');
    
    if (highPriority.length > 0) {
      plan += '🚨 우선순위 높음 (즉시 처리 권장):\n';
      highPriority.forEach((s, idx) => {
        plan += `${idx + 1}. ${s.description}\n`;
        plan += `   📁 ${s.location.file}:${s.location.startLine}-${s.location.endLine}\n`;
        plan += `   💡 ${s.suggestedAction}\n`;
        plan += `   ⏱️  예상 작업량: ${s.estimatedEffort}\n\n`;
      });
    }
    
    if (mediumPriority.length > 0) {
      plan += '⚠️  우선순위 중간 (계획적 처리):\n';
      mediumPriority.forEach((s, idx) => {
        plan += `${idx + 1}. ${s.description}\n`;
        plan += `   📁 ${s.location.file}:${s.location.startLine}-${s.location.endLine}\n`;
        plan += `   💡 ${s.suggestedAction}\n\n`;
      });
    }
    
    if (lowPriority.length > 0) {
      plan += '📝 우선순위 낮음 (시간 여유시):\n';
      lowPriority.forEach((s, idx) => {
        plan += `${idx + 1}. ${s.description} (${s.location.file})\n`;
      });
    }
    
    plan += '\n📊 작업량 요약:\n';
    plan += `- 쉬움: ${suggestions.filter(s => s.estimatedEffort === 'easy').length}개\n`;
    plan += `- 보통: ${suggestions.filter(s => s.estimatedEffort === 'medium').length}개\n`;
    plan += `- 어려움: ${suggestions.filter(s => s.estimatedEffort === 'hard').length}개\n`;
    
    return plan;
  }
}

// 실제 프로젝트 분석을 위한 유틸리티
export const projectRefactorSuggestions = {
  // 현재 알려진 큰 파일들
  knownLargeFiles: [
    'ClassContextFixed_NEW.tsx',
    'ClassContext.tsx', 
    'StudentContext.tsx',
    'TeacherAvatarStudio.tsx',
    'StudentAvatarStudio.tsx'
  ],
  
  // 우선 분할 대상
  priorityRefactors: [
    {
      file: 'ClassContextFixed_NEW.tsx',
      suggestion: '학생 관리, 미션 관리, 아이템 관리를 별도 Context로 분리',
      newFiles: [
        'contexts/StudentManagementContext.tsx',
        'contexts/MissionManagementContext.tsx', 
        'contexts/ItemManagementContext.tsx'
      ]
    },
    {
      file: 'VirtualizedStudentGrid.tsx',
      suggestion: '학생 카드 컴포넌트를 별도 파일로 분리',
      newFiles: [
        'components/StudentCard.tsx',
        'components/StudentAvatar.tsx'
      ]
    }
  ]
};