# 📏 파일 크기 관리 가이드

## 🎯 목표
- 모든 파일을 500줄 이하로 유지
- 함수는 50줄 이하로 제한
- 복잡도 15 이하 유지
- 중첩 깊이 4 이하 유지

## 🚨 현재 상황

### 긴급 처리 필요 (800줄 이상)
1. **ClassContextFixed_NEW.tsx** (1200줄)
   - 학생 관리 로직 → `StudentManagementContext.tsx`
   - 미션 관리 로직 → `MissionManagementContext.tsx`
   - 아이템 관리 로직 → `ItemManagementContext.tsx`

### 분할 검토 필요 (500-800줄)
1. **VirtualizedStudentGrid.tsx** (650줄)
   - `StudentCard.tsx` 컴포넌트 분리
   - `StudentAvatar.tsx` 컴포넌트 분리

2. **TeacherAvatarStudio.tsx** (580줄)
   - 아이템 업로드 로직을 hooks로 분리
   - UI 컴포넌트들을 별도 파일로 분리

## 🔧 도구 사용법

### 1. 개발 도구 패널
```bash
# 개발 환경에서 화면 우하단의 "🛠️ 개발도구" 버튼 클릭
# 또는 브라우저 콘솔에서:
window.showDevTools = true;
```

### 2. 파일 분석 스크립트
```bash
# 큰 파일들 찾기
npm run analyze:large

# 컴포넌트 파일 분석
npm run analyze:components

# Context 파일 분석
npm run analyze:contexts
```

### 3. ESLint 규칙 적용
```bash
# 파일 크기 검사
npm run lint:size

# 전체 lint 검사
npm run lint
```

## 📋 리팩토링 체크리스트

### 즉시 실행 (오늘)
- [ ] ClassContextFixed_NEW.tsx 3개 파일로 분할
- [ ] ESLint 규칙 적용
- [ ] 개발 도구로 현재 상태 확인

### 이번 주 계획
- [ ] VirtualizedStudentGrid.tsx 컴포넌트 분리
- [ ] TeacherAvatarStudio.tsx 최적화
- [ ] 중복 코드 제거
- [ ] 타입 정의 정리

### 다음 주 계획
- [ ] 성능 최적화
- [ ] 테스트 코드 작성
- [ ] 문서화 개선
- [ ] 코드 리뷰 진행

## 🎯 분할 전략

### 1. Context 분할
```typescript
// 기존: ClassContextFixed_NEW.tsx (1200줄)
// ↓ 분할 후:

// contexts/StudentManagementContext.tsx (300줄)
- 학생 CRUD 기능
- 학생 상태 관리
- 학생 검색/필터링

// contexts/MissionManagementContext.tsx (350줄)
- 미션 생성/수정/삭제
- 미션 진행 상태 관리
- 미션 보상 시스템

// contexts/ItemManagementContext.tsx (250줄)
- 아이템 관리
- 인벤토리 시스템
- 상점 관리

// contexts/ClassContext.tsx (300줄)
- 전체 통합 관리
- 데이터 동기화
- 백업/복구
```

### 2. 컴포넌트 분할
```typescript
// 기존: VirtualizedStudentGrid.tsx (650줄)
// ↓ 분할 후:

// components/StudentCard.tsx (200줄)
- 개별 학생 카드 렌더링
- 상태 표시
- 상호작용 처리

// components/StudentAvatar.tsx (150줄)
- 아바타 렌더링
- 아이템 조합 표시
- 레벨/경험치 표시

// components/VirtualizedStudentGrid.tsx (300줄)
- 가상화 로직
- 그리드 레이아웃
- 성능 최적화
```

## 🛠️ 자동화 도구

### 1. 파일 크기 모니터링
```javascript
// utils/fileAnalyzer.ts
const analyzer = new FileAnalyzer();
const results = analyzer.analyzeProject();
console.log(analyzer.generateReport(results));
```

### 2. 리팩토링 제안
```javascript
// scripts/refactorHelper.ts
const helper = new RefactorHelper();
const suggestions = helper.generateSuggestions(fileContent, fileName);
console.log(helper.generateRefactorPlan(suggestions));
```

### 3. 코드 품질 분석
```javascript
// utils/codeQuality.ts
const analyzer = new CodeQualityAnalyzer();
const report = analyzer.analyzeFile(content, fileName);
console.log(analyzer.generateQualityReport([report]));
```

## 📊 품질 메트릭

### 목표 지표
- 유지보수 지수: 80+ (현재: 45)
- 기술부채: Low (현재: High)
- 평균 파일 크기: 300줄 이하 (현재: 650줄)
- 복잡도: 15 이하 (현재: 25)

### 측정 방법
1. 개발 도구 패널에서 "🏆 품질 보고서" 탭 확인
2. ESLint 규칙으로 자동 검사
3. 주간 리뷰에서 진행상황 점검

## 🚀 실행 계획

### Day 1: 긴급 분할
```bash
# 1. ClassContextFixed_NEW.tsx 백업
cp components/ClassContextFixed_NEW.tsx components/ClassContextFixed_NEW.backup.tsx

# 2. 새 Context 파일들 생성
mkdir -p contexts
touch contexts/StudentManagementContext.tsx
touch contexts/MissionManagementContext.tsx
touch contexts/ItemManagementContext.tsx

# 3. 코드 이동 및 리팩토링
# (개발 도구의 제안을 참고하여 진행)
```

### Day 2-3: 컴포넌트 분할
```bash
# StudentCard 컴포넌트 추출
touch components/StudentCard.tsx
touch components/StudentAvatar.tsx

# VirtualizedStudentGrid 최적화
# (기존 파일 크기 50% 감소 목표)
```

### Day 4-5: 최적화 및 테스트
```bash
# ESLint 규칙 적용
npm run lint --fix

# 품질 검사
npm run analyze:files

# 성능 테스트
npm run dev
# (개발 도구로 성능 모니터링)
```

## 💡 팁과 트릭

### 1. 점진적 리팩토링
- 한 번에 모든 파일을 수정하지 말고 하나씩 진행
- 각 변경 후 테스트하여 기능 정상 작동 확인
- Git 커밋을 자주 하여 되돌리기 쉽게 관리

### 2. 의존성 관리
- 순환 참조 방지를 위해 의존성 그래프 확인
- 공통 타입은 별도 파일로 분리
- Provider 구조 단순화

### 3. 성능 최적화
- React.memo() 적절히 활용
- useCallback/useMemo로 불필요한 재렌더링 방지
- 가상화된 리스트에서 key prop 최적화

## 🔍 모니터링

### 매일 체크
- [ ] 새로 작성한 파일이 500줄을 넘지 않는지 확인
- [ ] ESLint 경고/에러 해결
- [ ] 개발 도구로 품질 지표 확인

### 주간 리뷰
- [ ] 전체 파일 크기 트렌드 분석
- [ ] 리팩토링 진행상황 점검
- [ ] 다음 주 계획 수립

### 월간 목표
- [ ] 유지보수 지수 80+ 달성
- [ ] 기술부채 'Low' 등급 달성
- [ ] 새로운 기능 추가 시에도 품질 유지

---

이 가이드를 통해 체계적으로 파일 크기를 관리하고 코드 품질을 개선할 수 있습니다. 
개발 도구를 적극 활용하여 실시간으로 진행상황을 모니터링하세요! 🚀