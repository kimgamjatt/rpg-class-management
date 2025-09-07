#!/bin/bash

echo "🔍 잘못된 ClassContext import를 찾는 중..."

# 잘못된 패턴들을 검색
patterns=(
  "ClassContextFixed_NEW"
  "ClassContextFixed_NEW_clean_complete_fixed"
  "ClassContextFixed_NEW_clean"
  "ClassContextFixed_NEW_clean_complete"
  "ClassContextFixed_NEW_BACKUP"
  "ClassContextFixed_NEW_OLD"
  "ClassContextFixed_temp"
  "ClassContext_New"
  "ClassContextUpdates"
  "ClassContext_updateStudentMission"
)

found_any=false

for pattern in "${patterns[@]}"; do
  echo "패턴 검색: $pattern"
  results=$(find ./components -name "*.tsx" -o -name "*.ts" | xargs grep -l "$pattern" 2>/dev/null)
  
  if [ -n "$results" ]; then
    found_any=true
    echo "❌ 발견된 파일들:"
    echo "$results" | while read file; do
      echo "  📁 $file"
      grep -n "$pattern" "$file" | head -3 | while read line; do
        echo "    $line"
      done
    done
    echo
  fi
done

if [ "$found_any" = false ]; then
  echo "✅ 잘못된 ClassContext import를 찾지 못했습니다."
else
  echo "❌ 위의 파일들에서 잘못된 import를 발견했습니다."
fi