#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 프로젝트의 components 디렉토리
const componentsDir = './components';

// 잘못된 ClassContext import 패턴들
const wrongImportPatterns = [
  'ClassContextFixed_NEW_clean_complete_fixed',
  'ClassContextFixed_NEW_clean_complete',
  'ClassContextFixed_NEW_clean',  
  'ClassContextFixed_NEW',
  'ClassContextFixed'
];

// 올바른 import 경로
const correctImport = 'ClassContext';

console.log('🔧 ClassContext import 경로 수정 시작...');

// 파일을 재귀적으로 처리하는 함수
function processDirectory(dir) {
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const itemPath = path.join(dir, item);
    const stat = fs.statSync(itemPath);
    
    if (stat.isDirectory()) {
      // 하위 디렉토리도 처리
      processDirectory(itemPath);
    } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
      processFile(itemPath);
    }
  }
}

// 개별 파일 처리
function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    let newContent = content;
    
    // 각 잘못된 패턴을 올바른 것으로 교체
    for (const wrongPattern of wrongImportPatterns) {
      const importRegex = new RegExp(`from ['"]\\./${wrongPattern}['"]`, 'g');
      if (importRegex.test(newContent)) {
        console.log(`📝 수정: ${filePath} - ${wrongPattern} -> ${correctImport}`);
        newContent = newContent.replace(importRegex, `from './${correctImport}'`);
        modified = true;
      }
      
      // import 구문도 확인
      const importStatementRegex = new RegExp(`import\\s+{[^}]*}\\s+from\\s+['"]\\./${wrongPattern}['"]`, 'g');
      if (importStatementRegex.test(newContent)) {
        console.log(`📝 수정: ${filePath} - import from ${wrongPattern} -> ${correctImport}`);
        newContent = newContent.replace(importStatementRegex, (match) => {
          return match.replace(wrongPattern, correctImport);
        });
        modified = true;
      }
    }
    
    if (modified) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`✅ 수정 완료: ${filePath}`);
    }
    
  } catch (error) {
    console.error(`❌ 파일 처리 오류: ${filePath}`, error.message);
  }
}

// 메인 실행
function main() {
  console.log('잘못된 패턴들:', wrongImportPatterns);
  console.log('올바른 경로:', correctImport);
  console.log('');
  
  // components 디렉토리가 존재하는지 확인
  if (!fs.existsSync(componentsDir)) {
    console.error(`❌ ${componentsDir} 디렉토리를 찾을 수 없습니다.`);
    return;
  }
  
  // 모든 파일 처리
  processDirectory(componentsDir);
  
  console.log('');
  console.log('🎉 ClassContext import 경로 수정 완료!');
}

main();