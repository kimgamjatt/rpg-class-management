# SPA 라우팅을 위한 리다이렉트 규칙

# 학생 개별 페이지 경로를 쿼리 파라미터로 변환
/student/:studentId  /?mode=student&id=:studentId  200

# 아바타 조합기 경로
/avatar/teacher  /?mode=teacher-avatar-composer  200
/avatar/student  /?mode=student-avatar-composer  200

# 모든 기타 경로는 index.html로 (SPA 폴백)
/*  /index.html  200