import { useState, useEffect } from 'react';
import { getResponsiveCanvasSize } from './constants';

export const useResponsiveCanvas = () => {
  const [canvasSize, setCanvasSize] = useState(() => {
    try {
      return getResponsiveCanvasSize();
    } catch (error) {
      console.warn('Canvas size calculation failed, using defaults:', error);
      return { width: 700, height: 700 };
    }
  });

  useEffect(() => {
    const handleResize = () => {
      try {
        const newSize = getResponsiveCanvasSize();
        setCanvasSize(newSize);
      } catch (error) {
        console.warn('Canvas resize failed:', error);
      }
    };

    // 디바운싱을 위한 타이머
    let resizeTimer: number;
    const debouncedResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(handleResize, 300);
    };

    window.addEventListener('resize', debouncedResize);
    window.addEventListener('orientationchange', debouncedResize);

    return () => {
      window.removeEventListener('resize', debouncedResize);
      window.removeEventListener('orientationchange', debouncedResize);
      clearTimeout(resizeTimer);
    };
  }, []);

  return canvasSize;
};