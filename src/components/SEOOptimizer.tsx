import { useEffect, useCallback } from 'react';

interface SEOOptimizerProps {
  title?: string;
  description?: string;
  keywords?: string[];
  ogImage?: string;
  student?: {
    id: string;
    name: string;
    level?: number;
    experience?: number;
  };
}

export function SEOOptimizer({
  title = 'RPG 학급관리 시스템',
  description = '게임처럼 재미있는 학급 운영 시스템. 학생들의 성장을 레벨업으로 시각화하고 미션으로 동기부여하는 교육 혁신 도구입니다.',
  keywords = ['RPG', '학급관리', '교육게임화', '에듀테크', '교사도구', '학생관리', '레벨업', '미션'],
  ogImage,
  student
}: SEOOptimizerProps) {

  const updateMetaTags = useCallback(() => {
    try {
      // 기본 메타데이터 업데이트
      document.title = title;
      
      // Description 메타태그
      let descMeta = document.querySelector('meta[name="description"]');
      if (!descMeta) {
        descMeta = document.createElement('meta');
        descMeta.setAttribute('name', 'description');
        document.head.appendChild(descMeta);
      }
      descMeta.setAttribute('content', description);
      
      // Keywords 메타태그
      let keywordsMeta = document.querySelector('meta[name="keywords"]');
      if (!keywordsMeta) {
        keywordsMeta = document.createElement('meta');
        keywordsMeta.setAttribute('name', 'keywords');
        document.head.appendChild(keywordsMeta);
      }
      keywordsMeta.setAttribute('content', keywords.join(', '));
      
      // Open Graph 메타태그들
      const ogTags = [
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:url', content: window.location.href },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'RPG 학급관리 시스템' }
      ];
      
      if (ogImage) {
        ogTags.push({ property: 'og:image', content: ogImage });
      }
      
      ogTags.forEach(({ property, content }) => {
        let meta = document.querySelector(`meta[property="${property}"]`);
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('property', property);
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
      });
      
      // Twitter 메타태그들
      const twitterTags = [
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:url', content: window.location.href }
      ];
      
      if (ogImage) {
        twitterTags.push({ name: 'twitter:image', content: ogImage });
      }
      
      twitterTags.forEach(({ name, content }) => {
        let meta = document.querySelector(`meta[name="${name}"]`);
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('name', name);
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
      });
      
      // 학생별 특별 메타데이터
      if (student) {
        // 추가 학생 정보 메타태그
        const studentMeta = document.querySelector('meta[name="student-info"]');
        if (studentMeta) {
          studentMeta.setAttribute('content', JSON.stringify({
            id: student.id,
            name: student.name,
            level: student.level || 1,
            experience: student.experience || 0
          }));
        } else {
          const meta = document.createElement('meta');
          meta.setAttribute('name', 'student-info');
          meta.setAttribute('content', JSON.stringify({
            id: student.id,
            name: student.name,
            level: student.level || 1,
            experience: student.experience || 0
          }));
          document.head.appendChild(meta);
        }
        
        // 학생별 구조화된 데이터 (JSON-LD)
        const structuredData = {
          "@context": "https://schema.org",
          "@type": "Person",
          "name": student.name,
          "identifier": student.id,
          "memberOf": {
            "@type": "EducationalOrganization",
            "name": "RPG 학급관리 시스템"
          },
          "hasCredential": {
            "@type": "EducationalOccupationalCredential",
            "name": `레벨 ${student.level || 1} 학생`,
            "description": `현재 경험치: ${student.experience || 0}`
          }
        };
        
        let jsonLd = document.querySelector('script[type="application/ld+json"]');
        if (!jsonLd) {
          jsonLd = document.createElement('script');
          jsonLd.setAttribute('type', 'application/ld+json');
          document.head.appendChild(jsonLd);
        }
        jsonLd.textContent = JSON.stringify(structuredData);
      }
      
      // 정규 URL 설정
      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', window.location.href);
      
    } catch (error) {
      console.warn('SEO 메타태그 업데이트 실패:', error);
    }
  }, [title, description, keywords, ogImage, student]);

  // 성능 최적화: 메타태그 일괄 업데이트
  useEffect(() => {
    // DOM 조작을 배치로 처리
    requestAnimationFrame(() => {
      updateMetaTags();
    });
  }, [updateMetaTags]);

  // URL 변경 감지 시 업데이트
  useEffect(() => {
    const handlePopState = () => {
      setTimeout(() => {
        updateMetaTags();
      }, 100);
    };
    
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [updateMetaTags]);

  return null; // 이 컴포넌트는 UI를 렌더링하지 않음
}