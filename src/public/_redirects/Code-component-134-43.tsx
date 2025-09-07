# Netlify/Vercel SPA 라우팅 리다이렉트 규칙

# 학생 개별 페이지 경로 처리 (기존 QR 코드 호환성)
/student/:studentId  /index.html  200

# 아바타 조합기 경로 처리
/avatar/teacher  /index.html  200
/avatar/student  /index.html  200

# 교사/관리 페이지 경로 처리
/admin/*  /index.html  200
/teacher/*  /index.html  200
/dashboard/*  /index.html  200

# API 요청은 그대로 통과
/api/*  /api/:splat  200
/functions/*  /functions/:splat  200

# 정적 자원들은 캐시와 함께 서빙
/assets/*  /assets/:splat  200!
/styles/*  /styles/:splat  200!
/components/*  /components/:splat  200!
/utils/*  /utils/:splat  200!

# 기본 파일들
/favicon.ico  /favicon.ico  200!
/sw.js  /sw.js  200!
/manifest.json  /manifest.json  200!

# 모든 기타 경로는 SPA로 처리 (fallback)
/*  /index.html  200