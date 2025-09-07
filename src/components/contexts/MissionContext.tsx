import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { toast } from 'sonner@2.0.3';
import { calculateMissionRewards, awardRewards } from '../../utils/rewardSystem';
// Note: 순환 참조를 피하기 위해 직접적인 context 의존성 제거

export interface Mission {
  id: string;
  title: string;
  description: string;
  type: "completion" | "graded" | "stepwise";
  expReward: number;
  mesoReward: number;
  diamondReward: number;
  deadline?: Date;
  isCompleted: boolean;
  assignedDate: Date;
  completedDate?: Date;
  isRepeatable: boolean;
  isStudentCheckable: boolean;
  completionCount?: number;
  gradeLevel?: 'high' | 'medium' | 'low';
  relatedAbilities?: {
    intelligence: number;
    diligence: number;
    creativity: number;
    character: number;
    fitness: number;
    communication: number;
  };
  gradeRewards?: {
    high: { expReward: number; mesoReward: number; diamondReward: number };
    medium: { expReward: number; mesoReward: number; diamondReward: number };
    low: { expReward: number; mesoReward: number; diamondReward: number };
  };
  goals?: any[];
  currentGoalIndex?: number;
  completedGoals?: string[];
}

interface MissionContextType {
  submissionMissionGroup: any;
  setSubmissionMissionGroup: (missionGroup: any) => void;
  assignMission: (studentId: string, mission: Omit<Mission, "id" | "isCompleted" | "assignedDate">) => void;
  updateMission: (missionId: string, studentId: string, updates: Partial<Mission>) => void;
  deleteMission: (missionId: string, studentId: string) => void;
  deleteMissionByTitle: (missionTitle: string) => void;
  completeMission: (missionId: string, studentId: string, gradeLevel?: 'high' | 'medium' | 'low') => void;
  updateStudentMission: (studentId: string, missionId: string, updates: Partial<Mission>) => void;
  updateChallenge: (originalTitle: string, updatedMission: Partial<Mission>) => void;
  deleteChallenge: (challengeTitle: string) => void;
}

const MissionContext = createContext<MissionContextType | undefined>(undefined);

export function useMissions() {
  const context = useContext(MissionContext);
  if (!context) {
    throw new Error("useMissions must be used within a MissionProvider");
  }
  return context;
}

interface MissionProviderProps {
  children: ReactNode;
  students: any[];
  setStudents: (students: any[]) => void;
  updateStudent: (id: string, updates: any) => void;
  addNotification: (notification: any) => void;
}

