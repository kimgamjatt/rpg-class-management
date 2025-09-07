// 🎯 레벨업 추적 및 다이아 지급 확실성 보장 시스템
import { toast } from 'sonner@2.0.3';

interface LevelUpEvent {
  studentId: string;
  studentName: string;
  oldLevel: number;
  newLevel: number;
  timestamp: number;
  diamondAwarded: number;
  expGained: number;
}

class LevelUpTracker {
  private static instance: LevelUpTracker;
  private levelUpHistory: LevelUpEvent[] = [];
  private pendingLevelUps = new Set<string>();

  static getInstance(): LevelUpTracker {
    if (!LevelUpTracker.instance) {
      LevelUpTracker.instance = new LevelUpTracker();
    }
    return LevelUpTracker.instance;
  }

  // 레벨업 추적
  trackLevelUp(event: LevelUpEvent): void {
    const trackingKey = `${event.studentId}-${event.timestamp}`;
    
    // 중복 체크
    if (this.pendingLevelUps.has(trackingKey)) {
      console.warn('🚨 중복 레벨업 방지:', event);
      return;
    }

    this.pendingLevelUps.add(trackingKey);
    this.levelUpHistory.push(event);

    console.log('📊 레벨업 추적 등록:', {
      학생: event.studentName,
      레벨변화: `${event.oldLevel} → ${event.newLevel}`,
      다이아지급: event.diamondAwarded,
      추적키: trackingKey,
      기록수: this.levelUpHistory.length
    });

    // 다이아 지급 검증
    this.verifyDiamondAwarded(event);

    // 5초 후 pending에서 제거
    setTimeout(() => {
      this.pendingLevelUps.delete(trackingKey);
    }, 5000);
  }

  // 다이아 지급 검증
  private verifyDiamondAwarded(event: LevelUpEvent): void {
    const expectedDiamond = (event.newLevel - event.oldLevel) * 100;
    
    if (event.diamondAwarded !== expectedDiamond) {
      console.error('🚨 다이아 지급 오류 감지:', {
        학생: event.studentName,
        예상다이아: expectedDiamond,
        실제다이아: event.diamondAwarded,
        차이: expectedDiamond - event.diamondAwarded
      });

      toast.error(`다이아 지급 오류 감지: ${event.studentName}`, {
        description: `예상 ${expectedDiamond}개, 실제 ${event.diamondAwarded}개`,
        duration: 8000
      });
    } else {
      console.log('✅ 다이아 지급 확인 완료:', {
        학생: event.studentName,
        다이아: event.diamondAwarded,
        레벨상승: event.newLevel - event.oldLevel
      });
    }
  }

  // 최근 레벨업 기록 조회
  getRecentLevelUps(studentId?: string, limit: number = 10): LevelUpEvent[] {
    let filtered = this.levelUpHistory;
    
    if (studentId) {
      filtered = filtered.filter(event => event.studentId === studentId);
    }

    return filtered
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  // 특정 학생의 총 다이아 획득량
  getTotalDiamondsFromLevelUps(studentId: string): number {
    return this.levelUpHistory
      .filter(event => event.studentId === studentId)
      .reduce((total, event) => total + event.diamondAwarded, 0);
  }

  // 레벨업 통계
  getStatistics(): {
    totalLevelUps: number;
    totalDiamondsAwarded: number;
    averageDiamondsPerLevelUp: number;
    uniqueStudents: number;
  } {
    const totalLevelUps = this.levelUpHistory.length;
    const totalDiamondsAwarded = this.levelUpHistory.reduce((sum, event) => sum + event.diamondAwarded, 0);
    const uniqueStudents = new Set(this.levelUpHistory.map(event => event.studentId)).size;

    return {
      totalLevelUps,
      totalDiamondsAwarded,
      averageDiamondsPerLevelUp: totalLevelUps > 0 ? totalDiamondsAwarded / totalLevelUps : 0,
      uniqueStudents
    };
  }

  // 메모리 정리
  clearOldHistory(daysToKeep: number = 7): void {
    const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
    const originalLength = this.levelUpHistory.length;
    
    this.levelUpHistory = this.levelUpHistory.filter(event => event.timestamp > cutoffTime);
    
    const removedCount = originalLength - this.levelUpHistory.length;
    if (removedCount > 0) {
      console.log(`🧹 레벨업 기록 정리: ${removedCount}개 기록 삭제`);
    }
  }
}

// 싱글톤 인스턴스 export
export const levelUpTracker = LevelUpTracker.getInstance();

// 편의 함수들
export function trackStudentLevelUp(
  studentId: string,
  studentName: string,
  oldLevel: number,
  newLevel: number,
  diamondAwarded: number,
  expGained: number
): void {
  levelUpTracker.trackLevelUp({
    studentId,
    studentName,
    oldLevel,
    newLevel,
    timestamp: Date.now(),
    diamondAwarded,
    expGained
  });
}

export function getStudentLevelUpHistory(studentId: string, limit?: number): LevelUpEvent[] {
  return levelUpTracker.getRecentLevelUps(studentId, limit);
}

export function getTotalStudentDiamonds(studentId: string): number {
  return levelUpTracker.getTotalDiamondsFromLevelUps(studentId);
}

export function getLevelUpStatistics() {
  return levelUpTracker.getStatistics();
}