const fs = require('fs');
const path = require('path');

// Define all possible wrong import patterns
const WRONG_PATTERNS = [
  './ClassContextFixed_NEW',
  './ClassContextFixed_NEW_clean_complete_fixed',
  './ClassContextFixed',
  './ClassContextFixed_NEW_clean',
  './ClassContext_New',
  '../ClassContext',
  '../components/ClassContextFixed_NEW'
];

function fixFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    // Fix each wrong pattern
    WRONG_PATTERNS.forEach(wrongPattern => {
      const regex = new RegExp(`from\\s*['"]${wrongPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]`, 'g');
      if (regex.test(content)) {
        content = content.replace(regex, 'from "./ClassContext"');
        modified = true;
        console.log(`✅ Fixed ${filePath}: ${wrongPattern} → ./ClassContext`);
      }
    });

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      return true;
    }
    return false;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

function processDirectory(dir) {
  let fixedCount = 0;
  let totalCount = 0;

  try {
    const items = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const item of items) {
      const fullPath = path.join(dir, item.name);
      
      if (item.isDirectory() && !item.name.startsWith('.')) {
        const [subFixed, subTotal] = processDirectory(fullPath);
        fixedCount += subFixed;
        totalCount += subTotal;
      } else if (item.isFile() && (item.name.endsWith('.tsx') || item.name.endsWith('.ts'))) {
        // Skip ClassContext files themselves
        if (!item.name.includes('ClassContext') || item.name === 'ClassContext.tsx') {
          totalCount++;
          if (fixFile(fullPath)) {
            fixedCount++;
          }
        }
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error.message);
  }

  return [fixedCount, totalCount];
}

// Main execution
console.log('🚀 Starting comprehensive import fix...\n');

const [fixedCount, totalCount] = processDirectory('./components');
const [hooksFixed, hooksTotal] = processDirectory('./hooks');

console.log(`\n📊 Final Summary:`);
console.log(`- Components: ${fixedCount}/${totalCount} files fixed`);
console.log(`- Hooks: ${hooksFixed}/${hooksTotal} files fixed`);
console.log(`- Total: ${fixedCount + hooksFixed}/${totalCount + hooksTotal} files fixed`);

if (fixedCount + hooksFixed > 0) {
  console.log(`\n🎉 Successfully fixed ${fixedCount + hooksFixed} files!`);
  console.log('✨ All import errors should now be resolved.');
} else {
  console.log('\n✅ All files already have correct import paths.');
}