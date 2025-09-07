import { useState, useEffect, useCallback, useRef } from "react";
import { isQRAccess, getAccessType } from "../utils/routeUtils";

type AppMode = 'teacher' | 'student-app' | 'teacher-avatar-composer' | 'student-avatar-composer';

export function useAppRouter() {
  // 로그인 시도 상태 관리 (무한 루프 방지)
  const loginAttemptRef = useRef(false);
  const lastLoginAttemptRef = useRef(0);
  
  // 단순화된 모드 결정 로직
  const getInitialMode = useCallback((): AppMode => {
    try {
      const path = window.location.pathname;
      const urlParams = new URLSearchParams(window.location.search);
      const mode = urlParams.get('mode');
      
      if (import.meta.env?.DEV) {
        console.log('🔍 모드 결정:', { path, mode, href: window.location.href });
      }
      
      // 1. 명시적 모드 파라미터 우선 확인
      if (mode === 'teacher-avatar-composer') return 'teacher-avatar-composer';
      if (mode === 'student-avatar-composer') return 'student-avatar-composer';
      
      // 2. 학생 경로 확인 (/student/[id])
      if (path.startsWith('/student/')) {
        const studentIdFromPath = path.split('/student/')[1];
        if (studentIdFromPath) return 'student-app';
      }
      
      // 3. QR 코드나 학생 파라미터 접근시
      const studentId = urlParams.get('id');
      const hasQRParams = urlParams.get('token') || urlParams.get('pin') || urlParams.get('qr');
      if (studentId || hasQRParams) return 'student-app';
      
      // 4. 기본은 교사 모드
      return 'teacher';
    } catch (error) {
      console.error('❌ 모드 결정 오류:', error);
      return 'teacher';
    }
  }, []);
  
  const [currentMode, setCurrentMode] = useState<AppMode>(getInitialMode());
  const [authenticatedStudent, setAuthenticatedStudent] = useState<any>(null);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [loginFailed, setLoginFailed] = useState(false);
  
  // QR 접근 확인
  const isQRAccessCurrent = isQRAccess();

  // 개선된 자동 학생 로그인 함수 (디바운싱 포함)
  const handleAutoStudentLogin = useCallback((): boolean => {
    // 디바운싱: 마지막 시도 후 2초 이내에는 재시도하지 않음 (단축)
    const now = Date.now();
    if (now - lastLoginAttemptRef.current < 2000) {
      if (import.meta.env?.DEV) {
        console.log('🔄 로그인 시도 디바운싱:', now - lastLoginAttemptRef.current, 'ms');
      }
      return false;
    }
    
    // 중복 실행 방지
    if (loginAttemptRef.current) {
      if (import.meta.env?.DEV) {
        console.log('🔄 로그인 시도 중복 실행 방지');
      }
      return false;
    }
    
    loginAttemptRef.current = true;
    lastLoginAttemptRef.current = now;
    
    try {
      if (import.meta.env?.DEV) {
        console.log('🔍 자동 로그인 시도 시작');
      }

      const path = window.location.pathname;
      let studentId = null;
      
      // URL에서 학생 ID 추출
      if (path.startsWith('/student/')) {
        studentId = path.split('/student/')[1];
        if (import.meta.env?.DEV) {
          console.log('📍 경로에서 학생 ID 추출:', studentId);
        }
      } else {
        const urlParams = new URLSearchParams(window.location.search);
        studentId = urlParams.get('id');
        if (import.meta.env?.DEV) {
          console.log('🔗 URL 파라미터에서 학생 ID 추출:', studentId);
        }
      }
      
      // URL 디코딩 시도
      if (studentId) {
        try {
          const originalStudentId = studentId;
          studentId = decodeURIComponent(studentId);
          if (import.meta.env?.DEV && originalStudentId !== studentId) {
            console.log('🔄 URL 디코딩:', originalStudentId, '->', studentId);
          }
        } catch (e) {
          if (import.meta.env?.DEV) {
            console.warn('⚠️ URL 디코딩 실패, 원본 사용:', studentId);
          }
        }
      }
      
      if (!studentId) {
        if (import.meta.env?.DEV) {
          console.error('❌ 학생 ID를 찾을 수 없음 - URL:', window.location.href);
        }
        setLoginFailed(true);
        return false;
      }

      // 로컬 스토리지에서 학생 데이터 검색
      const studentsData = localStorage.getItem('studentsData');
      if (!studentsData) {
        if (import.meta.env?.DEV) {
          console.log('📊 학생 데이터 없음, 로딩 대기 중... (재시도 예정)');
        }
        // 로딩 실패로 처리하지 않고 재시도 허용
        return false;
      }

      try {
        const students = JSON.parse(studentsData);
        if (!Array.isArray(students) || students.length === 0) {
          if (import.meta.env?.DEV) {
            console.error('❌ 학생 데이터가 빈 배열이거나 유효하지 않음');
          }
          setLoginFailed(true);
          return false;
        }

        if (import.meta.env?.DEV) {
          console.log('🔍 학생 검색 중...', { 
            searchId: studentId, 
            totalStudents: students.length,
            studentList: students.map(s => ({ id: s.id, name: s.name, number: s.number }))
          });
        }

        const student = students.find((s: any) => {
          // 다양한 방식의 매칭 시도
          const matches = [
            s.id === studentId,
            s.id === encodeURIComponent(studentId),
            encodeURIComponent(s.id) === studentId,
            s.number?.toString() === studentId,
            s.name === studentId,
            // 추가: 공백 제거하여 비교
            s.id?.replace(/\s+/g, '') === studentId?.replace(/\s+/g, ''),
            s.name?.replace(/\s+/g, '') === studentId?.replace(/\s+/g, '')
          ];
          
          const isMatch = matches.some(Boolean);
          
          if (import.meta.env?.DEV && isMatch) {
            console.log('✅ 학생 매칭 성공:', { 
              studentData: { id: s.id, name: s.name, number: s.number },
              searchId: studentId,
              matchTypes: matches.map((m, i) => ({ type: i, matched: m })).filter(x => x.matched)
            });
          }
          
          return isMatch;
        });
        
        if (student) {
          if (import.meta.env?.DEV) {
            console.log('✅ 학생 데이터 찾음:', student.name, 'ID:', student.id);
          }
          
          setAuthenticatedStudent(student);
          setLoginFailed(false);
          
          // URL 정리 (한 번만, 다른 URL일 때만)
          const cleanPath = `/student/${encodeURIComponent(student.id)}`;
          if (window.location.pathname !== cleanPath) {
            window.history.replaceState({}, '', cleanPath);
            if (import.meta.env?.DEV) {
              console.log('🔄 URL 정리:', window.location.pathname, '->', cleanPath);
            }
          }
          
          // 메타데이터 업데이트
          document.title = `${student.name} - RPG 학급관리`;
          
          return true;
        } else {
          if (import.meta.env?.DEV) {
            console.error('❌ 학생을 찾을 수 없음:', { 
              searchId: studentId,
              availableStudents: students.map(s => ({ id: s.id, name: s.name, number: s.number }))
            });
          }
          setLoginFailed(true);
          return false;
        }
      } catch (parseError) {
        if (import.meta.env?.DEV) {
          console.error('❌ 학생 데이터 파싱 오류:', parseError);
        }
        setLoginFailed(true);
        return false;
      }
    } catch (error) {
      if (import.meta.env?.DEV) {
        console.error('❌ 자동 로그인 중 오류:', error);
      }
      setLoginFailed(true);
      return false;
    } finally {
      loginAttemptRef.current = false;
    }
  }, []);

  // 초기 로그인 시도 (한 번만)
  useEffect(() => {
    if (currentMode === 'student-app' || currentMode === 'student-avatar-composer') {
      if (!authenticatedStudent && !loginFailed && !isDataLoading) {
        if (import.meta.env?.DEV) {
          console.log('🚀 초기 학생 자동 로그인 시도');
        }
        handleAutoStudentLogin();
      }
    }
  }, [currentMode, authenticatedStudent, loginFailed, isDataLoading, handleAutoStudentLogin]);

  // 데이터 로딩 완료 시 로그인 시도
  useEffect(() => {
    const dataLoadedListener = () => {
      if (import.meta.env?.DEV) console.log('📊 학생 데이터 로딩 완료');
      setIsDataLoading(false);
      
      // 학생 모드이고 로그인되지 않은 경우에만 시도
      if ((currentMode === 'student-app' || currentMode === 'student-avatar-composer') && !authenticatedStudent && !loginFailed) {
        setTimeout(() => {
          handleAutoStudentLogin();
        }, 200);
      }
    };

    window.addEventListener('studentsDataLoaded', dataLoadedListener);
    
    // 개선된 폴백 시스템
    const fallbackTimeout = setTimeout(() => {
      if (import.meta.env?.DEV) console.log('⏰ 폴백 타이머 발동 - 데이터 로딩 완료로 간주');
      setIsDataLoading(false);
      
      // 폴백에서도 로그인 시도
      if ((currentMode === 'student-app' || currentMode === 'student-avatar-composer') && !authenticatedStudent && !loginFailed) {
        setTimeout(() => {
          if (import.meta.env?.DEV) console.log('🔄 폴백에서 자동 로그인 시도');
          handleAutoStudentLogin();
        }, 300);
      }
    }, 3000); // 3초로 증가

    // 추가 재시도 타이머 (학생 데이터가 늦게 로드되는 경우 대비)
    const retryTimeout = setTimeout(() => {
      if ((currentMode === 'student-app' || currentMode === 'student-avatar-composer') && !authenticatedStudent && !loginFailed) {
        const studentsData = localStorage.getItem('studentsData');
        if (studentsData) {
          if (import.meta.env?.DEV) console.log('🔄 추가 재시도 - 데이터 존재함');
          handleAutoStudentLogin();
        }
      }
    }, 5000); // 5초 후 추가 재시도

    return () => {
      window.removeEventListener('studentsDataLoaded', dataLoadedListener);
      clearTimeout(fallbackTimeout);
      clearTimeout(retryTimeout);
    };
  }, [currentMode, authenticatedStudent, loginFailed, handleAutoStudentLogin]);

  // URL 변경 감지 (최소화)
  useEffect(() => {
    const handlePopState = () => {
      const newMode = getInitialMode();
      if (newMode !== currentMode) {
        if (import.meta.env?.DEV) console.log('🚀 뒤로가기로 모드 전환:', currentMode, '->', newMode);
        setCurrentMode(newMode);
        setLoginFailed(false); // 새 페이지에서는 로그인 실패 상태 리셋
        
        // 학생 모드로 전환 시 인증 상태 초기화
        if (newMode === 'student-app' || newMode === 'student-avatar-composer') {
          setAuthenticatedStudent(null);
        }
      }
    };
    
    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [currentMode, getInitialMode]);

  // 모드 전환 함수들
  const switchToTeacherMode = useCallback(() => {
    setCurrentMode('teacher');
    setAuthenticatedStudent(null);
    setLoginFailed(false);
    window.history.pushState({}, '', '/');
    document.title = 'RPG 학급관리 시스템';
  }, []);

  const handleStudentLogout = useCallback(() => {
    setCurrentMode('teacher');
    setAuthenticatedStudent(null);
    setLoginFailed(false);
    window.history.pushState({}, '', '/');
    document.title = 'RPG 학급관리 시스템';
  }, []);

  const switchToTeacherAvatarComposer = useCallback(() => {
    setCurrentMode('teacher-avatar-composer');
    const newUrl = window.location.pathname + '?mode=teacher-avatar-composer';
    window.history.pushState({}, '', newUrl);
  }, []);

  const switchToStudentAvatarComposer = useCallback(() => {
    if (authenticatedStudent) {
      setCurrentMode('student-avatar-composer');
      const newUrl = window.location.pathname + '?mode=student-avatar-composer';
      window.history.pushState({}, '', newUrl);
    }
  }, [authenticatedStudent]);

  return {
    currentMode,
    authenticatedStudent,
    isDataLoading,
    loginFailed,
    isQRAccess: isQRAccessCurrent,
    setCurrentMode,
    switchToTeacherMode,
    handleStudentLogout,
    switchToTeacherAvatarComposer,
    switchToStudentAvatarComposer,
    handleAutoStudentLogin
  };
}