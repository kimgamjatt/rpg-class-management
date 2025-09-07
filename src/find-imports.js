const fs = require('fs');
const path = require('path');

const wrongPatterns = [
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

function findFilesRecursively(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory() && !file.startsWith('.') && file !== 'node_modules') {
      findFilesRecursively(filePath, fileList);
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      fileList.push(filePath);
    }
  }
  
  return fileList;
}

function checkFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    const issues = [];
    
    for (const pattern of wrongPatterns) {
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes(pattern)) {
          issues.push({
            pattern,
            line: i + 1,
            content: lines[i].trim()
          });
        }
      }
    }
    
    return issues.length > 0 ? { file: filePath, issues } : null;
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return null;
  }
}

console.log('🔍 잘못된 ClassContext import를 찾는 중...\n');

const allFiles = findFilesRecursively('./components');
const problematicFiles = [];

for (const file of allFiles) {
  const result = checkFile(file);
  if (result) {
    problematicFiles.push(result);
  }
}

if (problematicFiles.length === 0) {
  console.log('✅ 잘못된 ClassContext import를 찾지 못했습니다.');
  console.log('모든 파일이 올바른 "./ClassContext" 경로를 사용하고 있는 것 같습니다.');
} else {
  console.log(`❌ ${problematicFiles.length}개의 파일에서 잘못된 import를 발견했습니다:\n`);
  
  for (const { file, issues } of problematicFiles) {
    console.log(`📁 파일: ${file}`);
    for (const { pattern, line, content } of issues) {
      console.log(`   라인 ${line} (${pattern}): ${content}`);
    }
    console.log('');
  }
}