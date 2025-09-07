import { useCallback } from 'react';
import { toast } from 'sonner@2.0.3';

// 이 파일은 ClassContext에 추가해야 할 함수들을 정의합니다.
// ClassContext 파일에서 다음 함수들을 추가하거나 수정해야 합니다:

export const deleteMissionByTitleFunction = (students: any[], setStudents: any, addNotification: any) => 
  useCallback((missionTitle: string) => {
    console.log('🗑️ deleteMissionByTitle 시작:', missionTitle);
    
    let deletedCount = 0;
    
    setStudents((prevStudents: any[]) => {
      return prevStudents.map(student => {
        const filteredMissions = student.missions.filter((mission: any) => {
          const shouldDelete = mission.title === missionTitle;
          if (shouldDelete) {
            deletedCount++;
          }
          return !shouldDelete;
        });
        
        return {
          ...student,
          missions: filteredMissions
        };
      });
    });
    
    if (deletedCount > 0) {
      toast.success(`"${missionTitle}" 미션이 ${deletedCount}개 삭제되었습니다.`);
      addNotification({
        type: "info",
        title: "미션 삭제",
        message: `"${missionTitle}" 미션이 모든 학생으로부터 삭제되었습니다. (삭제된 수: ${deletedCount}개)`
      });
    } else {
      toast.info(`"${missionTitle}" 미션을 찾을 수 없습니다.`);
    }
    
    console.log('🗑️ deleteMissionByTitle 완료:', { missionTitle, deletedCount });
  }, [students, setStudents, addNotification]);

// 이 코드를 ClassContext의 provider 내부에 추가하세요:
/*
const deleteMissionByTitle = deleteMissionByTitleFunction(students, setStudents, addNotification);
*/

// 그리고 context value에 다음을 추가하세요:
/*
deleteMissionByTitle,
*/