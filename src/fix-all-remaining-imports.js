#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 잘못된 import 패턴들
const WRONG_IMPORTS = [
  './ClassContextFixed_NEW',
  './ClassContextFixed_NEW_clean_complete_fixed',
  './ClassContextFixed_NEW_clean',
  './ClassContextFixed',
  './ClassContext_New',
  '../ClassContext',
  '../components/ClassContextFixed_NEW'
];

const CORRECT_IMPORT = './ClassContext';

function getAllFiles(dir, extensions = ['.tsx', '.ts']) {
  let files = [];
  
  try {
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        files = files.concat(getAllFiles(fullPath, extensions));
      } else if (extensions.some(ext => item.endsWith(ext))) {
        // Skip ClassContext files themselves
        if (!item.includes('ClassContext')) {
          files.push(fullPath);
        }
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
    let newContent = content;
    let modified = false;
    
    // 각 잘못된 import 패턴을 올바른 것으로 대체
    WRONG_IMPORTS.forEach(wrongImport => {
      const patterns = [
        // import { useClass } from './ClassContextFixed_NEW';
        new RegExp(`import\\s*{([^}]+)}\\s*from\\s*['"]${wrongImport.replace(/\./g, '\\.')}['"];?`, 'g'),
        // import { useClass } from "./ClassContextFixed_NEW";  
        new RegExp(`import\\s*{([^}]+)}\\s*from\\s*["']${wrongImport.replace(/\./g, '\\.')}["'];?`, 'g'),
        // from './ClassContextFixed_NEW'
        new RegExp(`from\\s*['"]${wrongImport.replace(/\./g, '\\.')}['"]`, 'g'),
        // from "./ClassContextFixed_NEW"
        new RegExp(`from\\s*["']${wrongImport.replace(/\./g, '\\.')}["']`, 'g')
      ];
      
      patterns.forEach((pattern, index) => {
        if (pattern.test(newContent)) {
          if (index < 2) {
            // Full import statement replacement
            newContent = newContent.replace(pattern, `import {$1} from "${CORRECT_IMPORT}";`);
          } else {
            // Just the from part
            newContent = newContent.replace(pattern, `from "${CORRECT_IMPORT}"`);
          }
          modified = true;
          console.log(`✅ ${filePath}: ${wrongImport} → ${CORRECT_IMPORT}`);
        }
      });
    });
    
    // 파일이 수정된 경우에만 저장
    if (modified) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ ${filePath} 수정 실패:`, error.message);
    return false;
  }
}

function main() {
  console.log('🚀 모든 ClassContext import 경로를 일괄 수정합니다...\n');
  
  // 모든 TypeScript/React 파일 찾기
  const allFiles = [
    ...getAllFiles('./components'),
    ...getAllFiles('./hooks'),
    ...getAllFiles('./utils')
  ];
  
  console.log(`📁 총 ${allFiles.length}개 파일을 검사합니다.\n`);
  
  let fixedCount = 0;
  let totalChecked = 0;
  const fixedFiles = [];
  
  allFiles.forEach(file => {
    totalChecked++;
    if (fixImportsInFile(file)) {
      fixedCount++;
      fixedFiles.push(file);
    }
  });
  
  console.log(`\n📊 결과 요약:`);
  console.log(`- 검사한 파일: ${totalChecked}개`);
  console.log(`- 수정한 파일: ${fixedCount}개`);
  
  if (fixedCount > 0) {
    console.log(`\n✅ ${fixedCount}개 파일의 import 경로가 수정되었습니다!`);
    console.log('\n수정된 파일 목록:');
    fixedFiles.forEach(file => console.log(`  - ${file}`));
    console.log('\n🎉 이제 빌드 오류가 해결되었을 것입니다.');
  } else {
    console.log('\n✨ 모든 파일이 이미 올바른 import 경로를 사용하고 있습니다.');
  }
}

main();