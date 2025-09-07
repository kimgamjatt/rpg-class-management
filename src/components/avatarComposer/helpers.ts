import { AvatarLayer, CompositionSettings } from './types';
import { toast } from 'sonner@2.0.3';
import { getResponsiveCanvasSize, exportSettings } from './constants';

export const addItemAsLayer = (
  item: any, 
  layers: AvatarLayer[], 
  setLayers: (layers: AvatarLayer[]) => void
) => {
  // 이미 추가된 동일 카테고리 아이템 제거
  const filteredLayers = layers.filter(layer => layer.category !== item.category);

  const newLayer: AvatarLayer = {
    id: Date.now().toString(),
    itemId: item.id,
    name: item.name,
    category: item.category,
    imageUrl: item.imageUrl,
    visible: true,
    opacity: 100,
    zIndex: layers.length + 1,
    scale: 1,
    x: 0,
    y: 0,
    rotation: 0
  };

  setLayers([...filteredLayers, newLayer]);
  toast.success(`${item.name}을(를) 적용했습니다!`);
};

export const removeLayer = (
  layerId: string, 
  layers: AvatarLayer[], 
  setLayers: (layers: AvatarLayer[]) => void,
  selectedLayer: string | null,
  setSelectedLayer: (layer: string | null) => void
) => {
  setLayers(layers.filter(l => l.id !== layerId));
  if (selectedLayer === layerId) {
    setSelectedLayer(null);
  }
  toast.success('아이템이 제거되었습니다.');
};

export const moveLayer = (
  layerId: string, 
  direction: 'up' | 'down', 
  layers: AvatarLayer[], 
  setLayers: (layers: AvatarLayer[]) => void
) => {
  const index = layers.findIndex(l => l.id === layerId);
  if (index === -1) return;
  
  const newIndex = direction === 'up' ? index + 1 : index - 1;
  if (newIndex < 0 || newIndex >= layers.length) return;
  
  const newLayers = [...layers];
  [newLayers[index], newLayers[newIndex]] = [newLayers[newIndex], newLayers[index]];
  
  newLayers.forEach((layer, idx) => {
    layer.zIndex = idx;
  });
  
  setLayers(newLayers);
};

export const composeAvatar = async (
  canvasRef: React.RefObject<HTMLCanvasElement>,
  baseCharacter: string | null,
  layers: AvatarLayer[],
  settings: CompositionSettings,
  setIsComposing: (composing: boolean) => void,
  setComposedImage: (image: string) => void
) => {
  setIsComposing(true);
  
  try {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 반응형 캔버스 크기 적용
    const responsiveSize = getResponsiveCanvasSize();
    canvas.width = responsiveSize.width;
    canvas.height = responsiveSize.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 기본 캐릭터 그리기
    if (baseCharacter) {
      try {
        const baseImg = new Image();
        baseImg.crossOrigin = "anonymous";
        await new Promise((resolve, reject) => {
          baseImg.onload = resolve;
          baseImg.onerror = reject;
          baseImg.src = baseCharacter;
        });
        
        // 캔버스 크기에 맞게 이미지 크기 조정 (80% 크기로)
        const scale = Math.min(canvas.width * 0.8 / baseImg.naturalWidth, canvas.height * 0.8 / baseImg.naturalHeight);
        const scaledWidth = baseImg.naturalWidth * scale;
        const scaledHeight = baseImg.naturalHeight * scale;
        const x = (canvas.width - scaledWidth) / 2;
        const y = (canvas.height - scaledHeight) / 2;
        
        ctx.drawImage(baseImg, x, y, scaledWidth, scaledHeight);
      } catch (error) {
        console.error('기본 캐릭터 그리기 실패:', error);
      }
    }
    
    // 보이는 레이어들을 zIndex 순으로 정렬하여 그리기
    const visibleLayers = layers
      .filter(layer => layer.visible)
      .sort((a, b) => a.zIndex - b.zIndex);
    
    for (const layer of visibleLayers) {
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = layer.imageUrl;
        });
        
        ctx.save();
        ctx.globalAlpha = layer.opacity / 100;
        
        const centerX = canvas.width / 2 + layer.x;
        const centerY = canvas.height / 2 + layer.y;
        
        ctx.translate(centerX, centerY);
        ctx.rotate((layer.rotation * Math.PI) / 180);
        ctx.scale(layer.scale, layer.scale);
        
        // 아이템 크기 조정하여 그리기 (70% 크기로)
        const itemScale = Math.min(canvas.width * 0.7 / img.naturalWidth, canvas.height * 0.7 / img.naturalHeight);
        const scaledItemWidth = img.naturalWidth * itemScale;
        const scaledItemHeight = img.naturalHeight * itemScale;
        ctx.drawImage(img, -scaledItemWidth / 2, -scaledItemHeight / 2, scaledItemWidth, scaledItemHeight);
        
        ctx.restore();
      } catch (error) {
        console.error(`아이템 "${layer.name}" 그리기 실패:`, error);
      }
    }
    
    ctx.globalAlpha = 1;
    
    const dataUrl = canvas.toDataURL(`image/${settings.format}`, settings.quality / 100);
    setComposedImage(dataUrl);
    
    toast.success('아바타 조합이 완료되었습니다!');
    
  } catch (error) {
    console.error('아바타 조합 오류:', error);
    toast.error('아바타 조합 중 오류가 발생했습니다.');
  } finally {
    setIsComposing(false);
  }
};

