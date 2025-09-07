# Netlify redirects for SPA routing
# 모든 경로를 index.html로 리다이렉트 (SPA 지원)
/*    /index.html   200

# 학생 개별 페이지 지원
/student/*    /index.html   200

# API 경로는 제외
/api/*    /api/:splat   200