# Context 관리 가이드라인

## 📋 현재 해결된 문제들

### 1. 교사용 페이지 오류 해결
- ❌ 문제: `ClassContent.tsx`에서 `removeStudent` 함수를 사용하려 했으나 `ClassContextFixed_NEW.tsx`에 정의되지 않음
- ✅ 해결: `removeStudent`, `addStudent`, `addStudentsBatch` 함수를 Context에 구현 및 추가

### 2. 미션 관리 함수들 추가
- ✅ `updateMission`: 미션 정보 수정
- ✅ `deleteMission`: 미션 삭제  
- ✅ `completeMission`: 미션 완료 처리 (등급별 보상 포함)
- ✅ `addExperience`, `addMeso`, `addDiamond`: 화폐/경험치 추가

### 3. Context 무결성 검사 시스템 구축
- ✅ `ContextValidation.tsx` 컴포넌트 생성
- ✅ 개발 모드에서 자동으로 필수 함수들의 존재 여부 검사
- ✅ 학생 데이터 구조 검증

## 🔄 반복되는 오류 방지 전략

### 1. 체계적인 함수 정의 원칙

```typescript
// Context에서 새 함수를 추가할 때는 반드시 다음 순서를 따라야 함:

// 1단계: interface에 타입 정의
interface ClassContextType {
  newFunction: (param: string) => void;
}

// 2단계: 실제 함수 구현
const newFunction = useCallback((param: string) => {
  // 구현 코드
}, []);

// 3단계: contextValue에 추가
const contextValue = {
  newFunction,
  // 기타 함수들...
};
```

### 2. import 경로 통일
- ✅ 모든 컴포넌트는 `./ClassContextFixed_NEW`에서 `useClass` 훅 import
- ❌ 절대 `./ClassContextFixed` 사용 금지 (구버전)

### 3. 필수 검사 사항

#### 새 컴포넌트 생성 시:
1. Context에서 사용할 함수들이 모두 정의되어 있는지 확인
2. 함수 시그니처가 올바른지 확인
3. 개발 모드에서 ContextValidation 로그 확인

#### Context 수정 시:
1. interface 먼저 업데이트
2. 함수 구현
3. contextValue에 추가
4. 타입 에러 해결

## 🛠️ 디버깅 방법

### 1. Context 관련 오류 발생 시
```bash
# 브라우저 콘솔에서 확인할 것들:
1. "Context 무결성 검사" 로그 확인
2. 누락된 함수 목록 확인
3. 학생 데이터 구조 검증 결과 확인
```

### 2. 함수 호출 오류 시
```typescript
// useClass 훅 사용 전에 확인:
const context = useClass();
console.log('사용 가능한 함수들:', Object.keys(context).filter(key => typeof context[key] === 'function'));
```

## 🎯 모범 사례

### 1. 안전한 함수 호출
```typescript
// ❌ 잘못된 방법
const { someFunction } = useClass();
someFunction(param); // someFunction이 없으면 오류

// ✅ 올바른 방법  
const { someFunction } = useClass();
if (typeof someFunction === 'function') {
  someFunction(param);
} else {
  console.warn('someFunction이 정의되지 않았습니다.');
}
```

### 2. 에러 처리
```typescript
const handleAction = async () => {
  try {
    await someAsyncFunction();
    toast.success('성공!');
  } catch (error) {
    console.error('오류 발생:', error);
    toast.error('작업 중 오류가 발생했습니다.');
  }
};
```

## 🚨 주의사항

### 1. Context Provider 순서
- ClassProvider는 앱의 최상위 레벨에서 래핑되어야 함
- ErrorBoundary 내부에 위치해야 함

### 2. 메모리 최적화
- 모든 Context 함수는 `useCallback`으로 메모이제이션
- 큰 객체 상태는 필요시에만 업데이트

### 3. 타입 안전성
- Context의 모든 함수와 데이터에 대해 TypeScript 타입 정의 필수
- `any` 타입 사용 최소화

## 📈 향후 개선 방향

1. **Context 분할**: 학생 관리, 미션 관리, 상점 관리 등을 별도 Context로 분리
2. **상태 관리 최적화**: 필요에 따라 Zustand나 Redux 도입 고려
3. **테스트 커버리지**: Context 함수들에 대한 단위 테스트 추가
4. **문서화**: JSDoc으로 모든 Context 함수 설명 추가

## 🔧 문제 해결 체크리스트

Context 관련 오류 발생 시 다음 순서로 확인:

- [ ] 올바른 import 경로 사용 (`ClassContextFixed_NEW`)
- [ ] Context 함수가 interface에 정의되어 있음
- [ ] Context 함수가 실제로 구현되어 있음  
- [ ] contextValue에 함수가 포함되어 있음
- [ ] 함수 시그니처가 호출부와 일치함
- [ ] 개발 모드 콘솔에서 무결성 검사 통과 확인

이 가이드를 따르면 Context 관련 반복 오류를 크게 줄일 수 있습니다.