// 고화질 아바타 생성 및 다운로드
export const exportHighQualityAvatar = async (
  baseCharacter: string | null,
  layers: AvatarLayer[],
  format: string = 'png'
) => {
  try {
    // 임시 캔버스 생성
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    canvas.width = exportSettings.width;
    canvas.height = exportSettings.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 기본 캐릭터 그리기
    if (baseCharacter) {
      try {
        const baseImg = new Image();
        baseImg.crossOrigin = "anonymous";
        await new Promise((resolve, reject) => {
          baseImg.onload = resolve;
          baseImg.onerror = reject;
          baseImg.src = baseCharacter;
        });
        
        // 고화질 캔버스 크기에 맞게 이미지 크기 조정
        const scale = Math.min(canvas.width * 0.8 / baseImg.naturalWidth, canvas.height * 0.8 / baseImg.naturalHeight);
        const scaledWidth = baseImg.naturalWidth * scale;
        const scaledHeight = baseImg.naturalHeight * scale;
        const x = (canvas.width - scaledWidth) / 2;
        const y = (canvas.height - scaledHeight) / 2;
        
        ctx.drawImage(baseImg, x, y, scaledWidth, scaledHeight);
      } catch (error) {
        console.error('기본 캐릭터 그리기 실패:', error);
      }
    }
    
    // 보이는 레이어들을 zIndex 순으로 정렬하여 그리기
    const visibleLayers = layers
      .filter(layer => layer.visible)
      .sort((a, b) => a.zIndex - b.zIndex);
    
    for (const layer of visibleLayers) {
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = layer.imageUrl;
        });
        
        ctx.save();
        ctx.globalAlpha = layer.opacity / 100;
        
        const centerX = canvas.width / 2 + (layer.x * canvas.width / 400); // 스케일 조정
        const centerY = canvas.height / 2 + (layer.y * canvas.height / 400); // 스케일 조정
        
        ctx.translate(centerX, centerY);
        ctx.rotate((layer.rotation * Math.PI) / 180);
        ctx.scale(layer.scale, layer.scale);
        
        // 고화질 아이템 크기 조정
        const itemScale = Math.min(canvas.width * 0.7 / img.naturalWidth, canvas.height * 0.7 / img.naturalHeight);
        const scaledItemWidth = img.naturalWidth * itemScale;
        const scaledItemHeight = img.naturalHeight * itemScale;
        ctx.drawImage(img, -scaledItemWidth / 2, -scaledItemHeight / 2, scaledItemWidth, scaledItemHeight);
        
        ctx.restore();
      } catch (error) {
        console.error(`아이템 "${layer.name}" 그리기 실패:`, error);
      }
    }
    
    ctx.globalAlpha = 1;
    
    const dataUrl = canvas.toDataURL(`image/${format}`, exportSettings.quality / 100);
    return dataUrl;
    
  } catch (error) {
    console.error('고화질 아바타 생성 오류:', error);
    throw error;
  }
};

export const downloadAvatar = async (
  composedImage: string | null, 
  format: string,
  baseCharacter?: string | null,
  layers?: AvatarLayer[],
  useHighQuality: boolean = true
) => {
  try {
    let imageToDownload = composedImage;
    
    // 고화질 버전 생성
    if (useHighQuality && baseCharacter !== undefined && layers !== undefined) {
      toast('고화질 아바타를 생성하는 중...', { duration: 2000 });
      imageToDownload = await exportHighQualityAvatar(baseCharacter, layers, format);
    }
    
    if (!imageToDownload) {
      toast.error('조합된 아바타가 없습니다.');
      return;
    }
    
    const link = document.createElement('a');
    link.href = imageToDownload;
    link.download = `my_avatar_${Date.now()}_hq.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('고화질 아바타가 다운로드되었습니다! 🎉');
  } catch (error) {
    console.error('아바타 다운로드 오류:', error);
    toast.error('아바타 다운로드 중 오류가 발생했습니다.');
  }
};

export const getItemsByCategory = (ownedItems: any[], category: string) => {
  return ownedItems.filter(item => item.category === category);
};