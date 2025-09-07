#!/bin/bash

echo "🔍 잘못된 ClassContext import 패턴을 검색합니다..."
echo

# 잘못된 패턴들 검색
grep -r "ClassContextFixed_NEW" components/ --include="*.tsx" --include="*.ts" 2>/dev/null || echo "✅ ClassContextFixed_NEW 패턴을 찾지 못했습니다."
echo

grep -r "ClassContextFixed_NEW_clean_complete_fixed" components/ --include="*.tsx" --include="*.ts" 2>/dev/null || echo "✅ ClassContextFixed_NEW_clean_complete_fixed 패턴을 찾지 못했습니다."
echo

grep -r "ClassContextFixed_NEW_clean" components/ --include="*.tsx" --include="*.ts" 2>/dev/null || echo "✅ ClassContextFixed_NEW_clean 패턴을 찾지 못했습니다."
echo

echo "모든 검색이 완료되었습니다."