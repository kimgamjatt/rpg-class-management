# Context 최적화 현황

## 현재 상태 (2024년 12월)

현재 프로젝트는 **ClassContextFixed.tsx**를 메인 Context로 사용하고 있습니다.

## 시도했던 최적화

이 폴더의 파일들은 성능 최적화를 위해 Context를 기능별로 분리하려고 시도했던 실험적 코드들입니다.
하지만 기존 컴포넌트들이 ClassContextFixed에서 useClass 훅을 import하고 있어서 
새로운 분리된 Context 시스템과 충돌이 발생했습니다.

## 해결된 문제

"useClass must be used within a ClassProvider" 오류가 해결되어 현재는 정상적으로 작동하고 있습니다.

## 향후 최적화 계획

Context 분리는 향후 필요시 점진적으로 진행할 예정이며, 
현재는 안정적인 ClassContextFixed 시스템을 유지합니다.

## 주의사항

이 폴더의 파일들은 실험적 코드이므로 실제 프로덕션에서는 사용하지 않습니다.