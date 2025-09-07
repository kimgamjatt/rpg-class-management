#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 잘못된 경로들과 올바른 경로 매핑
const incorrectImports = [
  'ClassContextFixed_NEW',
  'ClassContextFixed_NEW_clean_complete_fixed',
  'ClassContextFixed_NEW_clean_complete',
  'ClassContextFixed_NEW_clean',
  'ClassContextFixed',
  'ClassContext_New',
  'ClassContextUpdates'
];

const correctImport = 'ClassContext';

// 수정해야 할 파일들을 찾는 함수
function findFilesToFix(dir) {
  const filesToFix = [];
  
  function traverse(currentDir) {
    try {
      const items = fs.readdirSync(currentDir);
      
      items.forEach(item => {
        const fullPath = path.join(currentDir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory() && 
            !item.startsWith('.') && 
            item !== 'node_modules' && 
            item !== 'temp' && 
            item !== 'public') {
          traverse(fullPath);
        } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
          try {
            const content = fs.readFileSync(fullPath, 'utf8');
            
            // 잘못된 import가 있는지 확인
            const hasIncorrectImport = incorrectImports.some(incorrectPath => 
              content.includes(`from "./components/${incorrectPath}`) ||
              content.includes(`from "./${incorrectPath}`) ||
              content.includes(`from './components/${incorrectPath}`) ||
              content.includes(`from './${incorrectPath}`)
            );
            
            if (hasIncorrectImport) {
              filesToFix.push(fullPath);
            }
          } catch (error) {
            console.log(`📄 파일 읽기 실패: ${fullPath} - ${error.message}`);
          }
        }
      });
    } catch (error) {
      console.log(`📁 디렉토리 접근 실패: ${currentDir} - ${error.message}`);
    }
  }
  
  traverse(dir);
  return filesToFix;
}

// 파일의 import 경로를 수정하는 함수
function fixImportsInFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    incorrectImports.forEach(incorrectPath => {
      // 여러 패턴의 잘못된 import 찾기 및 수정
      const patterns = [
        `from "./components/${incorrectPath}"`,
        `from './components/${incorrectPath}'`,
        `from "./${incorrectPath}"`,
        `from './${incorrectPath}'`
      ];

      patterns.forEach(pattern => {
        if (content.includes(pattern)) {
          const relativePath = filePath.includes('/components/') ? `./${correctImport}` : `./components/${correctImport}`;
          const newPattern = pattern.includes('"') 
            ? `from "${relativePath}"`
            : `from '${relativePath}'`;
          
          content = content.replace(pattern, newPattern);
          modified = true;
          console.log(`🔧 ${filePath}: ${pattern} → ${newPattern}`);
        }
      });
    });

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      return true;
    }
    return false;
  } catch (error) {
    console.error(`❌ 파일 수정 실패: ${filePath} - ${error.message}`);
    return false;
  }
}

// 메인 실행
console.log('🔍 잘못된 ClassContext import를 찾는 중...\n');

const filesToFix = findFilesToFix('./components');
console.log(`📋 수정할 파일 ${filesToFix.length}개 발견\n`);

if (filesToFix.length === 0) {
  console.log('✅ 수정할 파일이 없습니다!');
  process.exit(0);
}

let fixedCount = 0;
filesToFix.forEach(filePath => {
  if (fixImportsInFile(filePath)) {
    fixedCount++;
  }
});

console.log(`\n✅ 총 ${fixedCount}개 파일의 import가 수정되었습니다!`);

if (fixedCount < filesToFix.length) {
  console.log(`⚠️  ${filesToFix.length - fixedCount}개 파일은 수정에 실패했습니다.`);
}