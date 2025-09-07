#!/bin/bash

# ClassContext 정리 스크립트
echo "🧹 ClassContext 파일들 정리 시작..."

# 이동할 파일들 목록
FILES_TO_MOVE=(
    "ClassContextFixed.tsx"
    "ClassContextFixed_NEW.tsx"
    "ClassContextFixed_NEW_BACKUP.tsx"
    "ClassContextFixed_NEW_OLD.tsx"
    "ClassContextFixed_NEW_clean.tsx"
    "ClassContextFixed_NEW_clean_OLD.tsx"
    "ClassContextFixed_NEW_clean_complete.tsx"
    "ClassContextFixed_NEW_clean_complete_fixed.tsx"
    "ClassContextFixed_NEW_clean_complete_fixed_FINAL.tsx"
    "ClassContextFixed_NEW_clean_complete_fixed_MOVED.tsx"
    "ClassContextFixed_NEW_clean_complete_fixed_TEMP.tsx"
    "ClassContextFixed_temp.tsx"
    "ClassContextUpdates.tsx"
    "ClassContext_updateStudentMission.tsx"
    "ClassContext_New.tsx"
)

# temp 디렉토리가 없으면 생성
mkdir -p temp

# 파일들 이동
for file in "${FILES_TO_MOVE[@]}"; do
    if [ -f "components/$file" ]; then
        echo "📦 이동: $file -> temp/"
        mv "components/$file" "temp/"
    else
        echo "❓ 파일 없음: $file"
    fi
done

echo "✅ ClassContext 파일 정리 완료!"
echo "📁 남은 Context 파일: ClassContext.tsx (메인)"
echo "📁 새로운 모듈: components/contexts/ 디렉토리"