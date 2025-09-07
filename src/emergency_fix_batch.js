const fs = require('fs');
const glob = require('glob');

// Files that need fixing based on the error
const FILES_TO_FIX = [
  'components/PersonalDashboardPanel.tsx',
  'components/PortfolioPanel.tsx',
  'components/PraiseCardCreateDialog.tsx',
  'components/PraiseCardPanel.tsx',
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
  'components/VirtualizedStudentGrid.tsx'
];

// Wrong import patterns to fix
const PATTERNS_TO_FIX = [
  {
    pattern: /from\s*['"]\.\/ClassContextFixed_NEW['"]/g,
    replacement: 'from "./ClassContext"'
  },
  {
    pattern: /from\s*['"]\.\/ClassContextFixed_NEW_clean_complete_fixed['"]/g,
    replacement: 'from "./ClassContext"'
  },
  {
    pattern: /from\s*['"]\.\/ClassContextFixed['"]/g,
    replacement: 'from "./ClassContext"'
  },
  {
    pattern: /from\s*['"]\.\/ClassContext_New['"]/g,
    replacement: 'from "./ClassContext"'
  }
];

function fixImportsInFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  File not found: ${filePath}`);
      return false;
    }

    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    for (const { pattern, replacement } of PATTERNS_TO_FIX) {
      if (pattern.test(content)) {
        content = content.replace(pattern, replacement);
        modified = true;
      }
    }

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Fixed: ${filePath}`);
      return true;
    }

    return false;
  } catch (error) {
    console.error(`❌ Error fixing ${filePath}:`, error.message);
    return false;
  }
}

// Main execution
console.log('🚨 Emergency batch fix starting...\n');

let fixedCount = 0;
let totalCount = 0;

// Fix specific files from error list
FILES_TO_FIX.forEach(file => {
  totalCount++;
  if (fixImportsInFile(file)) {
    fixedCount++;
  }
});

// Also search for any other files with wrong imports
try {
  const allTsxFiles = glob.sync('components/**/*.tsx');
  
  allTsxFiles.forEach(file => {
    if (FILES_TO_FIX.includes(file)) return; // Skip already processed files
    if (file.includes('ClassContext')) return; // Skip ClassContext files
    
    totalCount++;
    if (fixImportsInFile(file)) {
      fixedCount++;
    }
  });
} catch (error) {
  console.warn('Glob search failed, continuing with manual list...');
}

console.log(`\n📊 Emergency Fix Summary:`);
console.log(`- Total files processed: ${totalCount}`);
console.log(`- Files fixed: ${fixedCount}`);

if (fixedCount > 0) {
  console.log(`\n🎉 Emergency fix completed! ${fixedCount} files were fixed.`);
  console.log('✨ Build errors should now be resolved!');
} else {
  console.log('\n✅ No files needed fixing (or all were already correct).');
}