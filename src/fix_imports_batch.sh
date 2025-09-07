#!/bin/bash

echo "🚀 모든 잘못된 ClassContext import를 일괄 수정합니다..."

# 수정할 패턴들
declare -a wrong_patterns=(
  "ClassContextFixed_NEW"
  "ClassContextFixed_NEW_clean_complete_fixed"
  "ClassContextFixed_NEW_clean"
  "ClassContextFixed"
  "ClassContext_New"
)

# 검색할 디렉토리들
declare -a directories=(
  "components"
  "hooks"
  "utils"
)

correct_import="ClassContext"
total_fixed=0

for dir in "${directories[@]}"; do
  if [ -d "$dir" ]; then
    echo "📁 $dir 디렉토리 처리 중..."
    
    for wrong in "${wrong_patterns[@]}"; do
      # find 명령을 사용하여 모든 .tsx, .ts 파일 검색
      find "$dir" -type f \( -name "*.tsx" -o -name "*.ts" \) ! -name "*ClassContext*" -exec grep -l "$wrong" {} \; | while read file; do
        echo "🔧 $file 수정 중... ($wrong → $correct_import)"
        
        # sed를 사용하여 import 경로 수정
        sed -i.bak "s/from ['\"]\.\/[^'\"]*$wrong['\"];*/from \".\/ClassContext\";/g" "$file"
        sed -i.bak "s/from ['\"]\.\.\/[^'\"]*$wrong['\"];*/from \".\/$correct_import\";/g" "$file"
        sed -i.bak "s/from ['\"]\.\.\/components\/[^'\"]*$wrong['\"];*/from \".\/$correct_import\";/g" "$file"
        
        # 백업 파일 삭제
        rm -f "$file.bak"
        
        total_fixed=$((total_fixed + 1))
      done
    done
  fi
done

echo "✅ 총 $total_fixed 개 파일이 수정되었습니다!"
echo "🎉 이제 빌드 오류가 해결되었을 것입니다."