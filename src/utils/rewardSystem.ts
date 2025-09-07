// 🎯 보상 시스템 유틸리티 - 학생 활동 달성 완료 시 보상 지급
import { toast } from 'sonner@2.0.3';
import { trackStudentLevelUp } from './levelUpTracker';

export interface RewardData {
  expReward: number;
  mesoReward: number;
  diamondReward: number;
  message?: string;
  type?: 'mission' | 'praiseCard' | 'title' | 'submission';
}

export interface Student {
  id: string;
  name: string;
  level: number;
  experience: number;
  experienceToNext: number;
  meso: number;
  diamond: number;
  personalData: {
    wallet?: {
      meso: number;
      diamond: number;
      experience: number;
    };
    [key: string]: any;
  };
  abilities: {
    intelligence: number;
    diligence: number;
    creativity: number;
    character: number;
    fitness: number;
    communication: number;
  };
}

/**
 * 경험치 레벨 계산 함수 - 수정된 100당 1레벨 시스템 (경험치 리셋)
 */
export function calculateLevelFromExp(experience: number): { level: number; experienceToNext: number; currentLevelExp: number } {
  console.log('📊 레벨 계산 시작:', { 입력경험치: experience });
  
  // 레벨 계산: 경험치 100당 1레벨
  const level = Math.floor(experience / 100) + 1;
  
  // 현재 레벨에서의 경험치 (0-99 사이)
  const currentLevelExp = experience % 100;
  
  // 다음 레벨까지 필요한 경험치
  const experienceToNext = 100 - currentLevelExp;
  
  const result = { level, experienceToNext, currentLevelExp };
  
  console.log('📊 레벨 계산 결과:', {
    계산된레벨: level,
    현재레벨경험치: currentLevelExp,
    다음레벨까지남은경험치: experienceToNext,
    현재레벨진행도: `${currentLevelExp}/100`
  });
  
  return result;
}

/**
 * 레벨업 체크 및 처리
 */
export function checkLevelUp(oldLevel: number, newLevel: number, studentName: string): boolean {
  if (newLevel > oldLevel) {
    const levelsGained = newLevel - oldLevel;
    toast.success(`🎉 ${studentName}님이 레벨업! Lv.${oldLevel} → Lv.${newLevel}`, {
      duration: 4000,
      description: levelsGained > 1 ? `무려 ${levelsGained}레벨 상승!` : '축하합니다!'
    });
    return true;
  }
  return false;
}

/**
 * 학생에게 보상 지급 및 레벨업 처리
 */
