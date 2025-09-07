#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 잘못된 import 패턴들과 올바른 경로 매핑
const IMPORT_FIXES = [
  {
    patterns: [
      /from\s*['"]\.\/ClassContextFixed_NEW['"]/g,
      /from\s*['"]\.\/ClassContextFixed_NEW_clean_complete_fixed['"]/g,
      /from\s*['"]\.\/ClassContextFixed['"]/g,
      /from\s*['"]\.\/ClassContextFixed_NEW_clean['"]/g,
      /from\s*['"]\.\/ClassContext_New['"]/g,
      /from\s*['"]\.\.\/ClassContext['"]/g,
      /from\s*['"]\.\.\/components\/ClassContextFixed_NEW['"]/g,
      /from\s*['"]\.\.\/components\/ClassContext_New['"]/g,
    ],
    replacement: 'from "./ClassContext"'
  }
];

function getAllTsxFiles(dir) {
  let files = [];
  
  try {
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        files = files.concat(getAllTsxFiles(fullPath));
      } else if ((item.endsWith('.tsx') || item.endsWith('.ts')) && 
                 !item.includes('ClassContext') && 
                 !item.startsWith('.')) {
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
    let newContent = content;
    let modified = false;
    
    // 각 패턴에 대해 수정 수행
    IMPORT_FIXES.forEach(({ patterns, replacement }) => {
      patterns.forEach(pattern => {
        if (pattern.test(newContent)) {
          newContent = newContent.replace(pattern, replacement);
          modified = true;
          console.log(`✅ ${filePath}: import 경로 수정됨`);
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
  
  // components 디렉토리의 모든 파일 수정
  const componentsFiles = getAllTsxFiles('./components');
  
  // hooks 디렉토리의 파일들도 수정
  const hooksFiles = getAllTsxFiles('./hooks');
  
  const allFiles = [...componentsFiles, ...hooksFiles];
  
  console.log(`📁 총 ${allFiles.length}개 파일을 검사합니다.\n`);
  
  let fixedCount = 0;
  let totalChecked = 0;
  
  allFiles.forEach(file => {
    totalChecked++;
    if (fixImportsInFile(file)) {
      fixedCount++;
    }
  });
  
  console.log(`\n📊 결과 요약:`);
  console.log(`- 검사한 파일: ${totalChecked}개`);
  console.log(`- 수정한 파일: ${fixedCount}개`);
  
  if (fixedCount > 0) {
    console.log(`\n✅ ${fixedCount}개 파일의 import 경로가 수정되었습니다!`);
    console.log('🎉 이제 빌드 오류가 해결되었을 것입니다.');
  } else {
    console.log('\n✨ 모든 파일이 이미 올바른 import 경로를 사용하고 있습니다.');
  }
}

main();