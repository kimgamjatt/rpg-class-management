# SPA 라우팅을 위한 리다이렉트 설정
# 모든 경로를 index.html로 리다이렉트 (200 상태 코드로 내부 리다이렉트)

# 학생 개별 경로 우선 처리
/student/*  /index.html  200

# 기타 모든 경로 처리
/*  /index.html  200

# API 경로는 제외 (만약 있다면)
/api/*  /api/:splat  200

# 정적 파일 경로는 그대로 유지
/assets/*  /assets/:splat  200
/images/*  /images/:splat  200
/favicon.ico  /favicon.ico  200