export interface AvatarLayer {
  id: string;
  itemId: string;
  name: string;
  category: 'hair' | 'face' | 'clothes' | 'shoes' | 'accessories' | 'pet';
  imageUrl: string;
  visible: boolean;
  opacity: number;
  zIndex: number;
  scale: number;
  x: number;
  y: number;
  rotation: number;
}

export interface CompositionSettings {
  width: number;
  height: number;
  quality: number;
  format: 'png' | 'jpg' | 'webp';
}

export interface AvatarComposition {
  id: string;
  name: string;
  timestamp: number;
  layers: AvatarLayer[];
  preview: string;
}

export interface CategoryConfig {
  color: string;
  icon: any;
  label: string;
}