import { useState, useCallback, useEffect } from 'react';
import { getURLParams, addBase64Padding, generatePin, generateDebugInfo } from './helpers';
import { DEBUG_MESSAGES, AUTO_LOGIN_DELAY } from './constants';

interface Student {
  id: string;
  name: string;
  number: number;
}

interface UseAutoLoginProps {
  students: Student[];
  onLoginSuccess: (student: Student) => void;
}

export function useAutoLogin({ students, onLoginSuccess }: UseAutoLoginProps) {
  const [autoLoginAttempted, setAutoLoginAttempted] = useState(false);
  const [isAutoLogging, setIsAutoLogging] = useState(false);
  const [autoLoginFailed, setAutoLoginFailed] = useState('');
  const [debugInfo, setDebugInfo] = useState('');

  // URL 파라미터에서 자동 로그인 시도
  const handleAutoLogin = useCallback(() => {
    const urlParams = getURLParams();

    console.log('🚀', DEBUG_MESSAGES.AUTO_LOGIN_START);
    console.log('📝 URL 파라미터 상세:', { 
      studentId: urlParams.studentId, 
      token: urlParams.token ? `있음(${urlParams.token.length}자)` : '없음', 
      urlPin: urlParams.pin, 
      studentsCount: students.length,
      fullUrl: urlParams.fullUrl,
      path: urlParams.path,
      search: urlParams.search,
      isPathBased: urlParams.isPathBased,
      pathStudentId: urlParams.pathStudentId,
      paramStudentId: urlParams.paramStudentId
    });

    if (!urlParams.studentId) {
      console.log('❌', DEBUG_MESSAGES.NO_STUDENT_ID);
      setAutoLoginFailed('QR 코드 또는 URL에 학생 정보가 없습니다.');
      return false;
    }

    if (students.length === 0) {
      console.log('⏳', DEBUG_MESSAGES.DATA_NOT_LOADED);
      setAutoLoginFailed('학생 데이터를 로딩 중입니다... 잠시 후 다시 시도해주세요.');
      return false;
    }

    const student = students.find(s => s.id === urlParams.studentId);
    if (!student) {
      console.log('🔍', DEBUG_MESSAGES.STUDENT_NOT_FOUND + ':', urlParams.studentId);
      console.log('📋 사용 가능한 학생 ID들:', students.map(s => ({ id: s.id, name: s.name, number: s.number })));
      setAutoLoginFailed(`학생을 찾을 수 없습니다: ${urlParams.studentId}`);
      setDebugInfo(`학생 ${urlParams.studentId}을(를) 찾을 수 없습니다. 등록된 학생: ${students.length}명`);
      return false;
    }

    console.log('✅', DEBUG_MESSAGES.STUDENT_FOUND + ':', { name: student.name, number: student.number, id: student.id });

    // 새로운 토큰 방식으로 로그인 시도
    if (urlParams.token) {
      console.log('🔐 토큰 방식 로그인 시도');
      const expectedPassword = generatePin(student.number || 1);
      console.log('기대하는 PIN:', expectedPassword);
      
      try {
        const paddedToken = addBase64Padding(urlParams.token);
        
        console.log('원본 토큰:', urlParams.token);
        console.log('패딩된 토큰:', paddedToken);
        
        const decodedToken = atob(paddedToken);
        console.log('디코딩된 토큰:', decodedToken);
        
        const expectedTokenData = `${urlParams.studentId}:${expectedPassword}`;
        console.log('기대하는 토큰 데이터:', expectedTokenData);
        
        if (decodedToken === expectedTokenData) {
          console.log(DEBUG_MESSAGES.TOKEN_SUCCESS);
          setAutoLoginFailed('');
          onLoginSuccess(student);
          return true;
        } else {
          console.log(DEBUG_MESSAGES.TOKEN_MISMATCH);
          console.log('실제:', decodedToken);
          console.log('기대:', expectedTokenData);
          
          // 🚀 QR 코드 접근인 경우 토큰 불일치여도 관대하게 로그인 허용
          if (urlParams.isPathBased) {
            console.log('🎯 개별 경로 기반 QR 접근 감지, 관대한 로그인 허용');
            console.log('⚡ 토큰이 있고 학생이 확인되었으므로 자동 로그인 진행');
            setAutoLoginFailed('');
            onLoginSuccess(student);
            return true;
          }
        }
      } catch (error) {
        console.error(DEBUG_MESSAGES.TOKEN_DECODE_FAIL + ':', error);
        console.log('토큰 원본:', urlParams.token);
        
        // 🚀 토큰 디코딩 실패여도 개별 경로 접근이면 관대하게 처리
        if (urlParams.isPathBased && urlParams.studentId === student.id) {
          console.log('🎯 개별 경로 접근에서 토큰 디코딩 실패, 하지만 학생 ID 일치하므로 로그인 허용');
          setAutoLoginFailed('');
          onLoginSuccess(student);
          return true;
        }
      }
    }

    // 기존 PIN 방식 호환성 유지
    if (urlParams.pin) {
      console.log('🔢 PIN 방식 로그인 시도');
      const expectedPin = generatePin(student.number || 1);
      console.log('URL PIN:', urlParams.pin, '기대 PIN:', expectedPin);
      
      if (urlParams.pin === expectedPin) {
        console.log(DEBUG_MESSAGES.PIN_SUCCESS);
        setAutoLoginFailed('');
        onLoginSuccess(student);
        return true;
      } else {
        console.log(DEBUG_MESSAGES.PIN_MISMATCH);
      }
    }

    // 🚀 최종 관대한 로그인 체크: 개별 경로 접근이고 학생이 확인되면 바로 로그인
    if (urlParams.isPathBased && urlParams.studentId === student.id) {
      console.log('🎯 개별 학생 경로 접근 확인, 인증 정보 없어도 바로 로그인 허용');
      console.log('✨ 학생 확인됨:', student.name, '- 자동 로그인 진행');
      setAutoLoginFailed('');
      onLoginSuccess(student);
      return true;
    }
    
    console.log('❌ 모든 자동 로그인 방식 실패');
    console.log(DEBUG_MESSAGES.AUTO_LOGIN_END);
    
    // 자동 로그인 실패 시 해당 학생 자동 선택
    if (urlParams.token || urlParams.pin) {
      setAutoLoginFailed(`QR 코드 로그인에 실패했습니다. ${student.name}님의 PIN을 입력해주세요.`);
      // 선택된 학생을 설정하는 콜백은 부모 컴포넌트에서 처리
    } else if (urlParams.isPathBased) {
      // 개별 경로 접근이지만 여기까지 왔다면 뭔가 문제가 있음
      setAutoLoginFailed(`${student.name}님의 개별 페이지입니다. PIN을 입력해주세요.`);
    }
    
    return false;
  }, [students, onLoginSuccess]);

  // 자동 로그인 체크 함수
  const checkAutoLogin = useCallback(() => {
    const urlParams = getURLParams();
    
    const hasAuthParams = urlParams.studentId && (urlParams.token || urlParams.pin);
    const isStudentMode = urlParams.mode === 'student' || hasAuthParams;
    
    console.log(DEBUG_MESSAGES.LOGIN_CHECK + ':', {
      hasAuthParams,
      isStudentMode,
      studentsLength: students.length,
      autoLoginAttempted,
      studentId: urlParams.studentId,
      hasToken: !!urlParams.token,
      hasPin: !!urlParams.pin,
      mode: urlParams.mode
    });
    
    setDebugInfo(generateDebugInfo(urlParams, students.length));
    
    if (hasAuthParams && students.length > 0 && !autoLoginAttempted) {
      setIsAutoLogging(true);
      setAutoLoginAttempted(true);
      setDebugInfo('자동 로그인 시도 중...');
      
      console.log(DEBUG_MESSAGES.LOGIN_START_EMOJI);
      
      // 약간의 지연을 두어 컴포넌트가 완전히 마운트된 후 실행
      setTimeout(() => {
        const success = handleAutoLogin();
        if (!success) {
          setIsAutoLogging(false);
          setDebugInfo('자동 로그인 실패, 수동 로그인 필요');
        }
      }, AUTO_LOGIN_DELAY);
      
      return true;
    }
    
    return false;
  }, [students.length, autoLoginAttempted, handleAutoLogin]);

  // 컴포넌트 마운트 시와 학생 데이터 로드 시 자동 로그인 시도
  useEffect(() => {
    console.log('StudentLogin useEffect triggered');
    checkAutoLogin();
  }, [checkAutoLogin]);

  return {
    autoLoginAttempted,
    isAutoLogging,
    autoLoginFailed,
    debugInfo,
    setAutoLoginFailed
  };
}