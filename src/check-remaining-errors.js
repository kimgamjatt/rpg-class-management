#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 잘못된 경로들
const incorrectImports = [
  'ClassContextFixed_NEW',
  'ClassContextFixed_NEW_clean_complete_fixed',
  'ClassContextFixed_NEW_clean_complete',
  'ClassContextFixed_NEW_clean',
  'ClassContextFixed',
  'ClassContext_New',
  'ClassContextUpdates'
];

// components 디렉토리의 모든 파일 확인
function checkAllFiles(dir = './components') {
  const problemFiles = [];
  
  function traverse(currentDir) {
    try {
      const items = fs.readdirSync(currentDir);
      
      items.forEach(item => {
        const fullPath = path.join(currentDir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory() && !item.startsWith('.')) {
          traverse(fullPath);
        } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
          try {
            const content = fs.readFileSync(fullPath, 'utf8');
            
            // 잘못된 import가 있는지 확인
            const foundErrors = [];
            incorrectImports.forEach(incorrectPath => {
              const patterns = [
                `from "./components/${incorrectPath}"`,
                `from './components/${incorrectPath}'`,
                `from "./${incorrectPath}"`,
                `from './${incorrectPath}'`
              ];
              
              patterns.forEach(pattern => {
                if (content.includes(pattern)) {
                  foundErrors.push(pattern);
                }
              });
            });
            
            if (foundErrors.length > 0) {
              problemFiles.push({
                file: fullPath,
                errors: foundErrors
              });
            }
          } catch (error) {
            console.log(`파일 읽기 실패: ${fullPath}`);
          }
        }
      });
    } catch (error) {
      console.log(`디렉토리 접근 실패: ${currentDir}`);
    }
  }
  
  traverse(dir);
  return problemFiles;
}

console.log('🔍 잘못된 import 경로를 찾는 중...\n');

const problemFiles = checkAllFiles();

if (problemFiles.length === 0) {
  console.log('✅ 모든 import 경로가 올바릅니다!');
} else {
  console.log(`❌ ${problemFiles.length}개 파일에서 문제 발견:\n`);
  
  problemFiles.forEach(({ file, errors }) => {
    console.log(`📄 ${file}:`);
    errors.forEach(error => {
      console.log(`   - ${error}`);
    });
    console.log();
  });
}