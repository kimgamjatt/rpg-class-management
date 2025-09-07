import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { toast } from 'sonner@2.0.3';

// Student 타입과 관련 인터페이스들
export interface Student {
  id: string;
  name: string;
  number?: number;
  level: number;
  experience: number;
  experienceToNext: number;
  meso: number;
  diamond: number;
  job: string;
  avatarUrl?: string;
  missions: any[]; // Mission 타입은 MissionContext에서 정의
  isSelected: boolean;
  abilities: {
    intelligence: number;
    diligence: number;
    creativity: number;
    character: number;
    fitness: number;
    communication: number;
  };
  personalData: {
    inventory: any[];
    praiseCards: any[];
    submissionHistory: any[];
    achievements: any[];
    personalStats: any;
    preferences: any;
    missionHistory: any[];
    titles: any[];
    equippedTitleId?: string;
    ownedCharacterItems: string[];
    characterEquipment: any;
    ownedCoupons: string[];
    savedAvatars?: any[];
    characterImage?: string;
    currentAvatarId?: string;
    wallet?: {
      meso: number;
      diamond: number;
      experience: number;
    };
  };
}

interface StudentContextType {
  students: Student[];
  setStudents: (students: Student[]) => void;
  selectedStudentForDashboard: string | null;
  setSelectedStudentForDashboard: (studentId: string | null) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  updateStudentData: (studentId: string, dataType: string, updates: any) => void;
  removeStudent: (studentId: string) => void;
  addStudent: (student: Omit<Student, 'id'>) => void;
  addStudentsBatch: (students: Omit<Student, 'id'>[]) => void;
  // Shop related
  purchaseItem: (studentId: string, itemId: string, itemType: 'avatar' | 'coupon', price: number, currency: 'meso' | 'diamond') => boolean;
}

const StudentContext = createContext<StudentContextType | undefined>(undefined);

export function useStudents() {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error("useStudents must be used within a StudentProvider");
  }
  return context;
}

export function StudentProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentForDashboard, setSelectedStudentForDashboard] = useState<string | null>(null);

  const updateStudent = useCallback((id: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, ...updates } : student
    ));
  }, []);

  const updateStudentData = useCallback((studentId: string, dataType: string, updates: any) => {
    try {
      setStudents(prevStudents => {
        const studentIndex = prevStudents.findIndex(s => s.id === studentId);
        if (studentIndex === -1) {
          console.error('학생을 찾을 수 없습니다:', studentId);
          return prevStudents;
        }

        const student = prevStudents[studentIndex];
        let updatedStudent;

        if (dataType === 'personalData') {
          updatedStudent = {
            ...student,
            personalData: {
              ...student.personalData,
              ...updates
            }
          };
        } else {
          updatedStudent = {
            ...student,
            [dataType]: updates
          };
        }

        const newStudents = [...prevStudents];
        newStudents[studentIndex] = updatedStudent;
        
        return newStudents;
      });
    } catch (error) {
      console.error('학생 데이터 업데이트 실패:', error);
    }
  }, []);

  const removeStudent = useCallback((studentId: string) => {
    setStudents(prev => prev.filter(student => student.id !== studentId));
    toast.success('학생이 삭제되었습니다.');
  }, []);

  const addStudent = useCallback((student: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...student,
      id: `student-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    setStudents(prev => [...prev, newStudent]);
    toast.success(`${newStudent.name} 학생이 추가되었습니다.`);
  }, []);

  const addStudentsBatch = useCallback((students: Omit<Student, 'id'>[]) => {
    const newStudents: Student[] = students.map(student => ({
      ...student,
      id: `student-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }));
    setStudents(prev => [...prev, ...newStudents]);
    toast.success(`${newStudents.length}명의 학생이 추가되었습니다.`);
  }, []);

  const purchaseItem = useCallback((studentId: string, itemId: string, itemType: 'avatar' | 'coupon', price: number, currency: 'meso' | 'diamond'): boolean => {
    try {
      let purchaseSuccess = false;
      
      setStudents(prevStudents => {
        const studentIndex = prevStudents.findIndex(s => s.id === studentId);
        if (studentIndex === -1) {
          toast.error('학생을 찾을 수 없습니다.');
          return prevStudents;
        }

        const student = prevStudents[studentIndex];

        // 이미 보유하고 있는지 확인
        if (student.personalData.ownedCharacterItems?.includes(itemId)) {
          toast.error('이미 보유하고 있는 아이템입니다.');
          return prevStudents;
        }

        // 구매 가능한지 확인
        const currentMeso = student.personalData?.wallet?.meso || student.meso || 0;
        const currentDiamond = student.personalData?.wallet?.diamond || student.diamond || 0;
        const canAfford = currency === 'meso' ? currentMeso >= price : currentDiamond >= price;
        
        if (!canAfford) {
          toast.error(`${currency === 'meso' ? '메소' : '다이아'}가 부족합니다.`);
          return prevStudents;
        }

        // 구매 처리
        const updatedWallet = {
          ...student.personalData.wallet,
          meso: currency === 'meso' ? currentMeso - price : currentMeso,
          diamond: currency === 'diamond' ? currentDiamond - price : currentDiamond
        };
        
        const updatedStudent = {
          ...student,
          meso: updatedWallet.meso,
          diamond: updatedWallet.diamond,
          personalData: {
            ...student.personalData,
            wallet: updatedWallet,
            ownedCharacterItems: [...(student.personalData.ownedCharacterItems || []), itemId]
          }
        };

        const newStudents = [...prevStudents];
        newStudents[studentIndex] = updatedStudent;
        
        purchaseSuccess = true;
        toast.success('아이템을 구매했습니다!');
        return newStudents;
      });
      
      return purchaseSuccess;
    } catch (error) {
      console.error('아이템 구매 실패:', error);
      toast.error('아이템 구매 중 오류가 발생했습니다.');
      return false;
    }
  }, []);

  const value: StudentContextType = {
    students,
    setStudents,
    selectedStudentForDashboard,
    setSelectedStudentForDashboard,
    updateStudent,
    updateStudentData,
    removeStudent,
    addStudent,
    addStudentsBatch,
    purchaseItem,
  };

  return (
    <StudentContext.Provider value={value}>
      {children}
    </StudentContext.Provider>
  );
}