export function MissionProvider({ children, students, setStudents, updateStudent, addNotification }: MissionProviderProps) {
  const [submissionMissionGroup, setSubmissionMissionGroup] = useState<any>(null);

  // 미션 할당 함수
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
  }, [setStudents]);

  // 미션 완료 처리
  const completeMission = useCallback((missionId: string, studentId: string, gradeLevel?: 'high' | 'medium' | 'low') => {
    console.log('🎯 completeMission 시작:', { missionId, studentId, gradeLevel });
    
    const student = students.find(s => s.id === studentId);
    if (!student) {
      console.error('학생을 찾을 수 없습니다:', studentId);
      return;
    }

    const mission = student.missions.find(m => m.id === missionId);
    if (!mission) {
      console.error('미션을 찾을 수 없습니다:', missionId);
      return;
    }

    if (mission.isCompleted) {
      console.log('이미 완료된 미션입니다:', missionId);
      return;
    }

    // 보상 계산
    const rewards = calculateMissionRewards(
      mission.type,
      gradeLevel,
      mission.expReward,
      mission.mesoReward || 0,
      mission.diamondReward || 0
    );

    // 미션 완료 상태 업데이트
    const updatedMission = {
      ...mission,
      isCompleted: true,
      completedDate: new Date(),
      gradeLevel: gradeLevel
    };

    // 미션 히스토리에 추가
    const updatedMissionHistory = [...(student.personalData.missionHistory || []), updatedMission];

    const updatedStudent = {
      ...student,
      missions: student.missions.map(m => 
        m.id === missionId ? updatedMission : m
      ),
      personalData: {
        ...student.personalData,
        missionHistory: updatedMissionHistory
      }
    };

    // 보상 지급 (자동 레벨업 포함)
    awardRewards(updatedStudent, rewards, updateStudent);

    // 완료 알림
    addNotification({
      type: "success",
      title: "미션 완료!",
      message: `${student.name}님이 "${mission.title}" 미션을 완료했습니다! 🎉 (+${rewards.expReward} EXP, +${rewards.mesoReward} 메소)`
    });

    console.log('🎯 completeMission 완료');
  }, [students, updateStudent, addNotification]);

  // 학생 미션 업데이트 함수
  const updateStudentMission = useCallback((studentId: string, missionId: string, updates: Partial<Mission>) => {
    console.log('🔄 updateStudentMission 시작:', { studentId, missionId, updates });
    
    setStudents(prevStudents => {
      const studentIndex = prevStudents.findIndex(s => s.id === studentId);
      if (studentIndex === -1) {
        console.error('학생을 찾을 수 없습니다:', studentId);
        return prevStudents;
      }

      const student = prevStudents[studentIndex];
      const missionIndex = student.missions.findIndex(m => m.id === missionId);
      
      if (missionIndex === -1) {
        console.error('미션을 찾을 수 없습니다:', missionId);
        return prevStudents;
      }

      const updatedMissions = [...student.missions];
      updatedMissions[missionIndex] = {
        ...updatedMissions[missionIndex],
        ...updates
      };

      const updatedStudent = {
        ...student,
        missions: updatedMissions
      };

      const newStudents = [...prevStudents];
      newStudents[studentIndex] = updatedStudent;
      
      console.log('✅ 학생 미션 업데이트 완료');
      return newStudents;
    });
  }, [setStudents]);

  // 미션 업데이트 함수
  const updateMission = useCallback((missionId: string, studentId: string, updates: Partial<Mission>) => {
    updateStudentMission(studentId, missionId, updates);
  }, [updateStudentMission]);

  // 미션 삭제 함수
  const deleteMission = useCallback((missionId: string, studentId: string) => {
    console.log('🗑️ deleteMission 시작:', { missionId, studentId });
    
    setStudents(prevStudents => {
      const studentIndex = prevStudents.findIndex(s => s.id === studentId);
      if (studentIndex === -1) {
        console.error('학생을 찾을 수 없습니다:', studentId);
        return prevStudents;
      }

      const student = prevStudents[studentIndex];
      const updatedMissions = student.missions.filter(m => m.id !== missionId);

      const updatedStudent = {
        ...student,
        missions: updatedMissions
      };

      const newStudents = [...prevStudents];
      newStudents[studentIndex] = updatedStudent;
      
      console.log('✅ 미션 삭제 완료');
      toast.success('미션이 삭제되었습니다.');
      return newStudents;
    });
  }, [setStudents]);

  // 제목으로 미션 삭제 함수 (제출 미션용)
  const deleteMissionByTitle = useCallback((missionTitle: string) => {
    console.log('🗑️ deleteMissionByTitle 시작:', missionTitle);
    
    setStudents(prevStudents => {
      return prevStudents.map(student => ({
        ...student,
        missions: student.missions.filter(m => m.title !== missionTitle)
      }));
    });
    
    console.log('✅ 제목별 미션 삭제 완료');
    toast.success(`"${missionTitle}" 미션이 모든 학생에게서 삭제되었습니다.`);
  }, [setStudents]);

  // 챌린지 수정 함수
  const updateChallenge = useCallback((originalTitle: string, updatedMission: Partial<Mission>) => {
    console.log('🔥 updateChallenge 시작:', { originalTitle, updatedMission });
    
    setStudents(prevStudents => {
      return prevStudents.map(student => ({
        ...student,
        missions: student.missions.map(mission => {
          if (mission.title === originalTitle || mission.title === `🔥 ${originalTitle}`) {
            return {
              ...mission,
              ...updatedMission,
              title: updatedMission.title?.startsWith('🔥 ') ? updatedMission.title : `🔥 ${updatedMission.title || mission.title.replace('🔥 ', '')}`
            };
          }
          return mission;
        })
      }));
    });
    
    console.log('✅ 챌린지 수정 완료');
    toast.success(`"${originalTitle}" 챌린지가 수정되었습니다.`);
  }, [setStudents]);

  // 챌린지 삭제 함수
  const deleteChallenge = useCallback((challengeTitle: string) => {
    console.log('🔥 deleteChallenge 시작:', challengeTitle);
    
    const cleanTitle = challengeTitle.replace('🔥 ', '');
    
    setStudents(prevStudents => {
      return prevStudents.map(student => ({
        ...student,
        missions: student.missions.filter(mission => {
          const missionTitle = mission.title.replace('🔥 ', '');
          return missionTitle !== cleanTitle;
        })
      }));
    });
    
    console.log('✅ 챌린지 삭제 완료');
    toast.success(`"${cleanTitle}" 챌린지가 모든 학생에게서 삭제되었습니다.`);
  }, [setStudents]);

  const value: MissionContextType = {
    submissionMissionGroup,
    setSubmissionMissionGroup,
    assignMission,
    updateMission,
    deleteMission,
    deleteMissionByTitle,
    completeMission,
    updateStudentMission,
    updateChallenge,
    deleteChallenge,
  };

  return (
    <MissionContext.Provider value={value}>
      {children}
    </MissionContext.Provider>
  );
}