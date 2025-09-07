  // updateStudentMission 함수 - ClassContext.tsx의 마지막 부분(return 전)에 추가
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
            // 단계별 미션 완료 시 보상 지급
            meso: updates.completedGoals && updates.goals 
              ? student.meso + (updates.goals
                  .filter(goal => updates.completedGoals!.includes(goal.id) && 
                                 !(mission.completedGoals || []).includes(goal.id))
                  .reduce((sum, goal) => sum + (goal.mesoReward || 0), 0))
              : student.meso,
            diamond: updates.completedGoals && updates.goals
              ? student.diamond + (updates.goals
                  .filter(goal => updates.completedGoals!.includes(goal.id) && 
                                 !(mission.completedGoals || []).includes(goal.id))
                  .reduce((sum, goal) => sum + (goal.diamondReward || 0), 0))
              : student.diamond
          }
        : student
    ));

    // 새로 완료된 목표의 경험치 지급
    const student = students.find(s => s.id === studentId);
    const mission = student?.missions.find(m => m.id === missionId);
    
    if (updates.completedGoals && updates.goals && mission) {
      const newCompletedGoals = updates.completedGoals.filter(goalId => 
        !(mission.completedGoals || []).includes(goalId)
      );
      
      newCompletedGoals.forEach(goalId => {
        const goal = updates.goals!.find(g => g.id === goalId);
        if (goal) {
          addExperience(studentId, goal.expReward);
        }
      });
    }
  };

  // 그리고 return문의 value 객체에 다음을 추가:
  // updateStudentMission,