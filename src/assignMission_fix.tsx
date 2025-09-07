// assignMission 함수 구현 - ClassContextFixed.tsx에서 누락된 부분

const assignMission = useCallback((studentId: string, mission: Omit<Mission, "id" | "isCompleted" | "assignedDate">) => {
  console.log('🎯 assignMission 함수 실행 시작:', {
    studentId,
    missionTitle: mission.title,
    missionType: mission.type
  });

  try {
    setStudents(prevStudents => {
      const studentIndex = prevStudents.findIndex(s => s.id === studentId);
      if (studentIndex === -1) {
        console.error('❌ 학생을 찾을 수 없습니다:', studentId);
        toast.error('학생을 찾을 수 없습니다.');
        return prevStudents;
      }

      const student = prevStudents[studentIndex];
      
      // 새 미션 생성
      const newMission: Mission = {
        ...mission,
        id: `mission-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        isCompleted: false,
        assignedDate: new Date(),
        completionCount: mission.isRepeatable ? 0 : undefined
      };

      console.log('🆕 새 미션 생성됨:', {
        missionId: newMission.id,
        title: newMission.title,
        studentName: student.name,
        isCompleted: newMission.isCompleted,
        assignedDate: newMission.assignedDate
      });

      // 학생의 미션 배열에 추가
      const updatedStudent = {
        ...student,
        missions: [...student.missions, newMission]
      };

      const newStudents = [...prevStudents];
      newStudents[studentIndex] = updatedStudent;

      console.log('✅ 학생 미션 업데이트 완료:', {
        studentName: student.name,
        totalMissions: updatedStudent.missions.length,
        newMissionTitle: newMission.title
      });

      // 성공 메시지 표시
      toast.success(`${student.name}에게 미션 "${newMission.title}"이 할당되었습니다.`);

      return newStudents;
    });
  } catch (error) {
    console.error('❌ 미션 할당 중 오류 발생:', error);
    toast.error('미션 할당 중 오류가 발생했습니다.');
  }
}, []);