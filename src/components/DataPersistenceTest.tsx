import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { CheckCircle, XCircle, RefreshCw, Database } from 'lucide-react';
import { useClass } from './ClassContextFixed_NEW';

export function DataPersistenceTest() {
  const { students, addStudent, classInfo, updateClassInfo } = useClass();
  const [testResults, setTestResults] = useState<{
    localStorage: boolean;
    studentsData: boolean;
    classInfo: boolean;
    refreshTest: boolean;
  }>({
    localStorage: false,
    studentsData: false,
    classInfo: false,
    refreshTest: false
  });
  const [isTestRunning, setIsTestRunning] = useState(false);

  // 개발 모드에서만 표시
  if (!import.meta.env?.DEV) {
    return null;
  }

  const runDataPersistenceTest = async () => {
    setIsTestRunning(true);
    const results = { ...testResults };

    try {
      // 1. LocalStorage 기본 기능 테스트
      const testKey = 'persistence_test';
      const testValue = { timestamp: Date.now(), test: true };
      localStorage.setItem(testKey, JSON.stringify(testValue));
      const retrieved = JSON.parse(localStorage.getItem(testKey) || '{}');
      results.localStorage = retrieved.test === true;
      localStorage.removeItem(testKey);

      // 2. 학생 데이터 저장/로드 테스트
      if (students.length === 0) {
        // 테스트 학생 추가
        addStudent({
          name: '테스트학생',
          number: 999,
          level: 1,
          experience: 0,
          experienceToNext: 100,
          meso: 0,
          diamond: 0,
          job: '초보자',
          missions: [],
          isSelected: false,
          abilities: {
            intelligence: 1,
            diligence: 1,
            creativity: 1,
            character: 1,
            fitness: 1,
            communication: 1
          },
          personalData: {
            inventory: [],
            praiseCards: [],
            submissionHistory: [],
            achievements: [],
            personalStats: {
              totalMissionsCompleted: 0,
              totalExpEarned: 0,
              totalMesoEarned: 0,
              totalDiamondEarned: 0,
              levelUpCount: 0,
              praiseCardsReceived: 0,
              submissionsCount: 0,
              perfectAttendanceDays: 0,
              joinDate: new Date(),
              lastActiveDate: new Date(),
            },
            preferences: {
              favoriteColor: "#e8b4cb",
              motto: "테스트용",
              goals: ["데이터 지속성 확인"],
            },
            missionHistory: [],
            titles: [],
            ownedCharacterItems: [],
            characterEquipment: {},
            ownedCoupons: [],
            savedAvatars: [],
            wallet: {
              meso: 0,
              diamond: 0,
              experience: 0
            },
          }
        });

        // 잠깐 대기 (저장 시간)
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // 저장된 데이터 확인
      const savedStudents = localStorage.getItem('studentsData');
      results.studentsData = savedStudents !== null && JSON.parse(savedStudents).length > 0;

      // 3. 학급 정보 저장/로드 테스트
      updateClassInfo({
        schoolName: '테스트학교',
        className: '테스트반',
        teacher: '테스트선생님'
      });

      await new Promise(resolve => setTimeout(resolve, 100));
      results.classInfo = classInfo.schoolName === '테스트학교';

      // 4. 페이지 새로고침 시뮬레이션 (storage에서 직접 읽기)
      const directRead = localStorage.getItem('studentsData');
      results.refreshTest = directRead !== null;

    } catch (error) {
      console.error('데이터 지속성 테스트 오류:', error);
    }

    setTestResults(results);
    setIsTestRunning(false);
  };

  const cleanupTestData = () => {
    // 테스트용 학생 제거 (이름이 '테스트학생'인 경우)
    const testStudent = students.find(s => s.name === '테스트학생');
    if (testStudent) {
      const updatedStudents = students.filter(s => s.name !== '테스트학생');
      localStorage.setItem('studentsData', JSON.stringify(updatedStudents));
      window.location.reload(); // 새로고침하여 정리된 데이터 적용
    }

    // 학급 정보 초기화
    updateClassInfo({
      schoolName: '학교명을 입력하세요',
      className: '학급명을 입력하세요',
      teacher: '선생님 성함을 입력하세요'
    });
  };

  const TestResult = ({ test, label }: { test: boolean; label: string }) => (
    <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50">
      {test ? (
        <CheckCircle className="w-4 h-4 text-green-600" />
      ) : (
        <XCircle className="w-4 h-4 text-red-600" />
      )}
      <span className={`text-sm ${test ? 'text-green-700' : 'text-red-700'}`}>
        {label}: {test ? '정상' : '실패'}
      </span>
    </div>
  );

  return (
    <Card className="fixed bottom-4 right-4 w-80 z-50 shadow-lg border-2 border-blue-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-blue-700">
          <Database className="w-5 h-5" />
          데이터 지속성 테스트
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <TestResult test={testResults.localStorage} label="로컬스토리지 기본기능" />
          <TestResult test={testResults.studentsData} label="학생 데이터 저장" />
          <TestResult test={testResults.classInfo} label="학급 정보 저장" />
          <TestResult test={testResults.refreshTest} label="새로고침 후 유지" />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={runDataPersistenceTest}
            disabled={isTestRunning}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
            size="sm"
          >
            {isTestRunning ? (
              <>
                <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                테스트 중...
              </>
            ) : (
              '테스트 실행'
            )}
          </Button>
          
          <Button
            onClick={cleanupTestData}
            variant="outline"
            size="sm"
            className="border-red-200 text-red-600 hover:bg-red-50"
          >
            정리
          </Button>
        </div>

        <div className="text-xs text-gray-500 border-t pt-2">
          💡 이 도구는 개발 모드에서만 표시됩니다.
          <br />
          실제 데이터가 새로고침/코드 수정 후에도 유지되는지 확인합니다.
        </div>
      </CardContent>
    </Card>
  );
}