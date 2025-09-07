#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Files that need fixing based on the error messages
const filesToFix = [
  'AddStudentDialog.tsx',
  'AssignmentTrackingPanel.tsx', 
  'AvatarShop.tsx',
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
const wrongPatterns = [
  'ClassContextFixed_NEW_clean_complete_fixed',
  'ClassContextFixed_NEW_clean_complete',
  'ClassContextFixed_NEW_clean',
  'ClassContextFixed_NEW',
  'ClassContextFixed'
];

let fixedCount = 0;

console.log('🔧 Fast-fixing ClassContext imports...');

for (const fileName of filesToFix) {
  const filePath = path.join('./components', fileName);
  
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${fileName}`);
    continue;
  }

  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    for (const wrongPattern of wrongPatterns) {
      const oldImport = `from "./${wrongPattern}"`;
      const oldImportSingle = `from './${wrongPattern}'`;
      
      if (content.includes(oldImport) || content.includes(oldImportSingle)) {
        content = content.replace(new RegExp(`from ['"]\./${wrongPattern}['"]`, 'g'), `from './ClassContext'`);
        modified = true;
        console.log(`✅ Fixed ${fileName}: ${wrongPattern} -> ClassContext`);
      }
    }

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      fixedCount++;
    }
  } catch (error) {
    console.error(`❌ Error fixing ${fileName}:`, error.message);
  }
}

console.log(`\n🎉 Fixed ${fixedCount} files!`);
console.log('All imports should now point to ClassContext.tsx');