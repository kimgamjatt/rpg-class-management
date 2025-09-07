# SPA 라우팅을 위한 리다이렉트 규칙

# 학생 개별 페이지 경로를 쿼리 파라미터로 변환 (기존 QR 코드 지원)
/student/:studentId  /?mode=student&id=:studentId  200

# 아바타 조합기 경로
/avatar/teacher  /?mode=teacher-avatar-composer  200
/avatar/student  /?mode=student-avatar-composer  200

# 관리 페이지 경로
/admin/*  /index.html  200
/teacher/*  /index.html  200

# 정적 파일 경로는 그대로 서빙
/styles/*  /styles/:splat  200
/components/*  /components/:splat  200
/utils/*  /utils/:splat  200

# 모든 기타 경로는 index.html로 (SPA 폴백)
/*  /index.html  200