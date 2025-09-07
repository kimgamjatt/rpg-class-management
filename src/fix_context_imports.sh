#!/bin/bash

# ClassContext import를 새로운 파일로 변경하는 스크립트

echo "🔧 ClassContext import 수정을 시작합니다..."

# 잘못된 import들을 찾아서 수정
find ./components -name "*.tsx" -exec grep -l "ClassContextFixed" {} \; | while read file; do
    echo "📝 $file 수정 중..."
    
    # ClassContextFixed_NEW_clean_complete_fixed 관련 import들을 모두 ClassContext로 변경
    sed -i 's/import { useClass } from "\.\/ClassContextFixed_NEW_clean_complete_fixed"/import { useClass } from ".\/ClassContext"/g' "$file"
    sed -i 's/import { useClass } from "\.\/ClassContextFixed_NEW_clean_complete_fixed_FINAL"/import { useClass } from ".\/ClassContext"/g' "$file"
    sed -i 's/import { useClass } from "\.\/ClassContextFixed"/import { useClass } from ".\/ClassContext"/g' "$file"
    sed -i 's/import { ClassProvider } from "\.\/ClassContextFixed_NEW_clean_complete_fixed_FINAL"/import { ClassProvider } from ".\/ClassContext"/g' "$file"
    sed -i 's/import { ClassProvider } from "\.\/ClassContextFixed_NEW_clean_complete_fixed"/import { ClassProvider } from ".\/ClassContext"/g' "$file"
    sed -i 's/import { ClassProvider } from "\.\/ClassContextFixed"/import { ClassProvider } from ".\/ClassContext"/g' "$file"
    
    # 기타 ClassContext 관련 import들도 수정
    sed -i 's/import { \([^}]*\) } from "\.\/ClassContextFixed[^"]*"/import { \1 } from ".\/ClassContext"/g' "$file"
done

echo "✅ ClassContext import 수정이 완료되었습니다!"

# 결과 확인
echo "📊 수정 결과:"
grep -r "ClassContextFixed" ./components --include="*.tsx" | wc -l | xargs echo "남은 잘못된 import: "
grep -r "from \"./ClassContext\"" ./components --include="*.tsx" | wc -l | xargs echo "올바른 import: "

echo "🎉 import 수정 작업이 완료되었습니다!"