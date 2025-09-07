// 🧹 메모리 최적화를 위한 불필요한 파일 정리 스크립트
const fs = require('fs');
const path = require('path');

// 삭제할 파일들 목록
const filesToDelete = [
  // 중복된 ClassContext 파일들 (현재 사용 중인 ClassContext.tsx만 남김)
  'components/ClassContextFixed.tsx',
  'components/ClassContextFixed_NEW.tsx', 
  'components/ClassContextFixed_NEW_BACKUP.tsx',
  'components/ClassContextFixed_NEW_OLD.tsx',
  'components/ClassContextFixed_NEW_clean.tsx',
  'components/ClassContextFixed_NEW_clean_OLD.tsx',
  'components/ClassContextFixed_NEW_clean_complete.tsx',
  'components/ClassContextFixed_NEW_clean_complete_fixed.tsx',
  'components/ClassContextFixed_NEW_clean_complete_fixed_FINAL.tsx',
  'components/ClassContextFixed_NEW_clean_complete_fixed_MOVED.tsx',
  'components/ClassContextFixed_NEW_clean_complete_fixed_TEMP.tsx',
  'components/ClassContextFixed_temp.tsx',
  'components/ClassContextUpdates.tsx',
  'components/ClassContext_New.tsx',
  'components/ClassContext_updateStudentMission.tsx',
  
  // 백업된 App 파일들
  'App_BACKUP_OLD.tsx',
  'App_FIXED.tsx', 
  'App_NEW.tsx',
  
  // 임시 파일들
  'components/temp_context_end.txt',
  'temp-context-fix.txt',
  'context-fix.txt',
  'temp_debug_mission.tsx',
  'temp_delete_file.txt',
  'assignMission_fix.tsx',
  'completeMission_reminder.txt',
  'updateStudentDataFunction.tsx',
  'updateStudentMissionFunction.tsx',
  
  // 불필요한 스크립트들
  'batch-fix-imports.js',
  'bulk-fix-imports.sh',
  'check-imports.sh',
  'check-remaining-errors.js',
  'cleanup-temp.sh',
  'emergency-fix-all-imports.js',
  'emergency_fix_batch.js',
  'final-import-fix.js',
  'find-imports.js',
  'find-remaining-errors.js',
  'find-wrong-imports.js',
  'fix-all-context-imports.js',
  'fix-all-imports-comprehensive.js',
  'fix-all-imports-final.js',
  'fix-all-imports.js',
  'fix-all-remaining-imports.js',
  'fix-context-imports.js',
  'fix-final-imports.js',
  'fix-imports-fast.js',
  'fix_all_imports.sh',
  'fix_all_imports_now.js',
  'fix_all_remaining_imports_final.js',
  'fix_context_imports.sh',
  'fix_imports.sh',
  'fix_imports_batch.sh',
  'fix_imports_simple.js',
  'mass-fix-imports.js',
  'quick-check.js',
  'search-wrong-imports.sh',
  
  // 중복된 컴포넌트들
  'components/StudentMissionPanel_New.tsx',
  'components/CharacterItemManagerNew.tsx'
];

// 삭제할 폴더들
const foldersToDelete = [
  'temp'
];

console.log('🧹 불필요한 파일 정리 시작...');

let deletedCount = 0;
let errorCount = 0;

// 파일 삭제
filesToDelete.forEach(filePath => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`✅ 삭제됨: ${filePath}`);
      deletedCount++;
    } else {
      console.log(`⚠️ 파일 없음: ${filePath}`);
    }
  } catch (error) {
    console.error(`❌ 삭제 실패: ${filePath}`, error.message);
    errorCount++;
  }
});

// 폴더 삭제 (재귀적)
function deleteFolder(folderPath) {
  if (fs.existsSync(folderPath)) {
    const files = fs.readdirSync(folderPath);
    files.forEach(file => {
      const currentPath = path.join(folderPath, file);
      if (fs.lstatSync(currentPath).isDirectory()) {
        deleteFolder(currentPath);
      } else {
        fs.unlinkSync(currentPath);
      }
    });
    fs.rmdirSync(folderPath);
    console.log(`📁 폴더 삭제됨: ${folderPath}`);
    deletedCount++;
  }
}

foldersToDelete.forEach(folderPath => {
  try {
    deleteFolder(folderPath);
  } catch (error) {
    console.error(`❌ 폴더 삭제 실패: ${folderPath}`, error.message);
    errorCount++;
  }
});

console.log(`\n📊 정리 완료:`);
console.log(`✅ 삭제된 항목: ${deletedCount}개`);
console.log(`❌ 실패한 항목: ${errorCount}개`);
console.log(`💾 예상 메모리 절약: ${Math.round(deletedCount * 0.5)}MB`);