const fs = require('fs');
const path = require('path');

// All the files that need fixing according to the error
const filesToFix = [
  'components/PraiseCardCreateDialog.tsx',
  'components/QRCodeTestPanel.tsx', 
  'components/SchedulePanel.tsx',
  'components/StudentApp.tsx',
  'components/StudentCard.tsx',
  'components/StudentLogin.tsx',
  'components/StudentMissionPanel.tsx',
  'components/StudentOverviewPanel.tsx',
  'components/SubmissionMissionCreateDialog.tsx',
  'components/SubmissionMissionEditDialog.tsx',
  'components/SubmissionMissionPanel.tsx',
  'components/SubmissionStatusDialog.tsx',
  'components/SubmissionStatusPanel.tsx',
  'components/TitlePanel.tsx',
  'components/VirtualizedStudentGrid.tsx',
  'components/PortfolioPanel.tsx'
];

filesToFix.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    try {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Replace all wrong import patterns
      content = content.replace(/from\s*['"]\.\/(ClassContextFixed_NEW|ClassContextFixed_NEW_clean_complete_fixed|ClassContextFixed|ClassContext_New)['"]/g, 'from "./ClassContext"');
      
      // Also fix any Mission type imports
      content = content.replace(/import\s*{\s*([^}]*),?\s*Mission\s*([^}]*)\s*}\s*from\s*['"]\.\/(ClassContextFixed_NEW|ClassContextFixed_NEW_clean_complete_fixed|ClassContextFixed|ClassContext_New)['"]/g, 'import { $1$2 } from "./ClassContext";\nimport type { Mission } from "./contexts/CoreTypes"');
      
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Fixed: ${filePath}`);
    } catch (error) {
      console.error(`❌ Error fixing ${filePath}:`, error.message);
    }
  } else {
    console.log(`⚠️ File not found: ${filePath}`);
  }
});

console.log('🎉 All imports should now be fixed!');