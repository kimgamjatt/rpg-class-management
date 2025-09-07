#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Define the wrong import patterns and their corrections
const IMPORT_FIXES = [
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
    pattern: /from\s*['"]\.\/ClassContextFixed_NEW_clean['"]/g,
    replacement: 'from "./ClassContext"'
  },
  {
    pattern: /from\s*['"]\.\/ClassContext_New['"]/g,
    replacement: 'from "./ClassContext"'
  },
  {
    pattern: /from\s*['"]\.\.\/ClassContext['"]/g,
    replacement: 'from "./ClassContext"'
  }
];

// Get all TypeScript/TSX files recursively
function getAllFiles(dir, extensions = ['.tsx', '.ts']) {
  let files = [];
  
  try {
    const items = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const item of items) {
      const fullPath = path.join(dir, item.name);
      
      if (item.isDirectory() && !item.name.startsWith('.') && item.name !== 'node_modules') {
        files = files.concat(getAllFiles(fullPath, extensions));
      } else if (item.isFile() && extensions.some(ext => item.name.endsWith(ext))) {
        // Skip ClassContext files to avoid modifying them
        if (!item.name.includes('ClassContext') || item.name === 'ClassContext.tsx') {
          files.push(fullPath);
        }
      }
    }
  } catch (error) {
    console.warn(`Warning: Could not read directory ${dir}: ${error.message}`);
  }
  
  return files;
}

// Fix imports in a single file
function fixImportsInFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    let newContent = content;
    let hasChanges = false;
    
    for (const { pattern, replacement } of IMPORT_FIXES) {
      if (pattern.test(newContent)) {
        newContent = newContent.replace(pattern, replacement);
        hasChanges = true;
      }
    }
    
    if (hasChanges) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`✅ Fixed: ${path.relative(process.cwd(), filePath)}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ Error fixing ${filePath}: ${error.message}`);
    return false;
  }
}

// Main function
function main() {
  console.log('🚀 Starting comprehensive import path fix...\n');
  
  // Get all files to fix
  const allFiles = [
    ...getAllFiles('./components'),
    ...getAllFiles('./hooks')
  ];
  
  console.log(`📁 Found ${allFiles.length} files to check\n`);
  
  let fixedCount = 0;
  let processedCount = 0;
  
  // Process each file
  for (const file of allFiles) {
    processedCount++;
    if (fixImportsInFile(file)) {
      fixedCount++;
    }
  }
  
  // Summary
  console.log(`\n📊 Summary:`);
  console.log(`- Files processed: ${processedCount}`);
  console.log(`- Files fixed: ${fixedCount}`);
  
  if (fixedCount > 0) {
    console.log(`\n🎉 Successfully fixed ${fixedCount} files!`);
    console.log(`✨ All import errors should now be resolved.`);
  } else {
    console.log(`\n✅ All files already have correct import paths.`);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { main, fixImportsInFile, getAllFiles };