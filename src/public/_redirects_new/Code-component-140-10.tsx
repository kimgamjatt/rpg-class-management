# SPA 라우팅을 위한 리다이렉트 설정

# 학생 개별 페이지 라우팅
/student/* /index.html 200

# 교사 아바타 조합기
/?mode=teacher-avatar-composer /index.html 200

# 학생 아바타 조합기  
/?mode=student-avatar-composer /index.html 200

# 학생 모드
/?mode=student /index.html 200

# 기본 SPA 폴백 (모든 경로를 index.html로)
/* /index.html 200