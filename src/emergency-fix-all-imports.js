#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚨 긴급 import 수정 스크립트 실행 중...\n');

// 수정이 필요한 파일들의 패턴
const COMPONENTS_TO_FIX = [
  'CharacterAvatar.tsx',
  'ClassCouponShop.tsx', 
  'ClassEditDialog.tsx',
  'ClassMissionPanel.tsx',
  'ErrorDisplay.tsx',
  'LoadingIndicator.tsx',
  'CustomRewardPanel.tsx',
  'DataBackupPanel.tsx',
  'GrowthReportPanel.tsx',
  'MissionAchievementDialog.tsx',
  'MissionCreateDialog.tsx',
  'MissionPanel.tsx',
  'NotificationPanel.tsx',
  'PersonalDashboardPanel.tsx',
  'PortfolioPanel.tsx',
  'PraiseCardCreateDialog.tsx',
  'PraiseCardPanel.tsx',
  'SchedulePanel.tsx',
  'StudentCard.tsx',
  'SubmissionMissionCreateDialog.tsx',
  'SubmissionMissionEditDialog.tsx',
  'SubmissionMissionPanel.tsx',
  'TitlePanel.tsx',
  'VirtualizedStudentGrid.tsx'
];

const WRONG_IMPORTS = [
  './ClassContextFixed_NEW',
  './ClassContextFixed_NEW_clean_complete_fixed',
  './ClassContextFixed_NEW_clean',
  './ClassContextFixed',
  './ClassContext_New'
];

const CORRECT_IMPORT = './ClassContext';

let totalFixed = 0;
let totalChecked = 0;

function fixFileImports(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️ 파일이 존재하지 않음: ${filePath}`);
      return false;
    }
    
    const content = fs.readFileSync(filePath, 'utf8');
    let newContent = content;
    let modified = false;
    
    WRONG_IMPORTS.forEach(wrongImport => {
      const patterns = [
        new RegExp(`from\\s*['"]${wrongImport.replace(/\./g, '\\.')}['"]`, 'g'),
        new RegExp(`from\\s*["']${wrongImport.replace(/\./g, '\\.')}["']`, 'g')
      ];
      
      patterns.forEach(pattern => {
        if (pattern.test(newContent)) {
          newContent = newContent.replace(pattern, `from "${CORRECT_IMPORT}"`);
          modified = true;
          console.log(`✅ ${filePath}: ${wrongImport} → ${CORRECT_IMPORT}`);
        }
      });
    });
    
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

// 개별 파일들 수정
console.log('📝 개별 컴포넌트 파일들 수정 중...\n');

COMPONENTS_TO_FIX.forEach(fileName => {
  const filePath = path.join('components', fileName);
  totalChecked++;
  if (fixFileImports(filePath)) {
    totalFixed++;
  }
});

// components의 하위 디렉토리들도 검사
const SUBDIRS = ['modes', 'PersonalDashboard', 'avatarComposer', 'contexts', 'studentLogin'];

console.log('\n📁 하위 디렉토리들 검사 중...\n');

SUBDIRS.forEach(subdir => {
  const subdirPath = path.join('components', subdir);
  if (fs.existsSync(subdirPath)) {
    try {
      const files = fs.readdirSync(subdirPath);
      files.filter(f => f.endsWith('.tsx') || f.endsWith('.ts')).forEach(file => {
        if (!file.includes('ClassContext')) { // ClassContext 파일들은 제외
          const filePath = path.join(subdirPath, file);
          totalChecked++;
          if (fixFileImports(filePath)) {
            totalFixed++;
          }
        }
      });
    } catch (error) {
      console.warn(`하위 디렉토리 처리 실패: ${subdir}`, error.message);
    }
  }
});

// hooks 디렉토리 확인
console.log('\n🎣 hooks 디렉토리 검사 중...\n');

const hooksDir = 'hooks';
if (fs.existsSync(hooksDir)) {
  const hooksFiles = fs.readdirSync(hooksDir);
  hooksFiles.filter(f => f.endsWith('.ts') || f.endsWith('.tsx')).forEach(file => {
    const filePath = path.join(hooksDir, file);
    totalChecked++;
    if (fixFileImports(filePath)) {
      totalFixed++;
    }
  });
}

console.log(`\n📊 최종 결과:`);
console.log(`- 검사한 파일: ${totalChecked}개`);
console.log(`- 수정한 파일: ${totalFixed}개`);

if (totalFixed > 0) {
  console.log(`\n✅ ${totalFixed}개 파일의 import 경로가 수정되었습니다!`);
  console.log('🎉 이제 빌드 오류가 해결되었을 것입니다.');
  
  // 추가적인 검사를 위해 특정 패턴 검색
  console.log('\n🔍 최종 검증 중...');
  
  try {
    // grep을 사용한 빠른 검증 (리눅스/맥에서)
    const searchCmd = `find components -name "*.tsx" -exec grep -l "ClassContextFixed" {} \\; 2>/dev/null`;
    const result = execSync(searchCmd, { encoding: 'utf8', stdio: 'pipe' }).trim();
    
    if (result) {
      console.log('⚠️ 여전히 수정이 필요한 파일들:');
      console.log(result);
    } else {
      console.log('✅ 모든 import가 수정되었습니다!');
    }
  } catch (error) {
    // grep 실패시 무시 (Windows 등)
    console.log('검증 명령 실패 (정상)');
  }
} else {
  console.log('\n✨ 모든 파일이 이미 올바른 import 경로를 사용하고 있습니다.');
}

console.log('\n🎯 다음 단계: 브라우저에서 사이트 테스트하기');