export function awardRewards(
  student: Student, 
  rewards: RewardData,
  updateStudentCallback: (id: string, updates: Partial<Student>) => void
): void {
  try {
    console.log('🎁 보상 지급 시작:', {
      studentName: student.name,
      현재경험치: student.experience,
      현재레벨: student.level,
      현재메소: student.meso,
      현재다이아: student.diamond,
      지급보상: rewards
    });

    // 현재 값들 계산
    const currentExp = student.experience || 0;
    const currentMeso = student.personalData?.wallet?.meso || student.meso || 0;
    const currentDiamond = student.personalData?.wallet?.diamond || student.diamond || 0;
    const oldLevel = student.level || 1;

    console.log('💰 현재 학생 상태:', {
      이름: student.name,
      현재경험치: currentExp,
      현재메소: currentMeso,
      현재다이아: currentDiamond,
      현재레벨: oldLevel
    });

    // 새로운 값들 계산
    const newExp = currentExp + (rewards.expReward || 0);
    const newMeso = currentMeso + (rewards.mesoReward || 0);
    const newDiamond = currentDiamond + (rewards.diamondReward || 0);

    console.log('➡️ 보상 적용 후 계산된 값:', {
      새경험치: newExp,
      새메소: newMeso,
      새다이아: newDiamond,
      경험치증가량: rewards.expReward,
      메소증가량: rewards.mesoReward,
      다이아증가량: rewards.diamondReward
    });

    // 레벨 계산
    const { level: newLevel, experienceToNext, currentLevelExp } = calculateLevelFromExp(newExp);

    // 능력치 상승 계산 (레벨업 시)
    const levelsGained = newLevel - oldLevel;
    const newAbilities = { ...student.abilities };
    
    // 레벨업 보너스 다이아 계산
    let levelUpDiamondBonus = 0;
    if (levelsGained > 0) {
      // 레벨당 능력치 +1씩 증가 (랜덤하게 분배)
      const abilityKeys = Object.keys(newAbilities) as (keyof typeof newAbilities)[];
      for (let i = 0; i < levelsGained; i++) {
        const randomAbility = abilityKeys[Math.floor(Math.random() * abilityKeys.length)];
        newAbilities[randomAbility] += 1;
      }
      
      // ✨ 레벨업마다 다이아 100개 확실하게 지급 ✨
      levelUpDiamondBonus = levelsGained * 100;
      console.log(`🎉✨ 레벨업 다이아 보너스 지급!`, {
        levelsGained,
        levelUpDiamondBonus,
        이전다이아: newDiamond,
        최종다이아: newDiamond + levelUpDiamondBonus,
        레벨변화: `${oldLevel} → ${newLevel}`
      });
      
      // 레벨업 추적 시스템에 기록
      trackStudentLevelUp(
        student.id,
        student.name,
        oldLevel,
        newLevel,
        levelUpDiamondBonus,
        rewards.expReward || 0
      );

      // 레벨업 알림
      toast.success(`🎉 레벨업! ${student.name}님이 ${oldLevel} → ${newLevel} 레벨업! 💎 +${levelUpDiamondBonus} 다이아 보너스!`, {
        duration: 5000,
        description: `축하합니다! 레벨업 보너스로 ${levelUpDiamondBonus}개의 다이아를 받았습니다!`
      });
    }

    // 최종 다이아 계산 (기존 보상 + 레벨업 보너스)
    const finalDiamond = newDiamond + levelUpDiamondBonus;
    
    console.log('💎 다이아 계산 확인:', {
      기존다이아: student.diamond || 0,
      보상다이아: rewards.diamondReward,
      새로운다이아: newDiamond,
      레벨업보너스: levelUpDiamondBonus,
      최종다이아: finalDiamond,
      레벨업여부: levelsGained > 0
    });

    // 학생 데이터 업데이트 - 모든 경험치 관련 필드 동기화
    const updatedStudent: Partial<Student> = {
      level: newLevel,
      experience: newExp,
      experienceToNext: experienceToNext,
      meso: newMeso,
      diamond: finalDiamond,
      abilities: newAbilities,
      personalData: {
        ...student.personalData,
        wallet: {
          ...student.personalData?.wallet,
          meso: newMeso,
          diamond: finalDiamond,
          experience: newExp
        },
        // 개인 데이터에도 레벨 정보 동기화
        level: newLevel,
        experience: newExp,
        experienceToNext: experienceToNext
      }
    };

    console.log('💾 업데이트할 학생 데이터:', {
      학생ID: student.id,
      업데이트데이터: updatedStudent
    });

    // 콜백으로 학생 데이터 업데이트
    updateStudentCallback(student.id, updatedStudent);

    // 성공 메시지 표시
    const rewardMessages = [];
    if (rewards.expReward > 0) rewardMessages.push(`+${rewards.expReward} EXP`);
    if (rewards.mesoReward > 0) rewardMessages.push(`+${rewards.mesoReward} 메소`);
    if (rewards.diamondReward > 0) rewardMessages.push(`+${rewards.diamondReward} 다이아`);
    if (levelUpDiamondBonus > 0) rewardMessages.push(`+${levelUpDiamondBonus} 다이아 (레벨업 보너스)`);

    const mainMessage = `🎁 ${student.name}님에게 보상 지급!`;
    const description = rewardMessages.join(', ') + (rewards.message ? ` | ${rewards.message}` : '');

    toast.success(mainMessage, {
      description: description,
      duration: 3000
    });

    // 레벨업 체크 및 알림
    const didLevelUp = checkLevelUp(oldLevel, newLevel, student.name);
    
    // 레벨업 보너스 다이아 별도 알림
    if (levelUpDiamondBonus > 0) {
      setTimeout(() => {
        toast.success(`💎 레벨업 보너스 지급 완료!`, {
          description: `🎉 ${student.name}님이 ${levelsGained}레벨 상승으로 다이아 ${levelUpDiamondBonus}개를 획득했습니다!`,
          duration: 6000
        });
        
        // 추가 확인 로그
        console.log('💎✅ 레벨업 다이아 지급 확인:', {
          학생이름: student.name,
          레벨상승: `${oldLevel} → ${newLevel}`,
          지급다이아: levelUpDiamondBonus,
          최종다이아잔액: finalDiamond
        });
      }, 1000);
    }

    // 최종 상태 확인 로그
    console.log('✅ 보상 지급 완료 - 최종 확인:', {
      studentName: student.name,
      studentId: student.id,
      이전상태: {
        레벨: oldLevel,
        경험치: currentExp,
        메소: currentMeso,
        다이아: currentDiamond
      },
      새상태: {
        레벨: newLevel,
        경험치: newExp,
        메소: newMeso,
        다이아: finalDiamond
      },
      변화량: {
        레벨상승: levelsGained,
        경험치증가: newExp - currentExp,
        메소증가: newMeso - currentMeso,
        다이아증가: finalDiamond - currentDiamond,
        레벨업보너스다이아: levelUpDiamondBonus
      },
      검증: {
        레벨업했는가: levelsGained > 0,
        다이아보너스받았는가: levelUpDiamondBonus > 0,
        예상다이아: currentDiamond + (rewards.diamondReward || 0) + levelUpDiamondBonus,
        실제다이아: finalDiamond,
        다이아계산일치: finalDiamond === (currentDiamond + (rewards.diamondReward || 0) + levelUpDiamondBonus)
      }
    });

  } catch (error) {
    console.error('❌ 보상 지급 중 오류:', error);
    toast.error(`보상 지급 중 오류가 발생했습니다: ${error.message}`);
  }
}

