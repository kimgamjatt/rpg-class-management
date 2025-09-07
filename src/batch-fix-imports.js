#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Files to fix (from error messages)
const FILES_TO_FIX = [
  'ChallengeMissionCreateDialog.tsx',
  'ChallengeMissionPanel.tsx', 
  'ChallengeMissionEditDialog.tsx',
  'ClassBoardPanel.tsx',
  'ClassCouponShop.tsx',
  'ClassMissionPanel.tsx',
  'ClassSidebar.tsx',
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

// Wrong import patterns to replace
const WRONG_PATTERNS = [
  'ClassContextFixed_NEW_clean_complete_fixed',
  'ClassContextFixed_NEW_clean_complete',
  'ClassContextFixed_NEW_clean',
  'ClassContextFixed_NEW',
  'ClassContextFixed'
];

const CORRECT_IMPORT = 'ClassContext';

console.log('🚀 Batch fixing all ClassContext imports...');

let fixedFiles = 0;
let totalPatterns = 0;

for (const fileName of FILES_TO_FIX) {
  const filePath = path.join('./components', fileName);
  
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${fileName}`);
    continue;
  }

  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    let patternsFixed = 0;

    // Replace all wrong patterns
    for (const wrongPattern of WRONG_PATTERNS) {
      const oldPattern = `from './${wrongPattern}'`;
      const oldPatternDouble = `from "./${wrongPattern}"`;
      
      if (content.includes(oldPattern) || content.includes(oldPatternDouble)) {
        content = content.replace(new RegExp(`from ['"]\./${wrongPattern}['"]`, 'g'), `from './${CORRECT_IMPORT}'`);
        modified = true;
        patternsFixed++;
        totalPatterns++;
        console.log(`  ✅ ${fileName}: ${wrongPattern} → ${CORRECT_IMPORT}`);
      }
    }

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      fixedFiles++;
      console.log(`📝 Updated ${fileName} (${patternsFixed} patterns fixed)`);
    }

  } catch (error) {
    console.error(`❌ Error processing ${fileName}:`, error.message);
  }
}

console.log('');
console.log('🎉 Batch fix completed!');
console.log(`📊 Results:`);
console.log(`   - Files processed: ${FILES_TO_FIX.length}`);
console.log(`   - Files fixed: ${fixedFiles}`);
console.log(`   - Total patterns fixed: ${totalPatterns}`);
console.log('');
console.log('All imports should now point to "./ClassContext"');