#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 검색할 잘못된 import 패턴들
const WRONG_IMPORTS = [
  './ClassContextFixed_NEW',
  './ClassContextFixed_NEW_clean_complete_fixed',
  './ClassContextFixed',
  './ClassContextFixed_NEW_clean',
  './ClassContext_New',
  '../ClassContext',
  '../components/ClassContextFixed_NEW'
];

function searchInFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const results = [];
    
    WRONG_IMPORTS.forEach(wrongImport => {
      const regex = new RegExp(`from\\s*['"]${wrongImport.replace(/\./g, '\\.')}['"]`, 'g');
      if (regex.test(content)) {
        results.push(wrongImport);
      }
    });
    
    return results.length > 0 ? { file: filePath, imports: results } : null;
  } catch (error) {
    return null;
  }
}

function findAllTsxFiles(dir) {
  let files = [];
  
  try {
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        files = files.concat(findAllTsxFiles(fullPath));
      } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    // Ignore errors
  }
  
  return files;
}

function main() {
  console.log('🔍 잘못된 import 경로를 찾는 중...\n');
  
  const allFiles = findAllTsxFiles('./components');
  const problemFiles = [];
  
  allFiles.forEach(file => {
    const result = searchInFile(file);
    if (result) {
      problemFiles.push(result);
    }
  });
  
  if (problemFiles.length === 0) {
    console.log('✅ 모든 import 경로가 올바릅니다!');
  } else {
    console.log(`❌ ${problemFiles.length}개 파일에서 잘못된 import를 발견했습니다:\n`);
    
    problemFiles.forEach(({ file, imports }) => {
      console.log(`📁 ${file}:`);
      imports.forEach(imp => {
        console.log(`  - ${imp}`);
      });
      console.log('');
    });
  }
}

main();