/**
 * 미션 타입별 기본 보상 계산
 */
export function calculateMissionRewards(
  missionType: 'completion' | 'graded' | 'stepwise',
  gradeLevel?: 'high' | 'medium' | 'low',
  baseExpReward: number = 20,
  baseMesoReward: number = 5,
  baseDiamondReward: number = 0
): RewardData {
  let multiplier = 1;
  let bonusMessage = '';

  console.log('🧮 미션 보상 계산:', {
    미션타입: missionType,
    등급: gradeLevel,
    기본경험치: baseExpReward,
    기본메소: baseMesoReward,
    기본다이아: baseDiamondReward
  });

  if (missionType === 'graded' && gradeLevel) {
    switch (gradeLevel) {
      case 'high':
        multiplier = 1.5;
        bonusMessage = '상급 달성 보너스!';
        break;
      case 'medium':
        multiplier = 1.2;
        bonusMessage = '중급 달성 보너스!';
        break;
      case 'low':
        multiplier = 1.0;
        bonusMessage = '기본 보상';
        break;
    }
  }

  const finalRewards = {
    expReward: Math.round(baseExpReward * multiplier),
    mesoReward: Math.round(baseMesoReward * multiplier),
    diamondReward: baseDiamondReward,
    message: bonusMessage,
    type: 'mission' as const
  };

  console.log('✅ 계산된 최종 보상:', {
    배수: multiplier,
    최종경험치: finalRewards.expReward,
    최종메소: finalRewards.mesoReward,
    최종다이아: finalRewards.diamondReward,
    메시지: bonusMessage
  });

  return finalRewards;
}

/**
 * 칭찬카드 희귀도별 보상 계산
 */
export function calculatePraiseCardRewards(rarity: 'bronze' | 'silver' | 'gold' | 'diamond'): RewardData {
  const rewardMap = {
    bronze: { exp: 15, meso: 3, diamond: 0, message: '브론즈 칭찬카드 보상' },
    silver: { exp: 25, meso: 8, diamond: 1, message: '실버 칭찬카드 보상' },
    gold: { exp: 40, meso: 15, diamond: 2, message: '골드 칭찬카드 보상' },
    diamond: { exp: 60, meso: 25, diamond: 5, message: '다이아몬드 칭찬카드 보상' }
  };

  const reward = rewardMap[rarity] || rewardMap.bronze;
  
  return {
    expReward: reward.exp,
    mesoReward: reward.meso,
    diamondReward: reward.diamond,
    message: reward.message,
    type: 'praiseCard'
  };
}

/**
 * 칭호 획득 보상 계산
 */
export function calculateTitleRewards(titleRarity: 'common' | 'rare' | 'epic' | 'legendary'): RewardData {
  const rewardMap = {
    common: { exp: 30, meso: 10, diamond: 1, message: '일반 칭호 획득!' },
    rare: { exp: 50, meso: 20, diamond: 3, message: '희귀 칭호 획득!' },
    epic: { exp: 80, meso: 35, diamond: 5, message: '에픽 칭호 획득!' },
    legendary: { exp: 120, meso: 50, diamond: 10, message: '전설 칭호 획득!' }
  };

  const reward = rewardMap[titleRarity] || rewardMap.common;
  
  return {
    expReward: reward.exp,
    mesoReward: reward.meso,
    diamondReward: reward.diamond,
    message: reward.message,
    type: 'title'
  };
}

/**
 * 제출 미션 보상 계산
 */
export function calculateSubmissionRewards(
  submissionQuality: 'excellent' | 'good' | 'satisfactory' | 'basic' = 'basic'
): RewardData {
  const rewardMap = {
    excellent: { exp: 50, meso: 15, diamond: 2, message: '최우수 제출!' },
    good: { exp: 35, meso: 10, diamond: 1, message: '우수한 제출!' },
    satisfactory: { exp: 25, meso: 8, diamond: 0, message: '만족스러운 제출!' },
    basic: { exp: 20, meso: 5, diamond: 0, message: '제출 완료!' }
  };

  const reward = rewardMap[submissionQuality];
  
  return {
    expReward: reward.exp,
    mesoReward: reward.meso,
    diamondReward: reward.diamond,
    message: reward.message,
    type: 'submission'
  };
}

/**
 * 연속 완료 보너스 계산
 */
export function calculateStreakBonus(streakCount: number): RewardData {
  if (streakCount < 3) {
    return { expReward: 0, mesoReward: 0, diamondReward: 0 };
  }

  const bonusExp = Math.min(streakCount * 5, 50); // 최대 50 경험치
  const bonusMeso = Math.min(streakCount * 2, 20); // 최대 20 메소
  const bonusDiamond = streakCount >= 7 ? Math.floor(streakCount / 7) : 0; // 7회마다 다이아 1개

  return {
    expReward: bonusExp,
    mesoReward: bonusMeso,
    diamondReward: bonusDiamond,
    message: `${streakCount}회 연속 완료 보너스!`,
    type: 'mission'
  };
}