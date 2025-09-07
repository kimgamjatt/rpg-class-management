// 새로운 updateStudentMission 함수를 ClassContext.tsx 마지막 부분에 추가

  const updateStudentMission = (studentId: string, missionId: string, updates: Partial<Mission>) => {
    setStudents(prev => prev.map(student => 
      student.id === studentId 
        ? {
            ...student,
            missions: student.missions.map(mission => 
              mission.id === missionId 
                ? { ...mission, ...updates }
                : mission
            ),
            // 학생 통계와 보상 업데이트
            meso: updates.isCompleted && updates.goals 
              ? student.meso + (updates.goals.reduce((sum, goal) => sum + (goal.mesoReward || 0), 0) || 0)
              : student.meso,
            diamond: updates.isCompleted && updates.goals
              ? student.diamond + (updates.goals.reduce((sum, goal) => sum + (goal.diamondReward || 0), 0) || 0)
              : student.diamond
          }
        : student
    ));
  };

  // 그리고 ClassProvider의 return 문 value에 updateStudentMission을 추가해야 합니다.