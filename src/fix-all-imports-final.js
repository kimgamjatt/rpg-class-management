#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 잘못된 ClassContext import 패턴들
const wrongImportPatterns = [
  'ClassContextFixed_NEW',
  'ClassContextFixed_NEW_clean', 
  'ClassContextFixed_NEW_clean_complete',
  'ClassContextFixed_NEW_clean_complete_fixed',
  'ClassContextFixed_NEW_clean_complete_fixed_FINAL',
  'ClassContextFixed_NEW_clean_complete_fixed_MOVED',
  'ClassContextFixed_NEW_clean_complete_fixed_TEMP',
  'ClassContextFixed',
  'ClassContextFixed_temp',
  'ClassContext_New'
];

// 올바른 import 경로
const correctImport = 'ClassContext';

console.log('🔧 모든 ClassContext import 경로를 일괄 수정 시작...');

// 컴포넌트 디렉토리 경로
const componentsDir = './components';

function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    let newContent = content;
    
    // 각 잘못된 패턴을 올바른 것으로 교체
    for (const wrongPattern of wrongImportPatterns) {
      // import 구문 패턴 매칭
      const importRegex = new RegExp(
        `import\\s*{([^}]*)}\\s*from\\s*['"]\\./${wrongPattern}['"]`, 
        'g'
      );
      
      if (importRegex.test(content)) {
        console.log(`📝 수정: ${filePath} - ${wrongPattern} -> ${correctImport}`);
        newContent = newContent.replace(importRegex, `import {$1} from './${correctImport}'`);
        modified = true;
      }
      
      // 단순한 from 구문도 확인
      const fromRegex = new RegExp(`from ['"]\\./${wrongPattern}['"]`, 'g');
      if (fromRegex.test(newContent)) {
        console.log(`📝 수정: ${filePath} - from ${wrongPattern} -> ${correctImport}`);
        newContent = newContent.replace(fromRegex, `from './${correctImport}'`);
        modified = true;
      }
    }
    
    if (modified) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`✅ 수정 완료: ${filePath}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ 파일 처리 오류: ${filePath}`, error.message);
    return false;
  }
}

function processDirectory(dir) {
  let fixedCount = 0;
  
  try {
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
      const itemPath = path.join(dir, item);
      const stat = fs.statSync(itemPath);
      
      if (stat.isDirectory()) {
        // 특정 디렉토리는 건너뛰기
        if (item === 'node_modules' || item === '.git' || item === 'ui') {
          continue;
        }
        // 하위 디렉토리도 재귀적으로 처리
        fixedCount += processDirectory(itemPath);
      } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
        // 잘못된 ClassContext 파일들은 건너뛰기
        if (wrongImportPatterns.some(pattern => item.includes(pattern))) {
          console.log(`⏭️  건너뛰기: ${itemPath} (잘못된 Context 파일)`);
          continue;
        }
        
        if (processFile(itemPath)) {
          fixedCount++;
        }
      }
    }
  } catch (error) {
    console.error(`❌ 디렉토리 처리 오류: ${dir}`, error.message);
  }
  
  return fixedCount;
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
  const fixedCount = processDirectory(componentsDir);
  
  console.log('');
  console.log(`🎉 ClassContext import 경로 수정 완료! 총 ${fixedCount}개 파일 수정됨`);
  
  // 추가로 루트 레벨 파일들도 확인
  console.log('');
  console.log('📋 루트 레벨 파일들 확인 중...');
  
  const rootFiles = [
    './App.tsx', 
    './hooks/useAppRouter.ts',
    './utils/rewardSystem.ts'
  ];
  
  let rootFixedCount = 0;
  for (const file of rootFiles) {
    if (fs.existsSync(file)) {
      if (processFile(file)) {
        rootFixedCount++;
      }
    }
  }
  
  if (rootFixedCount > 0) {
    console.log(`✅ 루트 레벨에서 ${rootFixedCount}개 추가 파일 수정됨`);
  }
  
  console.log('');
  console.log('🚀 모든 ClassContext import 수정이 완료되었습니다!');
}

main();