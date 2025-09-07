import { useEffect } from 'react';

interface PageMetadata {
  title: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  keywords?: string[];
}

export const usePageMetadata = (metadata: PageMetadata) => {
  useEffect(() => {
    // 이전 제목 백업 (페이지 이탈 시 복원용)
    const originalTitle = document.title;
    
    // 페이지 제목 설정
    document.title = metadata.title;
    
    // 메타 태그 설정/업데이트 헬퍼 함수
    const setMetaTag = (nameOrProperty: string, content: string, isProperty = false) => {
      const attribute = isProperty ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attribute}="${nameOrProperty}"]`);
      
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, nameOrProperty);
        document.head.appendChild(meta);
      }
      
      meta.setAttribute('content', content);
    };

    // 기본 메타데이터 설정
    if (metadata.description) {
      setMetaTag('description', metadata.description);
    }

    // 키워드 설정
    if (metadata.keywords && metadata.keywords.length > 0) {
      setMetaTag('keywords', metadata.keywords.join(', '));
    }

    // Open Graph 태그 설정
    if (metadata.ogTitle) {
      setMetaTag('og:title', metadata.ogTitle, true);
    }
    
    if (metadata.ogDescription) {
      setMetaTag('og:description', metadata.ogDescription, true);
    }
    
    if (metadata.ogImage) {
      setMetaTag('og:image', metadata.ogImage, true);
    }

    // 기본 Open Graph 정보
    setMetaTag('og:type', 'profile', true);
    setMetaTag('og:url', window.location.href, true);
    setMetaTag('og:site_name', 'RPG 학급관리 시스템', true);

    // Twitter Card 태그
    setMetaTag('twitter:card', 'summary_large_image');
    if (metadata.ogTitle) {
      setMetaTag('twitter:title', metadata.ogTitle);
    }
    if (metadata.ogDescription) {
      setMetaTag('twitter:description', metadata.ogDescription);
    }
    if (metadata.ogImage) {
      setMetaTag('twitter:image', metadata.ogImage);
    }

    // 모바일 메타 태그
    setMetaTag('viewport', 'width=device-width, initial-scale=1.0, user-scalable=yes');
    setMetaTag('mobile-web-app-capable', 'yes');
    setMetaTag('apple-mobile-web-app-capable', 'yes');
    setMetaTag('apple-mobile-web-app-status-bar-style', 'default');

    // 클린업 함수 (필요시 원래 제목 복원)
    return () => {
      // 컴포넌트가 언마운트될 때 기본 제목으로 복원하지 않음
      // 페이지 이동시에는 새로운 페이지에서 제목을 설정할 것이므로
    };
  }, [metadata]);
};

// 학생 정보로부터 메타데이터 생성하는 헬퍼 함수
export const generateStudentMetadata = (student: any): PageMetadata => {
  const baseTitle = `${student.name} - RPG 학급관리`;
  const level = student.level || 1;
  const exp = student.experience || 0;
  const maxExp = student.maxExperience || 100;
  const expPercentage = maxExp > 0 ? Math.round((exp / maxExp) * 100) : 0;
  
  // 학생 상태 정보 생성
  const statusInfo = [];
  if (student.level) statusInfo.push(`레벨 ${level}`);
  if (student.experience !== undefined) statusInfo.push(`경험치 ${exp}/${maxExp} (${expPercentage}%)`);
  
  // 능력치 정보
  if (student.abilities) {
    const abilities = student.abilities as Record<string, number>;
    const totalAbility = Object.values(abilities).reduce((sum, val) => sum + val, 0);
    const maxAbility = Math.max(...Object.values(abilities));
    const topAbility = Object.entries(abilities).find(([_, value]) => value === maxAbility)?.[0];
    
    statusInfo.push(`총 능력치 ${totalAbility}`);
    if (topAbility) {
      statusInfo.push(`주요 능력: ${topAbility}(${maxAbility})`);
    }
  }

  // 지갑 정보
  if (student.personalData?.wallet) {
    const wallet = student.personalData.wallet;
    const currencies = [];
    if (wallet.meso) currencies.push(`메소 ${wallet.meso}`);
    if (wallet.diamond) currencies.push(`다이아 ${wallet.diamond}`);
    if (currencies.length > 0) {
      statusInfo.push(currencies.join(', '));
    }
  }

  // 완료된 미션 수
  if (student.missions) {
    const completedMissions = student.missions.filter((m: any) => m.isCompleted).length;
    const totalMissions = student.missions.length;
    statusInfo.push(`완료 미션 ${completedMissions}/${totalMissions}`);
  }
  
  const description = `${student.name} 학생의 개인 학습 현황 페이지입니다. ${statusInfo.join(' | ')}`;
  
  // 현재 시간 정보 추가 (실시간 업데이트 느낌)
  const currentTime = new Date().toLocaleString('ko-KR', { 
    month: 'long', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  return {
    title: baseTitle,
    description,
    ogTitle: `🎮 ${student.name} (Lv.${level}) - RPG 학급관리`,
    ogDescription: `${description} 📅 최근 접속: ${currentTime}`,
    keywords: [
      'RPG', '학급관리', '교육', '게임화', 
      student.name, '학생', '개인페이지',
      '레벨업', '경험치', '성장', '학습현황',
      `레벨${level}`, `번호${student.number}`,
      // 능력치 기반 키워드
      ...(student.abilities ? Object.keys(student.abilities) : [])
    ],
    // 향후 학생 아바타 이미지가 있다면 여기에 추가
    // ogImage: student.avatarUrl
  };
};

// 선생님 페이지용 메타데이터 생성
export const generateTeacherMetadata = (): PageMetadata => {
  return {
    title: 'RPG 학급관리 시스템 - 교사용 대시보드',
    description: 'RPG 요소를 활용한 혁신적인 학급 운영 시스템. 학생 관리, 미션 할당, 레벨업 시스템으로 재미있는 교실을 만들어보세요.',
    ogTitle: 'RPG 학급관리 시스템 🎮',
    ogDescription: '게임처럼 재미있는 학급 운영! 학생들의 성장을 레벨업으로 시각화하고 미션으로 동기부여하는 교육 혁신 도구입니다.',
    keywords: [
      'RPG', '학급관리', '교육게임화', '에듀테크',
      '교사도구', '학생관리', '레벨업', '미션',
      '교육혁신', '디지털교실', '스마트교육'
    ]
  };
};

// 로그인 페이지용 메타데이터 생성
export const generateLoginMetadata = (studentName?: string): PageMetadata => {
  const isStudentLogin = !!studentName;
  
  if (isStudentLogin) {
    return {
      title: `${studentName} 학생 로그인 - RPG 학급관리`,
      description: `${studentName} 학생 전용 로그인 페이지입니다. QR 코드로 빠르게 접속하세요.`,
      ogTitle: `${studentName} 전용 페이지 🎯`,
      ogDescription: `안녕하세요 ${studentName}님! 나만의 RPG 캐릭터 성장 현황을 확인해보세요.`,
      keywords: [
        'RPG', '학급관리', '학생로그인', studentName,
        'QR코드', '개인페이지', '학생전용'
      ]
    };
  }

  return {
    title: '학생 로그인 - RPG 학급관리 시스템',
    description: '학생 전용 로그인 페이지입니다. QR 코드를 스캔하거나 학번과 비밀번호로 로그인하세요.',
    ogTitle: '학생 로그인 🚪',
    ogDescription: 'RPG 학급관리 시스템에 로그인하여 나만의 캐릭터 성장 이야기를 시작하세요!',
    keywords: [
      'RPG', '학급관리', '학생로그인', 'QR코드',
      '교육게임', '개인페이지', '학생전용'
    ]
  };
};