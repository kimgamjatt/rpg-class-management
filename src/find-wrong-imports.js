#!/usr/bin/env node

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

const WRONG_IMPORT_PATTERNS = [
  'ClassContextFixed_NEW',
  'ClassContextFixed_NEW_clean_complete_fixed',
  'ClassContextFixed_NEW_clean',
  'ClassContextFixed_NEW_clean_complete',
  'ClassContextFixed_NEW_BACKUP',
  'ClassContextFixed_NEW_OLD',
  'ClassContextFixed_temp',
  'ClassContext_New',
  'ClassContextUpdates',
  'ClassContext_updateStudentMission'
];

function findFilesWithWrongImports(dir, results = []) {
  const files = readdirSync(dir);
  
  for (const file of files) {
    const filePath = join(dir, file);
    const stat = statSync(filePath);
    
    if (stat.isDirectory()) {
      // Skip node_modules, .git, etc.
      if (!file.startsWith('.') && file !== 'node_modules' && file !== 'dist' && file !== 'build') {
        findFilesWithWrongImports(filePath, results);
      }
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      try {
        const content = readFileSync(filePath, 'utf8');
        
        for (const pattern of WRONG_IMPORT_PATTERNS) {
          if (content.includes(pattern)) {
            results.push({
              file: filePath,
              pattern: pattern,
              lines: content.split('\n').map((line, index) => {
                if (line.includes(pattern)) {
                  return { lineNumber: index + 1, line: line.trim() };
                }
                return null;
              }).filter(Boolean)
            });
          }
        }
      } catch (error) {
        console.log(`Error reading ${filePath}:`, error.message);
      }
    }
  }
  
  return results;
}

console.log('🔍 잘못된 ClassContext import를 찾는 중...\n');

const wrongImports = findFilesWithWrongImports('./');

if (wrongImports.length === 0) {
  console.log('✅ 잘못된 ClassContext import를 찾지 못했습니다.');
  console.log('모든 파일이 올바른 "./ClassContext" 경로를 사용하고 있는 것 같습니다.');
} else {
  console.log(`❌ ${wrongImports.length}개의 파일에서 잘못된 import를 발견했습니다:\n`);
  
  wrongImports.forEach(({ file, pattern, lines }) => {
    console.log(`📁 파일: ${file}`);
    console.log(`🔍 잘못된 패턴: ${pattern}`);
    lines.forEach(({ lineNumber, line }) => {
      console.log(`   라인 ${lineNumber}: ${line}`);
    });
    console.log('');
  });
}