// 🚨 응급 레벨업 다이아 지급 수정 도구
import { toast } from 'sonner@2.0.3';

interface Student {
  id: string;
  name: string;
  level: number;
  experience: number;
  diamond: number;
  personalData: {
    wallet?: {
      diamond: number;
    };
    levelUpHistory?: Array<{
      level: number;
      timestamp: number;
      diamondAwarded: number;
    }>;
  };
}

/**
 * 현재 경험치와 레벨이 맞지 않는 학생들의 다이아를 보정
 */
export function fixMissingLevelUpDiamonds(
  students: Student[],
  updateStudentCallback: (studentId: string, updates: Partial<Student>) => void
): { fixedCount: number; totalDiamondsAdded: number } {
  let fixedCount = 0;
  let totalDiamondsAdded = 0;

  console.log('🔧 레벨업 다이아 지급 누락 수정 시작...');

  students.forEach(student => {
    // 현재 경험치로 계산한 예상 레벨
    const expectedLevel = Math.floor(student.experience / 100) + 1;
    const currentLevel = student.level;

    console.log(`👤 ${student.name} 분석:`, {
      현재레벨: currentLevel,
      예상레벨: expectedLevel,
      경험치: student.experience,
      현재다이아: student.diamond
    });

    // 레벨이 낮게 설정되어 있다면 수정
    if (expectedLevel > currentLevel) {
      const missedLevels = expectedLevel - currentLevel;
      const missedDiamonds = missedLevels * 100;

      console.log(`🚨 ${student.name} 레벨업 누락 발견:`, {
        놓친레벨: missedLevels,
        보정할다이아: missedDiamonds
      });

      const currentDiamond = student.personalData?.wallet?.diamond || student.diamond || 0;
      const newDiamondAmount = currentDiamond + missedDiamonds;

      const updates: Partial<Student> = {
        level: expectedLevel,
        diamond: newDiamondAmount,
        personalData: {
          ...student.personalData,
          wallet: {
            ...student.personalData?.wallet,
            diamond: newDiamondAmount
          },
          levelUpHistory: [
            ...(student.personalData?.levelUpHistory || []),
            {
              level: expectedLevel,
              timestamp: Date.now(),
              diamondAwarded: missedDiamonds
            }
          ]
        }
      };

      updateStudentCallback(student.id, updates);
      
      fixedCount++;
      totalDiamondsAdded += missedDiamonds;

      toast.success(`🔧 레벨업 보정 완료!`, {
        description: `${student.name}님: 레벨 ${currentLevel}→${expectedLevel}, 다이아 +${missedDiamonds}개`,
        duration: 4000
      });
    }
  });

  if (fixedCount > 0) {
    toast.success(`✅ 레벨업 다이아 지급 보정 완료!`, {
      description: `${fixedCount}명의 학생에게 총 ${totalDiamondsAdded}개 다이아 지급`,
      duration: 6000
    });
  } else {
    toast.info('✨ 모든 학생의 레벨과 다이아가 정상입니다!');
  }

  console.log('🔧 레벨업 다이아 지급 수정 완료:', {
    수정된학생수: fixedCount,
    추가된총다이아: totalDiamondsAdded
  });

  return { fixedCount, totalDiamondsAdded };
}

/**
 * 특정 학생의 레벨업 다이아를 강제로 지급
 */
export function forceAwardLevelUpDiamonds(
  student: Student,
  targetLevel: number,
  updateStudentCallback: (studentId: string, updates: Partial<Student>) => void
): boolean {
  if (targetLevel <= student.level) {
    console.warn(`⚠️ 목표 레벨(${targetLevel})이 현재 레벨(${student.level})보다 낮습니다.`);
    return false;
  }

  const levelsToAdd = targetLevel - student.level;
  const diamondsToAdd = levelsToAdd * 100;
  const currentDiamond = student.personalData?.wallet?.diamond || student.diamond || 0;
  const newDiamondAmount = currentDiamond + diamondsToAdd;

  console.log(`💎 ${student.name}에게 강제 다이아 지급:`, {
    현재레벨: student.level,
    목표레벨: targetLevel,
    레벨상승: levelsToAdd,
    지급다이아: diamondsToAdd,
    최종다이아: newDiamondAmount
  });

  const updates: Partial<Student> = {
    level: targetLevel,
    diamond: newDiamondAmount,
    personalData: {
      ...student.personalData,
      wallet: {
        ...student.personalData?.wallet,
        diamond: newDiamondAmount
      },
      levelUpHistory: [
        ...(student.personalData?.levelUpHistory || []),
        {
          level: targetLevel,
          timestamp: Date.now(),
          diamondAwarded: diamondsToAdd
        }
      ]
    }
  };

  updateStudentCallback(student.id, updates);

  toast.success(`💎 강제 다이아 지급 완료!`, {
    description: `${student.name}님: 레벨 ${student.level}→${targetLevel}, 다이아 +${diamondsToAdd}개`,
    duration: 4000
  });

  return true;
}

/**
 * 모든 학생의 경험치와 레벨을 동기화하고 다이아 지급
 */
export function syncAllStudentLevelsAndDiamonds(
  students: Student[],
  updateStudentCallback: (studentId: string, updates: Partial<Student>) => void
): void {
  console.log('🔄 모든 학생 레벨-경험치-다이아 동기화 시작...');
  
  let totalFixed = 0;
  let totalDiamondsAwarded = 0;

  students.forEach(student => {
    const currentExp = student.experience || 0;
    const currentLevel = student.level || 1;
    const currentDiamond = student.personalData?.wallet?.diamond || student.diamond || 0;

    // 경험치 기반 정확한 레벨 계산
    const correctLevel = Math.floor(currentExp / 100) + 1;
    const correctExpInLevel = currentExp % 100;
    const expToNext = 100 - correctExpInLevel;

    if (correctLevel !== currentLevel) {
      const levelDiff = correctLevel - currentLevel;
      const diamondBonus = levelDiff > 0 ? levelDiff * 100 : 0;
      const newDiamondAmount = currentDiamond + diamondBonus;

      console.log(`🔧 ${student.name} 동기화:`, {
        이전: { 레벨: currentLevel, 경험치: currentExp, 다이아: currentDiamond },
        수정: { 레벨: correctLevel, 다음까지: expToNext, 다이아: newDiamondAmount },
        보너스다이아: diamondBonus
      });

      const updates: Partial<Student> = {
        level: correctLevel,
        experience: currentExp,
        experienceToNext: expToNext,
        diamond: newDiamondAmount,
        personalData: {
          ...student.personalData,
          wallet: {
            ...student.personalData?.wallet,
            diamond: newDiamondAmount,
            experience: currentExp
          },
          level: correctLevel,
          experience: currentExp,
          experienceToNext: expToNext
        }
      };

      updateStudentCallback(student.id, updates);
      
      totalFixed++;
      totalDiamondsAwarded += diamondBonus;

      if (diamondBonus > 0) {
        toast.success(`✅ ${student.name} 동기화 완료!`, {
          description: `레벨 ${currentLevel}→${correctLevel}, 다이아 +${diamondBonus}개`,
          duration: 3000
        });
      }
    }
  });

  if (totalFixed > 0) {
    toast.success(`🎉 전체 동기화 완료!`, {
      description: `${totalFixed}명 동기화, 총 ${totalDiamondsAwarded}개 다이아 지급`,
      duration: 5000
    });
  } else {
    toast.info('✨ 모든 학생이 이미 동기화되어 있습니다!');
  }

  console.log('✅ 전체 동기화 완료:', {
    수정된학생: totalFixed,
    지급된다이아: totalDiamondsAwarded
  });
}