import { Crown, User, Shirt, Settings, Sparkles, Heart } from 'lucide-react';
import { CategoryConfig } from './types';

export const categoryConfig: Record<string, CategoryConfig> = {
  hair: { color: 'bg-purple-100 text-purple-800', icon: Crown, label: '헤어' },
  face: { color: 'bg-green-100 text-green-800', icon: User, label: '얼굴' },
  clothes: { color: 'bg-pink-100 text-pink-800', icon: Shirt, label: '의상' },
  shoes: { color: 'bg-blue-100 text-blue-800', icon: Settings, label: '신발' },
  accessories: { color: 'bg-yellow-100 text-yellow-800', icon: Sparkles, label: '악세서리' },
  pet: { color: 'bg-red-100 text-red-800', icon: Heart, label: '펫' }
};

// 반응형 캔버스 크기 설정 (대폭 확대)
export const responsiveCanvasSettings = {
  mobile: {
    width: 400,
    height: 400,
    maxWidth: 450
  },
  tablet: {
    width: 500,
    height: 500,
    maxWidth: 600
  },
  desktop: {
    width: 700,
    height: 700,
    maxWidth: 800
  }
};

// 미리보기용 기본 설정 (중품질) - 대폭 확대
export const defaultSettings = {
  width: 700,
  height: 700,
  quality: 70,
  format: 'png' as const
};

// 저장용 고화질 설정
export const exportSettings = {
  width: 800,
  height: 800,
  quality: 95,
  format: 'png' as const
};

// 디바이스 타입 감지
export const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
  if (typeof window === 'undefined') return 'desktop';
  
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
};

// 반응형 캔버스 크기 계산
export const getResponsiveCanvasSize = () => {
  const deviceType = getDeviceType();
  const settings = responsiveCanvasSettings[deviceType];
  
  if (typeof window === 'undefined') {
    return { width: settings.width, height: settings.height };
  }
  
  // 컨테이너 크기에 맞게 조정
  const containerWidth = Math.min(window.innerWidth * 0.8, settings.maxWidth);
  const actualSize = Math.min(containerWidth, settings.width);
  
  return {
    width: actualSize,
    height: actualSize
  };
};