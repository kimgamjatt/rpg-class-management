import { useEffect } from "react";
import { useClass } from "./ClassContextFixed_NEW";

/**
 * Context 무결성 검사 및 에러 방지 컴포넌트
 * 개발 모드에서 Context의 모든 필수 함수들이 정의되어 있는지 확인
 */
export function ContextValidation() {
  let context;
  try {
    context = useClass();
  } catch (error) {
    console.error('❌ ContextValidation: useClass hook failed:', error);
    return null;
  }

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return;
    if (!context) return;

    try {
      console.log('🔍 Context 무결성 검사 시작...');

      // 필수 함수들 목록
      const requiredFunctions = [
        // Student management
        'removeStudent',
        'addStudent', 
        'addStudentsBatch',
        'updateStudent',
        'updateStudentData',
        
        // Mission management
        'assignMission',
        'updateMission',
        'deleteMission',
        'deleteMissionByTitle',
        'completeMission',
        
        // Title management
        'addTitle',
        'updateTitle',
        'deleteTitle',
        
        // Shop functions
        'purchaseItem'
      ];

      const missingFunctions: string[] = [];
      const invalidFunctions: string[] = [];

      requiredFunctions.forEach(funcName => {
        const func = context[funcName];
        if (!func) {
          missingFunctions.push(funcName);
        } else if (typeof func !== 'function') {
          invalidFunctions.push(funcName);
        }
      });

      // 필수 데이터 검사
      const requiredData = ['students', 'notifications', 'currentTab'];
      const missingData: string[] = [];

      requiredData.forEach(dataName => {
        if (context[dataName] === undefined) {
          missingData.push(dataName);
        }
      });

      // 결과 출력
      if (missingFunctions.length === 0 && invalidFunctions.length === 0 && missingData.length === 0) {
        console.log('✅ Context 무결성 검사 통과! 모든 필수 함수와 데이터가 올바르게 정의되었습니다.');
      } else {
        console.warn('⚠️ Context 무결성 검사 실패:');
        if (missingFunctions.length > 0) {
          console.warn('❌ 누락된 함수들:', missingFunctions);
        }
        if (invalidFunctions.length > 0) {
          console.warn('❌ 잘못된 타입의 함수들:', invalidFunctions);
        }
        if (missingData.length > 0) {
          console.warn('❌ 누락된 데이터:', missingData);
        }
      }

      // 학생 데이터 구조 검사
      if (context.students && context.students.length > 0) {
        const firstStudent = context.students[0];
        const requiredStudentFields = ['id', 'name', 'level', 'experience', 'missions', 'personalData'];
        const missingStudentFields = requiredStudentFields.filter(field => firstStudent[field] === undefined);
        
        if (missingStudentFields.length > 0) {
          console.warn('❌ 학생 데이터 구조 오류 - 누락된 필드들:', missingStudentFields);
        } else {
          console.log('✅ 학생 데이터 구조 검사 통과');
        }
      }
    } catch (error) {
      console.error('❌ Context 무결성 검사 중 오류:', error);
    }

  }, [context]);

  return null; // 이 컴포넌트는 UI를 렌더링하지 않음
}