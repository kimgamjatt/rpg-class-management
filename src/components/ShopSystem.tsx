// 상점 시스템과 인벤토리 관리를 위한 유틸리티 함수들
import { Student, CharacterEquipment } from './ClassContext';
import { toast } from 'sonner@2.0.3';

// 상점 구매 함수
export const purchaseItem = (
  students: Student[],
  setStudents: (students: Student[]) => void,
  studentId: string,
  itemId: string,
  itemType: 'avatar' | 'coupon',
  price: number,
  currency: 'meso' | 'diamond'
): boolean => {
  const student = students.find(s => s.id === studentId);
  if (!student) {
    toast.error('학생을 찾을 수 없습니다.');
    return false;
  }

  // 화폐 확인
  const currentAmount = currency === 'meso' ? student.meso : student.diamond;
  if (currentAmount < price) {
    toast.error(`${currency === 'meso' ? '메소' : '다이아'}가 부족합니다!`);
    return false;
  }

  // 이미 소유하고 있는지 확인
  const ownedItems = itemType === 'avatar' 
    ? student.personalData.ownedCharacterItems 
    : student.personalData.ownedCoupons;
  
  if (ownedItems.includes(itemId)) {
    toast.error('이미 소유하고 있는 아이템입니다.');
    return false;
  }

  // 구매 처리
  const updatedStudents = students.map(s => {
    if (s.id === studentId) {
      const updatedStudent = { ...s };
      
      // 화폐 차감
      if (currency === 'meso') {
        updatedStudent.meso -= price;
      } else {
        updatedStudent.diamond -= price;
      }

      // 아이템 추가
      if (itemType === 'avatar') {
        updatedStudent.personalData = {
          ...updatedStudent.personalData,
          ownedCharacterItems: [...updatedStudent.personalData.ownedCharacterItems, itemId]
        };
      } else {
        updatedStudent.personalData = {
          ...updatedStudent.personalData,
          ownedCoupons: [...updatedStudent.personalData.ownedCoupons, itemId]
        };
      }

      return updatedStudent;
    }
    return s;
  });

  setStudents(updatedStudents);
  toast.success('아이템을 구매했습니다! 🎉');
  return true;
};

// 캐릭터 아이템 착용 함수
export const equipCharacterItem = (
  students: Student[],
  setStudents: (students: Student[]) => void,
  studentId: string,
  itemId: string,
  itemType: string
): void => {
  const student = students.find(s => s.id === studentId);
  if (!student) {
    toast.error('학생을 찾을 수 없습니다.');
    return;
  }

  // 아이템 소유 확인
  if (!student.personalData.ownedCharacterItems.includes(itemId)) {
    toast.error('소유하지 않은 아이템입니다.');
    return;
  }

  const updatedStudents = students.map(s => {
    if (s.id === studentId) {
      const updatedEquipment = { ...s.personalData.characterEquipment };
      updatedEquipment[itemType as keyof CharacterEquipment] = itemId;

      return {
        ...s,
        personalData: {
          ...s.personalData,
          characterEquipment: updatedEquipment
        }
      };
    }
    return s;
  });

  setStudents(updatedStudents);
  toast.success('아이템을 착용했습니다! ✨');
};

// 캐릭터 아이템 해제 함수
export const unequipCharacterItem = (
  students: Student[],
  setStudents: (students: Student[]) => void,
  studentId: string,
  itemType: string
): void => {
  const student = students.find(s => s.id === studentId);
  if (!student) {
    toast.error('학생을 찾을 수 없습니다.');
    return;
  }

  const updatedStudents = students.map(s => {
    if (s.id === studentId) {
      const updatedEquipment = { ...s.personalData.characterEquipment };
      delete updatedEquipment[itemType as keyof CharacterEquipment];

      return {
        ...s,
        personalData: {
          ...s.personalData,
          characterEquipment: updatedEquipment
        }
      };
    }
    return s;
  });

  setStudents(updatedStudents);
  toast.success('아이템을 해제했습니다.');
};

// 학생의 캐릭터 장착 정보 가져오기 함수
export const getStudentCharacterEquipment = (
  students: Student[],
  studentId: string
): CharacterEquipment => {
  const student = students.find(s => s.id === studentId);
  if (!student) {
    return {};
  }
  return student.personalData.characterEquipment;
};

// 학생의 캐릭터 장착 정보 업데이트 함수
export const updateStudentCharacterEquipment = (
  students: Student[],
  setStudents: (students: Student[]) => void,
  studentId: string,
  equipment: CharacterEquipment
): void => {
  const updatedStudents = students.map(s => {
    if (s.id === studentId) {
      return {
        ...s,
        personalData: {
          ...s.personalData,
          characterEquipment: equipment
        }
      };
    }
    return s;
  });

  setStudents(updatedStudents);
  toast.success('캐릭터 설정이 저장되었습니다! 💾');
};