import { useState, useEffect } from 'react';
import baseCharacterImage from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';

export function useBaseCharacterLoader() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    
    img.onload = () => {
      setImageElement(img);
      setIsLoaded(true);
      setError(null);
    };
    
    img.onerror = (err) => {
      console.error('기본 캐릭터 이미지 로드 실패:', err);
      setError('기본 아바타 이미지를 로드할 수 없습니다.');
      setIsLoaded(true); // 에러가 발생해도 로딩 완료로 처리
    };
    
    img.src = baseCharacterImage;
    
    return () => {
      // 컴포넌트 언마운트 시 정리
      img.onload = null;
      img.onerror = null;
    };
  }, []);

  return {
    isLoaded,
    imageElement,
    error,
    imageSrc: baseCharacterImage
  };
}