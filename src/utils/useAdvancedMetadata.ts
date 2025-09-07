import { useEffect, useRef } from 'react';

interface AdvancedMetadataOptions {
  enableRealTimeUpdates?: boolean;
  updateInterval?: number; // milliseconds
  enableBrowserNotifications?: boolean;
  enableFavicon?: boolean;
  enableProgressInTitle?: boolean;
}

export const useAdvancedMetadata = (
  student: any, 
  options: AdvancedMetadataOptions = {}
) => {
  const {
    enableRealTimeUpdates = true,
    updateInterval = 30000, // 30초마다 업데이트
    enableBrowserNotifications = false,
    enableFavicon = true,
    enableProgressInTitle = true
  } = options;

  const originalTitle = useRef<string>('');
  const originalFavicon = useRef<string>('');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // 원본 정보 백업
    originalTitle.current = document.title;
    const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
    if (favicon) {
      originalFavicon.current = favicon.href;
    }

    return () => {
      // 정리 작업
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      // 원본 복원은 하지 않음 (페이지 이탈 시 새로운 페이지가 설정할 것)
    };
  }, []);

  // 동적 파비콘 업데이트
  const updateFavicon = (student: any) => {
    if (!enableFavicon) return;

    try {
      // 레벨에 따른 파비콘 색상 변경
      const level = student.level || 1;
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // 배경색 (레벨에 따라 변화)
        const hue = (level * 30) % 360; // 레벨마다 다른 색상
        ctx.fillStyle = `hsl(${hue}, 70%, 60%)`;
        ctx.fillRect(0, 0, 32, 32);
        
        // 레벨 숫자 표시
        ctx.fillStyle = 'white';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(level.toString(), 16, 16);
        
        // 파비콘 업데이트
        const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
        if (favicon) {
          favicon.href = canvas.toDataURL('image/png');
        } else {
          const newFavicon = document.createElement('link');
          newFavicon.rel = 'icon';
          newFavicon.type = 'image/png';
          newFavicon.href = canvas.toDataURL('image/png');
          document.head.appendChild(newFavicon);
        }
      }
    } catch (error) {
      console.error('파비콘 업데이트 실패:', error);
    }
  };

  // 진행률 표시 제목 업데이트
  const updateProgressTitle = (student: any) => {
    if (!enableProgressInTitle) return;

    try {
      const level = student.level || 1;
      const exp = student.experience || 0;
      const maxExp = student.maxExperience || 100;
      const progress = maxExp > 0 ? Math.round((exp / maxExp) * 100) : 0;
      
      // 진행률 바 문자 생성 (█▓▒░)
      const progressBarLength = 10;
      const filledLength = Math.round((progress / 100) * progressBarLength);
      const progressBar = '█'.repeat(filledLength) + '░'.repeat(progressBarLength - filledLength);
      
      const newTitle = `${progressBar} ${progress}% | ${student.name} (Lv.${level}) - RPG 학급관리`;
      document.title = newTitle;
    } catch (error) {
      console.error('제목 업데이트 실패:', error);
    }
  };

  // 실시간 업데이트 설정
  useEffect(() => {
    if (!enableRealTimeUpdates || !student) return;

    const updateMetadata = () => {
      updateFavicon(student);
      updateProgressTitle(student);
      
      // 브라우저 알림 (권한이 있는 경우)
      if (enableBrowserNotifications && 'Notification' in window && Notification.permission === 'granted') {
        // 레벨업이나 미션 완료 시에만 알림 (여기서는 예시)
        if (student.level && student.level > 1) {
          // 실제로는 레벨업 이벤트를 감지해야 함
        }
      }
    };

    // 즉시 업데이트
    updateMetadata();

    // 주기적 업데이트
    intervalRef.current = setInterval(updateMetadata, updateInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [student, enableRealTimeUpdates, updateInterval, enableBrowserNotifications, enableFavicon, enableProgressInTitle]);

  // 브라우저 알림 권한 요청
  const requestNotificationPermission = async () => {
    if (!enableBrowserNotifications || !('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return Notification.permission === 'granted';
  };

  // 알림 전송
  const sendNotification = (title: string, options?: NotificationOptions) => {
    if (!enableBrowserNotifications || Notification.permission !== 'granted') {
      return;
    }

    try {
      new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options
      });
    } catch (error) {
      console.error('알림 전송 실패:', error);
    }
  };

  return {
    updateFavicon,
    updateProgressTitle,
    requestNotificationPermission,
    sendNotification
  };
};

// 학급 전체 통계를 위한 메타데이터 훅
export const useClassMetadata = (students: any[]) => {
  useEffect(() => {
    if (!students || students.length === 0) return;

    try {
      const totalStudents = students.length;
      const averageLevel = students.reduce((sum, s) => sum + (s.level || 1), 0) / totalStudents;
      const totalMissions = students.reduce((sum, s) => sum + (s.missions?.length || 0), 0);
      const completedMissions = students.reduce((sum, s) => 
        sum + (s.missions?.filter((m: any) => m.isCompleted)?.length || 0), 0
      );
      
      const completionRate = totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0;
      
      // 학급 통계를 제목에 반영
      const classTitle = `👥${totalStudents}명 📊${completionRate}% 📈Lv.${averageLevel.toFixed(1)} - RPG 학급관리`;
      document.title = classTitle;

      // 메타 태그 업데이트
      const setMetaTag = (name: string, content: string) => {
        let meta = document.querySelector(`meta[name="${name}"]`);
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('name', name);
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
      };

      setMetaTag('description', 
        `${totalStudents}명의 학생이 함께하는 RPG 학급관리 시스템. ` +
        `평균 레벨 ${averageLevel.toFixed(1)}, 미션 완료율 ${completionRate}%`
      );

    } catch (error) {
      console.error('학급 메타데이터 업데이트 실패:', error);
    }
  }, [students]);
};

// 실시간 활동 상태 표시
export const useActivityIndicator = (isActive: boolean, activityType?: string) => {
  useEffect(() => {
    const indicator = isActive ? '🟢' : '⚫';
    const activity = activityType ? ` (${activityType})` : '';
    
    const currentTitle = document.title;
    const newTitle = currentTitle.replace(/^[🟢⚫]\s*/, '') + ' ' + indicator + activity;
    
    document.title = newTitle;

    return () => {
      // 활동 표시 제거
      document.title = document.title.replace(/\s*[🟢⚫].*$/, '');
    };
  }, [isActive, activityType]);
};