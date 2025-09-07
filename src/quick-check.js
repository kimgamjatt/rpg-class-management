const fs = require('fs');
const path = require('path');

// 빠른 검색 함수
function quickFind() {
  const wrongPatterns = [
    'ClassContextFixed_NEW"',
    'ClassContextFixed_NEW\'',
    'ClassContextFixed_NEW_clean_complete_fixed"',
    'ClassContextFixed_NEW_clean_complete_fixed\'',
    'ClassContextFixed_NEW_clean"',
    'ClassContextFixed_NEW_clean\'',
  ];
  
  const findInDirectory = (dir) => {
    const results = [];
    
    try {
      const files = fs.readdirSync(dir, { withFileTypes: true });
      
      for (const file of files) {
        const fullPath = path.join(dir, file.name);
        
        if (file.isDirectory()) {
          if (!file.name.startsWith('.') && file.name !== 'node_modules') {
            results.push(...findInDirectory(fullPath));
          }
        } else if (file.name.endsWith('.tsx') || file.name.endsWith('.ts')) {
          try {
            const content = fs.readFileSync(fullPath, 'utf8');
            
            for (const pattern of wrongPatterns) {
              if (content.includes(pattern)) {
                const lines = content.split('\n');
                for (let i = 0; i < lines.length; i++) {
                  if (lines[i].includes(pattern)) {
                    results.push({
                      file: fullPath,
                      line: i + 1,
                      content: lines[i].trim(),
                      pattern: pattern.replace(/['"]/g, '')
                    });
                  }
                }
              }
            }
          } catch (err) {
            console.error(`Error reading ${fullPath}:`, err.message);
          }
        }
      }
    } catch (err) {
      console.error(`Error reading directory ${dir}:`, err.message);
    }
    
    return results;
  };
  
  console.log('🔍 잘못된 ClassContext import를 검색 중...\n');
  
  const results = findInDirectory('./components');
  
  if (results.length === 0) {
    console.log('✅ 잘못된 ClassContext import를 찾지 못했습니다.');
    console.log('모든 파일이 올바른 import를 사용하고 있는 것 같습니다.');
  } else {
    console.log(`❌ ${results.length}개의 잘못된 import를 발견했습니다:\n`);
    
    results.forEach(({ file, line, content, pattern }) => {
      console.log(`📁 ${file}`);
      console.log(`   라인 ${line}: ${content}`);
      console.log(`   패턴: ${pattern}`);
      console.log('');
    });
  }
}

quickFind();