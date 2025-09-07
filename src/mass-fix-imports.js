#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Specific files that need fixing based on error messages
const CRITICAL_FILES = [
  'ChallengeMissionEditDialog.tsx',
  'ClassBoardPanel.tsx',
  'ClassCouponShop.tsx',
  'CustomRewardPanel.tsx',
  'GrowthReportPanel.tsx',
  'MissionCreateDialog.tsx',
  'MissionPanel.tsx',
  'NotificationPanel.tsx',
  'PersonalDashboardPanel.tsx',
  'PortfolioPanel.tsx',
  'PraiseCardPanel.tsx',
  'QRCodeTestPanel.tsx',
  'SchedulePanel.tsx',
  'SpecialEventItemManager.tsx',
  'StudentItemGiftManager.tsx',
  'SubmissionMissionPanel.tsx',
  'SubmissionStatusPanel.tsx',
  'TitlePanel.tsx'
];

// Wrong patterns to replace
const WRONG_IMPORT_PATTERNS = [
  'ClassContextFixed_NEW_clean_complete_fixed',
  'ClassContextFixed_NEW_clean_complete',
  'ClassContextFixed_NEW_clean',
  'ClassContextFixed_NEW',
  'ClassContextFixed',
  '../ClassContext',
  './contexts/ClassContext'
];

const CORRECT_IMPORT = './ClassContext';

console.log('🚀 Mass fixing critical import errors...');
console.log(`📝 Processing ${CRITICAL_FILES.length} files...`);

let fixedCount = 0;
let errorCount = 0;

for (const fileName of CRITICAL_FILES) {
  const filePath = path.join('./components', fileName);
  
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${fileName}`);
    continue;
  }

  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    // Check if file has useClass import
    if (!content.includes('useClass')) {
      continue;
    }

    // Replace all wrong import patterns
    for (const wrongPattern of WRONG_IMPORT_PATTERNS) {
      const searchPattern = `from "${wrongPattern}"`;
      const searchPatternSingle = `from '${wrongPattern}'`;
      
      if (content.includes(searchPattern)) {
        content = content.replace(searchPattern, `from "${CORRECT_IMPORT}"`);
        modified = true;
        console.log(`✅ Fixed ${fileName}: "${wrongPattern}" → "${CORRECT_IMPORT}"`);
      }
      
      if (content.includes(searchPatternSingle)) {
        content = content.replace(searchPatternSingle, `from '${CORRECT_IMPORT}'`);
        modified = true;
        console.log(`✅ Fixed ${fileName}: '${wrongPattern}' → '${CORRECT_IMPORT}'`);
      }
    }

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      fixedCount++;
      console.log(`📝 Updated ${fileName}`);
    } else {
      console.log(`ℹ️  ${fileName} - no changes needed`);
    }

  } catch (error) {
    console.error(`❌ Error processing ${fileName}:`, error.message);
    errorCount++;
  }
}

console.log('\n🎉 Mass import fix completed!');
console.log(`📊 Results:`);
console.log(`   - Files processed: ${CRITICAL_FILES.length}`);
console.log(`   - Files fixed: ${fixedCount}`);
console.log(`   - Errors: ${errorCount}`);

if (fixedCount > 0) {
  console.log('\n✅ All critical import issues should now be resolved!');
  console.log('🔄 Try building again to verify the fixes.');
} else {
  console.log('\n⚠️  No files needed fixing. The issue might be elsewhere.');
}