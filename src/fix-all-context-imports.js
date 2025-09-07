#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 잘못된 import 경로들과 올바른 경로 매핑
const IMPORT_FIXES = [
  {
    wrong: './ClassContextFixed_NEW',
    correct: './ClassContext'
  },
  {
    wrong: './ClassContextFixed_NEW_clean_complete_fixed',
    correct: './ClassContext'
  },
  {
    wrong: './ClassContextFixed',
    correct: './ClassContext'
  },
  {
    wrong: './ClassContextFixed_NEW_clean',
    correct: './ClassContext'
  },
  {
    wrong: './ClassContext_New',
    correct: './ClassContext'
  },
  {
    wrong: '../ClassContext',
    correct: './ClassContext'
  },
  {
    wrong: '../components/ClassContextFixed_NEW',
    correct: './ClassContext'
  },
  {
    wrong: '../components/ClassContext_New',
    correct: './ClassContext'
  }
];

// 수정할 파일들 경로
const COMPONENTS_DIR = './components';

function getAllTsxFiles(dir) {
  let files = [];
  
  try {
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory() && !item.startsWith('.')) {
        files = files.concat(getAllTsxFiles(fullPath));
      } else if (item.endsWith('.tsx') && !item.includes('ClassContext')) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    console.warn(`디렉토리 읽기 실패: ${dir}`, error.message);
  }
  
  return files;
}

function fixImportsInFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    let newContent = content;
    
    // 각 잘못된 import 패턴을 찾아서 수정
    for (const fix of IMPORT_FIXES) {
      const pattern = new RegExp(
        `import\\s*{([^}]+)}\\s*from\\s*['"]${fix.wrong.replace(/\./g, '\\.')}['"]`,
        'g'
      );
      
      if (pattern.test(newContent)) {
        newContent = newContent.replace(pattern, `import {$1} from "${fix.correct}"`);
        modified = true;
        console.log(`✅ ${filePath}: ${fix.wrong} → ${fix.correct}`);
      }
    }
    
    // useClass 관련 특별 케이스들 처리
    const useClassPatterns = [
      {
        pattern: /from\s*['"]\.\/ClassContextFixed_NEW['"/]/g,
        replacement: 'from "./ClassContext"'
      },
      {
        pattern: /from\s*['"]\.\/ClassContextFixed_NEW_clean_complete_fixed['"/]/g,
        replacement: 'from "./ClassContext"'
      },
      {
        pattern: /from\s*['"]\.\/ClassContextFixed['"/]/g,
        replacement: 'from "./ClassContext"'
      }
    ];
    
    for (const { pattern, replacement } of useClassPatterns) {
      if (pattern.test(newContent)) {
        newContent = newContent.replace(pattern, replacement);
        modified = true;
        console.log(`🔧 ${filePath}: useClass import 수정됨`);
      }
    }
    
    // 파일이 수정된 경우에만 저장
    if (modified) {
      fs.writeFileSync(filePath, newContent);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ ${filePath} 수정 실패:`, error.message);
    return false;
  }
}

function main() {
  console.log('🚀 ClassContext import 경로 수정을 시작합니다...\n');
  
  const allFiles = getAllTsxFiles(COMPONENTS_DIR);
  console.log(`📁 총 ${allFiles.length}개 파일을 검사합니다.\n`);
  
  let fixedCount = 0;
  let totalChecked = 0;
  
  for (const file of allFiles) {
    totalChecked++;
    if (fixImportsInFile(file)) {
      fixedCount++;
    }
  }
  
  console.log(`\n📊 결과 요약:`);
  console.log(`- 검사한 파일: ${totalChecked}개`);
  console.log(`- 수정한 파일: ${fixedCount}개`);
  
  if (fixedCount > 0) {
    console.log(`\n✅ ${fixedCount}개 파일의 import 경로가 수정되었습니다!`);
  } else {
    console.log('\n✨ 모든 파일이 이미 올바른 import 경로를 사용하고 있습니다.');
  }
}

main();