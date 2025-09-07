#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 최종 import 수정 스크립트 실행');

// 수정할 파일 패턴들
const TARGET_FILES = [
  // 직접 명시된 오류 파일들
  'components/CharacterAvatar.tsx',
  'components/ClassCouponShop.tsx',
  'components/ClassEditDialog.tsx',
  'components/ClassMissionPanel.tsx',
  'components/ErrorDisplay.tsx',
  'components/LoadingIndicator.tsx',
  
  // 추가로 확인할 파일들
  'components/CustomRewardPanel.tsx',
  'components/DataBackupPanel.tsx',
  'components/GrowthReportPanel.tsx',
  'components/MissionAchievementDialog.tsx',
  'components/MissionCreateDialog.tsx',
  'components/NotificationPanel.tsx',
  'components/PersonalDashboardPanel.tsx',
  'components/PortfolioPanel.tsx',
  'components/PraiseCardCreateDialog.tsx',
  'components/PraiseCardPanel.tsx',
  'components/SchedulePanel.tsx',
  'components/SubmissionMissionCreateDialog.tsx',
  'components/SubmissionMissionEditDialog.tsx',
  'components/SubmissionMissionPanel.tsx',
  'components/TitlePanel.tsx',
  'components/VirtualizedStudentGrid.tsx',
];

// 잘못된 import 패턴들
const WRONG_PATTERNS = [
  'ClassContextFixed_NEW',
  'ClassContextFixed_NEW_clean_complete_fixed',
  'ClassContextFixed_NEW_clean',
  'ClassContextFixed',
  'ClassContext_New'
];

let fixedFiles = [];
let totalProcessed = 0;

// 파일별 수정 함수
function fixImportInFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️ 파일 없음: ${filePath}`);
      return false;
    }
    
    const originalContent = fs.readFileSync(filePath, 'utf8');
    let content = originalContent;
    let modified = false;
    
    // 각 잘못된 패턴을 찾아서 수정
    WRONG_PATTERNS.forEach(wrongPattern => {
      const regex = new RegExp(`from\\s*['"]\\.\/${wrongPattern}['"]`, 'g');
      if (regex.test(content)) {
        content = content.replace(regex, 'from "./ClassContext"');
        modified = true;
        console.log(`✅ ${filePath}: ${wrongPattern} → ClassContext`);
      }
    });
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ ${filePath} 처리 실패:`, error.message);
    return false;
  }
}

// 모든 파일 처리
console.log(`\n📁 ${TARGET_FILES.length}개 파일 처리 시작...\n`);

TARGET_FILES.forEach(filePath => {
  totalProcessed++;
  if (fixImportInFile(filePath)) {
    fixedFiles.push(filePath);
  }
});

// 추가로 전체 components 디렉토리 스캔
console.log('\n📂 전체 디렉토리 스캔 중...\n');

function scanDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  
  const items = fs.readdirSync(dirPath);
  
  items.forEach(item => {
    const itemPath = path.join(dirPath, item);
    const stat = fs.statSync(itemPath);
    
    if (stat.isDirectory() && !item.startsWith('.')) {
      scanDirectory(itemPath);
    } else if ((item.endsWith('.tsx') || item.endsWith('.ts')) && 
               !item.includes('ClassContext') && 
               !TARGET_FILES.includes(itemPath)) {
      totalProcessed++;
      if (fixImportInFile(itemPath)) {
        fixedFiles.push(itemPath);
      }
    }
  });
}

scanDirectory('components');
scanDirectory('hooks');

console.log(`\n📊 최종 결과:`);
console.log(`- 처리한 파일: ${totalProcessed}개`);
console.log(`- 수정한 파일: ${fixedFiles.length}개`);

if (fixedFiles.length > 0) {
  console.log(`\n✅ 수정된 파일 목록:`);
  fixedFiles.forEach(file => {
    console.log(`  - ${file}`);
  });
  console.log(`\n🎉 ${fixedFiles.length}개 파일의 import가 수정되었습니다!`);
} else {
  console.log(`\n✨ 모든 파일이 이미 올바른 import를 사용하고 있습니다.`);
}

console.log('\n🏁 스크립트 완료. 이제 사이트를 테스트해보세요!');