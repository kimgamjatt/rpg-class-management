// 🎁 보상 시스템 통합 함수들 - 미션 완료, 칭찬카드 지급, 칭호 수여 등
import { useCallback } from 'react';
import { useClass } from './ClassContext';
import { awardRewards, calculateMissionRewards, calculatePraiseCardRewards, calculateTitleRewards } from '../utils/rewardSystem';

export function useRewardedFunctions() {
  const { students, updateStudent } = useClass();
  
  console.log('🎁 RewardedFunctions 초기화됨 - updateStudent 함수 확인:', typeof updateStudent);

  // 🎯 미션 완료 처리 (보상 지급)
  const completeMissionWithRewards = useCallback((studentId: string, missionId: string, gradeLevel?: 'high' | 'medium' | 'low') => {
    const student = students.find(s => s.id === studentId);
    if (!student) return false;

    const mission = student.missions.find(m => m.id === missionId);
    if (!mission) return false;

    // 보상 계산 - 미션에 설정된 보상을 그대로 사용
    const baseExpReward = mission.expReward || 0;
    const baseMesoReward = mission.mesoReward || 0;
    const baseDiamondReward = mission.diamondReward || 0;
    
    // 등급별 보너스 적용 (graded 미션인 경우)
    let finalExpReward = baseExpReward;
    let finalMesoReward = baseMesoReward;
    let finalDiamondReward = baseDiamondReward;
    let bonusMessage = '';
    
    if (mission.type === 'graded' && gradeLevel) {
      let bonusMultiplier = 1;
      switch (gradeLevel) {
        case 'high':
          bonusMultiplier = 1.5;
          bonusMessage = '상급 달성 보너스!';
          break;
        case 'medium':
          bonusMultiplier = 1.2;
          bonusMessage = '중급 달성 보너스!';
          break;
        case 'low':
          bonusMultiplier = 1.0;
          bonusMessage = '기본 보상';
          break;
      }
      finalExpReward = Math.round(baseExpReward * bonusMultiplier);
      finalMesoReward = Math.round(baseMesoReward * bonusMultiplier);
    }
    
    const rewards = {
      expReward: finalExpReward,
      mesoReward: finalMesoReward,
      diamondReward: finalDiamondReward,
      message: bonusMessage || '미션 완료!',
      type: 'mission' as const
    };
    
    console.log('🎁 미션 보상 계산 완료:', {
      미션제목: mission.title,
      설정된보상: { exp: baseExpReward, meso: baseMesoReward, diamond: baseDiamondReward },
      최종보상: rewards,
      등급: gradeLevel
    });

    // 미션 완료 상태 업데이트
    const updatedMissions = student.missions.map(m => 
      m.id === missionId 
        ? { 
            ...m, 
            isCompleted: true, 
            completedDate: new Date(),
            gradeLevel: gradeLevel 
          }
        : m
    );

    const updatedStudent = {
      ...student,
      missions: updatedMissions,
      personalData: {
        ...student.personalData,
        missionHistory: [...(student.personalData.missionHistory || []), {
          ...mission,
          isCompleted: true,
          completedDate: new Date(),
          gradeLevel: gradeLevel
        }]
      }
    };

    // 🔥🔥🔥 직접 updateStudent 호출로 레벨업 다이아 자동 지급! (미션완료)
    console.log('🚀 RewardedFunctions 미션완료에서 updateStudent 직접 호출!');
    
    const currentExp = updatedStudent.experience || 0;
    const currentMeso = updatedStudent.personalData?.wallet?.meso || updatedStudent.meso || 0;
    const currentDiamond = updatedStudent.personalData?.wallet?.diamond || updatedStudent.diamond || 0;
    
    const newExp = currentExp + rewards.expReward;
    const newMeso = currentMeso + rewards.mesoReward;
    const newDiamond = currentDiamond + rewards.diamondReward;
    
    updateStudent(studentId, {
      ...updatedStudent,
      experience: newExp,
      meso: newMeso,
      diamond: newDiamond,
      personalData: {
        ...updatedStudent.personalData,
        wallet: {
          ...updatedStudent.personalData?.wallet,
          meso: newMeso,
          diamond: newDiamond,
          experience: newExp
        }
      }
    });
    
    return true;
  }, [students, updateStudent]);

  // 💖 칭찬카드 지급 (보상 지급)
  const givePraiseCardWithRewards = useCallback((studentId: string, praiseCard: any) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return false;

    // 보상 계산 - 칭찬카드에 개별 설정된 보상이 있으면 우선 사용
    const rewards = (praiseCard.expReward || praiseCard.mesoReward || praiseCard.diamondReward) ? {
      expReward: praiseCard.expReward || 0,
      mesoReward: praiseCard.mesoReward || 0,
      diamondReward: praiseCard.diamondReward || 0,
      message: `${praiseCard.title || '칭찬카드'} 받기 보상!`,
      type: 'praiseCard' as const
    } : calculatePraiseCardRewards(praiseCard.rarity || 'bronze');
    
    console.log('💖 칭찬카드 보상 계산:', {
      칭찬카드제목: praiseCard.title,
      희귀도: praiseCard.rarity,
      계산된보상: rewards
    });

    // 칭찬카드를 학생 개인 데이터에 추가
    const updatedPraiseCards = [...(student.personalData.praiseCards || []), {
      ...praiseCard,
      id: `praise-card-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      receivedDate: new Date(),
      givenBy: praiseCard.givenBy || '선생님'
    }];

    const updatedStudent = {
      ...student,
      personalData: {
        ...student.personalData,
        praiseCards: updatedPraiseCards
      }
    };

    // 🔥🔥🔥 칭찬카드 - 직접 updateStudent 호출!
    console.log('🚀 칭찬카드에서 updateStudent 직접 호출!');
    
    const currentExp = updatedStudent.experience || 0;
    const currentMeso = updatedStudent.personalData?.wallet?.meso || updatedStudent.meso || 0;
    const currentDiamond = updatedStudent.personalData?.wallet?.diamond || updatedStudent.diamond || 0;
    
    const newExp = currentExp + rewards.expReward;
    const newMeso = currentMeso + rewards.mesoReward;
    const newDiamond = currentDiamond + rewards.diamondReward;
    
    updateStudent(studentId, {
      ...updatedStudent,
      experience: newExp,
      meso: newMeso,
      diamond: newDiamond,
      personalData: {
        ...updatedStudent.personalData,
        wallet: {
          ...updatedStudent.personalData?.wallet,
          meso: newMeso,
          diamond: newDiamond,
          experience: newExp
        }
      }
    });
    
    return true;
  }, [students, updateStudent]);

  // 🏆 칭호 수여 (보상 지급)
  const awardTitleWithRewards = useCallback((studentId: string, title: any) => {
    const student = students.find(s => s.id === studentId);
    if (!student) {
      console.error('👑 학생을 찾을 수 없습니다:', studentId);
      return false;
    }

    console.log('👑 칭호 지급 시작:', {
      studentId,
      studentName: student.name,
      titleId: title.id,
      titleName: title.name,
      titleExpReward: title.expReward,
      titleMesoReward: title.mesoReward,
      titleRarity: title.rarity
    });

    // 이미 보유하고 있는지 확인 (titleId로 비교)
    const alreadyHasTitle = student.personalData?.titles?.some(t => t.titleId === title.id);
    if (alreadyHasTitle) {
      console.warn('👑 이미 보유한 칭호:', title.name);
      return false;
    }

    // 보상 계산 - 칭호에 개별 설정된 보상이 있으면 우선 사용
    const hasIndividualRewards = title.expReward || title.mesoReward || title.diamondReward;
    
    const rewards = hasIndividualRewards ? {
      expReward: title.expReward || 0,
      mesoReward: title.mesoReward || 0, 
      diamondReward: title.diamondReward || 0,
      message: `${title.name} 칭호 획득 보상!`,
      type: 'title' as const
    } : calculateTitleRewards(title.rarity || 'common');

    console.log('👑 칭호 보상 계산:', {
      개별보상설정여부: hasIndividualRewards,
      최종보상: rewards,
      희귀도기본보상: !hasIndividualRewards ? calculateTitleRewards(title.rarity || 'common') : null
    });

    // 칭호를 학생 개인 데이터에 추가 (올바른 구조로)
    const updatedTitles = [...(student.personalData?.titles || []), {
      titleId: title.id,  // titleId로 저장
      title: title,       // title 객체 전체 저장
      awardedDate: new Date(),
      reason: '수동 지급',
      isEquipped: (student.personalData?.titles?.length || 0) === 0 // 첫 번째 칭호는 자동 장착
    }];

    const updatedStudent = {
      ...student,
      personalData: {
        ...student.personalData,
        titles: updatedTitles,
        equippedTitleId: (student.personalData?.titles?.length || 0) === 0 ? title.id : student.personalData?.equippedTitleId
      }
    };

    console.log('👑 학생 데이터 업데이트 전:', {
      기존칭호수: student.personalData?.titles?.length || 0,
      새로운칭호수: updatedTitles.length,
      칭호ID: title.id
    });

    // 🔥🔥🔥 칭호 - 직접 updateStudent 호출!
    console.log('🚀 칭호에서 updateStudent 직접 호출!');
    
    const currentExp = updatedStudent.experience || 0;
    const currentMeso = updatedStudent.personalData?.wallet?.meso || updatedStudent.meso || 0;
    const currentDiamond = updatedStudent.personalData?.wallet?.diamond || updatedStudent.diamond || 0;
    
    const newExp = currentExp + rewards.expReward;
    const newMeso = currentMeso + rewards.mesoReward;
    const newDiamond = currentDiamond + rewards.diamondReward;
    
    updateStudent(studentId, {
      ...updatedStudent,
      experience: newExp,
      meso: newMeso,
      diamond: newDiamond,
      personalData: {
        ...updatedStudent.personalData,
        wallet: {
          ...updatedStudent.personalData?.wallet,
          meso: newMeso,
          diamond: newDiamond,
          experience: newExp
        }
      }
    });
    
    console.log('👑 칭호 지급 및 보상 완료');
    return true;
  }, [students, updateStudent]);

  // 🎉 반복 미션 완료 처리
  const completeRepeatableMissionWithRewards = useCallback((studentId: string, missionId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return false;

    const mission = student.missions.find(m => m.id === missionId);
    if (!mission || !mission.isRepeatable) return false;

    // 완료 횟수 증가
    const newCompletionCount = (mission.completionCount || 0) + 1;

    // 보상 계산 (반복 횟수에 따른 보너스 포함)
    const baseRewards = calculateMissionRewards(
      mission.type,
      undefined,
      mission.expReward,
      mission.mesoReward || 0,
      mission.diamondReward || 0
    );

    // 연속 완료 보너스 (3회 이상부터)
    const bonusMultiplier = newCompletionCount >= 10 ? 2 : newCompletionCount >= 5 ? 1.5 : 1;
    const finalRewards = {
      ...baseRewards,
      expReward: Math.round(baseRewards.expReward * bonusMultiplier),
      mesoReward: Math.round(baseRewards.mesoReward * bonusMultiplier),
      message: newCompletionCount >= 5 ? `${newCompletionCount}회 연속 완료 보너스! (${Math.round((bonusMultiplier - 1) * 100)}% 추가)` : baseRewards.message
    };

    // 미션 상태 업데이트
    const updatedMissions = student.missions.map(m => 
      m.id === missionId 
        ? { 
            ...m, 
            completionCount: newCompletionCount,
            completedDate: new Date()
          }
        : m
    );

    const updatedStudent = {
      ...student,
      missions: updatedMissions
    };

    // 🔥🔥🔥 반복 미션 - 직접 updateStudent 호출!
    console.log('🚀 반복 미션에서 updateStudent 직접 호출!');
    
    const currentExp = updatedStudent.experience || 0;
    const currentMeso = updatedStudent.personalData?.wallet?.meso || updatedStudent.meso || 0;
    const currentDiamond = updatedStudent.personalData?.wallet?.diamond || updatedStudent.diamond || 0;
    
    const newExp = currentExp + finalRewards.expReward;
    const newMeso = currentMeso + finalRewards.mesoReward;
    const newDiamond = currentDiamond + finalRewards.diamondReward;
    
    updateStudent(studentId, {
      ...updatedStudent,
      experience: newExp,
      meso: newMeso,
      diamond: newDiamond,
      personalData: {
        ...updatedStudent.personalData,
        wallet: {
          ...updatedStudent.personalData?.wallet,
          meso: newMeso,
          diamond: newDiamond,
          experience: newExp
        }
      }
    });
    
    return true;
  }, [students, updateStudent]);

  // 📚 제출 미션 완료 처리
  const completeSubmissionWithRewards = useCallback((
    studentId: string, 
    submissionData: any, 
    quality: 'excellent' | 'good' | 'satisfactory' | 'basic' = 'basic'
  ) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return false;

    // 보상 계산
    const rewards = {
      expReward: quality === 'excellent' ? 50 : quality === 'good' ? 35 : quality === 'satisfactory' ? 25 : 20,
      mesoReward: quality === 'excellent' ? 15 : quality === 'good' ? 10 : quality === 'satisfactory' ? 8 : 5,
      diamondReward: quality === 'excellent' ? 2 : quality === 'good' ? 1 : 0,
      message: `${quality === 'excellent' ? '최우수' : quality === 'good' ? '우수한' : quality === 'satisfactory' ? '만족스러운' : '기본'} 제출 완료!`,
      type: 'submission' as const
    };

    // 제출 기록 추가
    const newSubmission = {
      ...submissionData,
      id: `submission-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      submittedDate: new Date(),
      quality: quality
    };

    const updatedSubmissionHistory = [...(student.personalData.submissionHistory || []), newSubmission];

    const updatedStudent = {
      ...student,
      personalData: {
        ...student.personalData,
        submissionHistory: updatedSubmissionHistory
      }
    };

    // 보상 지급
    awardRewards(updatedStudent, rewards, updateStudent);
    
    return true;
  }, [students, updateStudent]);

  return {
    completeMissionWithRewards,
    givePraiseCardWithRewards,
    awardTitleWithRewards,
    completeRepeatableMissionWithRewards,
    completeSubmissionWithRewards
  };
}