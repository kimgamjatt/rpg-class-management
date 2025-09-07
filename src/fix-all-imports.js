#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Wrong import patterns to fix
const wrongImportPatterns = [
  'ClassContextFixed_NEW_clean_complete_fixed',
  'ClassContextFixed_NEW_clean_complete', 
  'ClassContextFixed_NEW_clean',
  'ClassContextFixed_NEW',
  'ClassContextFixed'
];

// Correct import path
const correctImport = 'ClassContext';

console.log('🔧 Fixing all ClassContext imports...');

// Components that need fixing based on the error message
const componentsToFix = [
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

function fixFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  File not found: ${filePath}`);
      return false;
    }

    const content = fs.readFileSync(filePath, 'utf8');
    let newContent = content;
    let modified = false;

    // Fix each wrong pattern
    for (const wrongPattern of wrongImportPatterns) {
      // Fix import statements
      const importRegex = new RegExp(`from ['"]\\.\/${wrongPattern}['"]`, 'g');
      if (importRegex.test(newContent)) {
        console.log(`📝 Fixing ${path.basename(filePath)}: ${wrongPattern} -> ${correctImport}`);
        newContent = newContent.replace(importRegex, `from './${correctImport}'`);
        modified = true;
      }
      
      // Fix import with destructuring
      const importWithDestructRegex = new RegExp(`import\\s*{[^}]*}\\s*from\\s*['"]\\.\/${wrongPattern}['"]`, 'g');
      if (importWithDestructRegex.test(newContent)) {
        console.log(`📝 Fixing import statement in ${path.basename(filePath)}: ${wrongPattern} -> ${correctImport}`);
        newContent = newContent.replace(importWithDestructRegex, (match) => {
          return match.replace(wrongPattern, correctImport);
        });
        modified = true;
      }
    }

    if (modified) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`✅ Fixed: ${path.basename(filePath)}`);
      return true;
    }

    return false;
  } catch (error) {
    console.error(`❌ Error fixing ${filePath}:`, error.message);
    return false;
  }
}

// Fix all components
let fixedCount = 0;
const componentsDir = './components';

for (const componentFile of componentsToFix) {
  const filePath = path.join(componentsDir, componentFile);
  if (fixFile(filePath)) {
    fixedCount++;
  }
}

console.log(`\n🎉 Fixed ${fixedCount} files!`);
console.log('All imports should now point to the correct ClassContext.tsx file.');