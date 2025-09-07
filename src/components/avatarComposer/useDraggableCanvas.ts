import { useState, useRef, useCallback, useEffect } from 'react';
import baseCharacterImage from 'figma:asset/14a0f52f7a923d02c0ca367935a9517b50468010.png';

interface DragState {
  isDragging: boolean;
  draggedLayerId: string | null;
  startPosition: { x: number; y: number };
  startLayerPosition: { x: number; y: number };
  isResizing: boolean;
  resizeHandle: 'nw' | 'ne' | 'sw' | 'se' | null;
}

interface Layer {
  id: string;
  x: number;
  y: number;
  scale: number;
  rotation?: number;
  opacity?: number;
  imageUrl?: string;
}

export function useDraggableCanvas<T extends Layer>(
  layers: T[],
  setLayers: (layers: T[]) => void,
  canvasSize: { width: number; height: number },
  isTeacherMode: boolean = true,
  disableDragging: boolean = false
) {
  // 안전한 초기화를 위한 가드
  if (!layers || !setLayers || !canvasSize || canvasSize.width <= 0 || canvasSize.height <= 0) {
    return {
      canvasRef: { current: null },
      dragState: {
        isDragging: false,
        draggedLayerId: null,
        startPosition: { x: 0, y: 0 },
        startLayerPosition: { x: 0, y: 0 },
        isResizing: false,
        resizeHandle: null
      },
      selectedLayerId: null,
      setSelectedLayerId: () => {},
      getLayerBounds: () => ({ left: 0, right: 0, top: 0, bottom: 0, size: 0, clickableSize: 0 }),
      redrawCanvas: () => {},
      handleMouseDown: () => {},
      handleMouseMove: () => {},
      handleMouseUp: () => {},
      handleTouchStart: () => {},
      handleTouchMove: () => {},
      handleTouchEnd: () => {},
      handleDoubleClick: () => {},
      handleLayerClick: () => {},
      scaleUpLayer: () => {},
      scaleDownLayer: () => {},
      resetLayerScale: () => {},
      moveSelectedLayer: () => {}
    } as any;
  }
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedLayerId: null,
    startPosition: { x: 0, y: 0 },
    startLayerPosition: { x: 0, y: 0 },
    isResizing: false,
    resizeHandle: null
  });
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const baseCharacterImageRef = useRef<HTMLImageElement | null>(null);

  // 기본 캐릭터 이미지 로드를 위한 ref
  const imageLoadedRef = useRef(false);
  const [baseImageLoaded, setBaseImageLoaded] = useState(false);

  // 레이어 경계 계산 헬퍼 함수 (내부 함수로 분리)
  const calculateLayerBounds = useCallback((layer: T) => {
    // 캔버스 크기에 비례하는 기본 크기 + 최소 클릭 영역 보장
    const baseSize = Math.max(150, Math.min(canvasSize.width, canvasSize.height) * 0.25); 
    const actualSize = baseSize * (layer.scale || 1);
    // 클릭 감지를 위해 경계를 더 크게 설정 (1.5배)
    const clickableSize = actualSize * 1.5;
    
    return {
      left: layer.x - clickableSize / 2,
      right: layer.x + clickableSize / 2,
      top: layer.y - clickableSize / 2,
      bottom: layer.y + clickableSize / 2,
      size: actualSize,
      clickableSize
    };
  }, [canvasSize]);

  // 기본 캐릭터 그리기 함수 분리
  const drawBaseCharacter = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    if (baseCharacterImageRef.current) {
      const baseImg = baseCharacterImageRef.current;
      
      // 캔버스 크기에 맞게 이미지 크기 조정 (80% 크기로)
      const scale = Math.min(canvas.width * 0.8 / baseImg.naturalWidth, canvas.height * 0.8 / baseImg.naturalHeight);
      const scaledWidth = baseImg.naturalWidth * scale;
      const scaledHeight = baseImg.naturalHeight * scale;
      const x = (canvas.width - scaledWidth) / 2;
      const y = (canvas.height - scaledHeight) / 2;
      
      ctx.drawImage(baseImg, x, y, scaledWidth, scaledHeight);
    }
  }, []);

  // 캔버스 다시 그리기
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 캔버스 크기 설정
    canvas.width = canvasSize.width;
    canvas.height = canvasSize.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 기본 캐릭터 그리기 (반드시 표시)
    drawBaseCharacter(ctx, canvas);
    
    // 기본 캐릭터가 아직 로드되지 않았다면 로딩 메시지 표시
    if (!baseCharacterImageRef.current) {
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '16px "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('기본 아바타 로딩 중...', canvas.width / 2, canvas.height / 2);
    }

    // 레이어들 그리기
    layers.forEach(layer => {
      if (layer.imageUrl) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          ctx.save();
          ctx.globalAlpha = (layer.opacity || 100) / 100;
          
          const centerX = canvas.width / 2 + (layer.x || 0);
          const centerY = canvas.height / 2 + (layer.y || 0);
          
          ctx.translate(centerX, centerY);
          ctx.rotate(((layer.rotation || 0) * Math.PI) / 180);
          
          // 캔버스 크기에 맞게 이미지 크기 조정 (85% 크기로 확대, 사용자 스케일 적용)
          const baseScale = Math.min(canvas.width * 0.85 / img.naturalWidth, canvas.height * 0.85 / img.naturalHeight);
          const itemScale = layer.scale || 1.0;
          const finalScale = baseScale * itemScale;
          
          const scaledWidth = img.naturalWidth * finalScale;
          const scaledHeight = img.naturalHeight * finalScale;
          
          ctx.drawImage(img, -scaledWidth / 2, -scaledHeight / 2, scaledWidth, scaledHeight);
          ctx.restore();
          
          // 선택된 레이어에 경계선 표시 (교사 모드에서만)
          if (isTeacherMode && selectedLayerId === layer.id) {
            ctx.save();
            
            // 클릭 가능한 영역 표시 (내부 함수 사용)
            const bounds = calculateLayerBounds(layer);
            const clickableSize = bounds.clickableSize || bounds.size;
            
            // 반투명 선택 영역
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.8)'; // 보라색
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.strokeRect(
              canvas.width / 2 + layer.x - clickableSize / 2,
              canvas.height / 2 + layer.y - clickableSize / 2,
              clickableSize,
              clickableSize
            );
            
            // 중앙점 표시
            ctx.fillStyle = 'rgba(168, 85, 247, 0.8)';
            ctx.beginPath();
            ctx.arc(canvas.width / 2 + layer.x, canvas.height / 2 + layer.y, 3, 0, 2 * Math.PI);
            ctx.fill();
            
            // 모서리 핸들 (크기 조절 표시)
            const handleSize = 8;
            ctx.fillStyle = 'rgba(168, 85, 247, 0.9)';
            // 좌상단
            ctx.fillRect(
              canvas.width / 2 + layer.x - clickableSize / 2 - handleSize / 2,
              canvas.height / 2 + layer.y - clickableSize / 2 - handleSize / 2,
              handleSize, handleSize
            );
            // 우상단
            ctx.fillRect(
              canvas.width / 2 + layer.x + clickableSize / 2 - handleSize / 2,
              canvas.height / 2 + layer.y - clickableSize / 2 - handleSize / 2,
              handleSize, handleSize
            );
            // 좌하단
            ctx.fillRect(
              canvas.width / 2 + layer.x - clickableSize / 2 - handleSize / 2,
              canvas.height / 2 + layer.y + clickableSize / 2 - handleSize / 2,
              handleSize, handleSize
            );
            // 우하단
            ctx.fillRect(
              canvas.width / 2 + layer.x + clickableSize / 2 - handleSize / 2,
              canvas.height / 2 + layer.y + clickableSize / 2 - handleSize / 2,
              handleSize, handleSize
            );
            
            ctx.restore();
          }
        };
        img.src = layer.imageUrl;
      }
    });
  }, [layers, canvasSize, selectedLayerId, isTeacherMode, calculateLayerBounds]);

  // 기본 캐릭터 이미지 로드
  useEffect(() => {
    if (!baseCharacterImageRef.current) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        baseCharacterImageRef.current = img;
        imageLoadedRef.current = true;
        setBaseImageLoaded(true);
        // 이미지 로드 완료 후 캔버스 즉시 다시 그리기
        setTimeout(() => {
          redrawCanvas();
        }, 10);
      };
      img.onerror = (error) => {
        console.error('기본 캐릭터 이미지 로드 실패:', error);
        // 에러가 발생해도 상태는 true로 설정하여 다른 기능이 정상 작동하도록
        setBaseImageLoaded(true);
      };
      img.src = baseCharacterImage;
    } else if (!baseImageLoaded) {
      // 이미 로드된 경우
      setBaseImageLoaded(true);
    }
  }, [redrawCanvas, baseImageLoaded]);

  // 캔버스 크기 변경 시 즉시 그리기
  useEffect(() => {
    redrawCanvas();
  }, [canvasSize, redrawCanvas]);

  // 레이어 변경 시 캔버스 다시 그리기
  useEffect(() => {
    redrawCanvas();
  }, [layers, redrawCanvas, baseImageLoaded]);

  // 캔버스 좌표를 실제 좌표로 변환
  const getCanvasCoordinates = useCallback((clientX: number, clientY: number) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasSize.width / rect.width;
    const scaleY = canvasSize.height / rect.height;
    
    return {
      x: (clientX - rect.left) * scaleX - canvasSize.width / 2,
      y: (clientY - rect.top) * scaleY - canvasSize.height / 2
    };
  }, [canvasSize]);

  // 레이어 경계 확인 - 클릭 감지 영역을 크게 확대 (외부 인터페이스용)
  const getLayerBounds = useCallback((layer: T) => {
    return calculateLayerBounds(layer);
  }, [calculateLayerBounds]);

  // 클릭 위치에서 레이어 찾기
  const getLayerAtPosition = useCallback((x: number, y: number) => {
    // 역순으로 확인 (위에 있는 레이어부터)
    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      const bounds = calculateLayerBounds(layer);
      
      if (x >= bounds.left && x <= bounds.right && 
          y >= bounds.top && y <= bounds.bottom) {
        return layer;
      }
    }
    return null;
  }, [layers, calculateLayerBounds]);

  // 리사이즈 핸들 확인 (교사 모드에서만)
  const getResizeHandle = useCallback((layer: T, x: number, y: number) => {
    if (!isTeacherMode) return null;
    
    const bounds = calculateLayerBounds(layer);
    const handleSize = 10;
    
    // 네 모서리 핸들 확인
    if (Math.abs(x - bounds.left) < handleSize && Math.abs(y - bounds.top) < handleSize) return 'nw';
    if (Math.abs(x - bounds.right) < handleSize && Math.abs(y - bounds.top) < handleSize) return 'ne';
    if (Math.abs(x - bounds.left) < handleSize && Math.abs(y - bounds.bottom) < handleSize) return 'sw';
    if (Math.abs(x - bounds.right) < handleSize && Math.abs(y - bounds.bottom) < handleSize) return 'se';
    
    return null;
  }, [isTeacherMode, calculateLayerBounds]);

  // 마우스 다운
  const handleMouseDown = useCallback((event: React.MouseEvent) => {
    const coords = getCanvasCoordinates(event.clientX, event.clientY);
    const layer = getLayerAtPosition(coords.x, coords.y);
    
    if (!layer) {
      setSelectedLayerId(null);
      return;
    }

    // 레이어 선택
    setSelectedLayerId(layer.id);

    // 드래그가 비활성화되어 있으면 드래그 상태 설정 안함
    if (disableDragging) {
      event.preventDefault();
      return;
    }

    // 교사 모드에서는 항상 위치 이동만 (크기 조절 비활성화)
    setDragState({
      isDragging: true,
      draggedLayerId: layer.id,
      startPosition: coords,
      startLayerPosition: { x: layer.x, y: layer.y },
      isResizing: false,
      resizeHandle: null
    });

    event.preventDefault();
  }, [getCanvasCoordinates, getLayerAtPosition, disableDragging]);

  // 마우스 이동
  const handleMouseMove = useCallback((event: React.MouseEvent) => {
    if (!dragState.isDragging || !dragState.draggedLayerId || disableDragging) return;

    const coords = getCanvasCoordinates(event.clientX, event.clientY);
    const deltaX = coords.x - dragState.startPosition.x;
    const deltaY = coords.y - dragState.startPosition.y;

    setLayers(layers.map(layer => {
      if (layer.id !== dragState.draggedLayerId) return layer;

      // 교사 모드에서는 항상 위치 이동만 (크기 조절 비활성화)
      return {
        ...layer,
        x: dragState.startLayerPosition.x + deltaX,
        y: dragState.startLayerPosition.y + deltaY
      };
    }));
  }, [dragState, getCanvasCoordinates, layers, setLayers, isTeacherMode, disableDragging]);

  // 마우스 업
  const handleMouseUp = useCallback(() => {
    setDragState({
      isDragging: false,
      draggedLayerId: null,
      startPosition: { x: 0, y: 0 },
      startLayerPosition: { x: 0, y: 0 },
      isResizing: false,
      resizeHandle: null
    });
  }, []);

  // 터치 이벤트 지원
  const handleTouchStart = useCallback((event: React.TouchEvent) => {
    const touch = event.touches[0];
    const coords = getCanvasCoordinates(touch.clientX, touch.clientY);
    const layer = getLayerAtPosition(coords.x, coords.y);
    
    if (!layer) return;

    // 드래그가 비활성화되어 있으면 터치 이동 불가
    if (disableDragging) {
      event.preventDefault();
      return;
    }

    setDragState({
      isDragging: true,
      draggedLayerId: layer.id,
      startPosition: coords,
      startLayerPosition: { x: layer.x, y: layer.y },
      isResizing: false,
      resizeHandle: null
    });

    event.preventDefault();
  }, [getCanvasCoordinates, getLayerAtPosition, disableDragging]);

  const handleTouchMove = useCallback((event: React.TouchEvent) => {
    if (!dragState.isDragging || !dragState.draggedLayerId || disableDragging) return;

    const touch = event.touches[0];
    const coords = getCanvasCoordinates(touch.clientX, touch.clientY);
    const deltaX = coords.x - dragState.startPosition.x;
    const deltaY = coords.y - dragState.startPosition.y;

    setLayers(layers.map(layer => {
      if (layer.id !== dragState.draggedLayerId) return layer;

      return {
        ...layer,
        x: dragState.startLayerPosition.x + deltaX,
        y: dragState.startLayerPosition.y + deltaY
      };
    }));

    event.preventDefault();
  }, [dragState, getCanvasCoordinates, layers, setLayers, disableDragging]);

  const handleTouchEnd = useCallback(() => {
    setDragState({
      isDragging: false,
      draggedLayerId: null,
      startPosition: { x: 0, y: 0 },
      startLayerPosition: { x: 0, y: 0 },
      isResizing: false,
      resizeHandle: null
    });
  }, []);

  // 더블클릭으로 빠른 크기 조절 (교사 모드에서만)
  const handleDoubleClick = useCallback((event: React.MouseEvent) => {
    if (!isTeacherMode) return;
    
    const coords = getCanvasCoordinates(event.clientX, event.clientY);
    const layer = getLayerAtPosition(coords.x, coords.y);
    
    if (!layer) return;

    // 크기 사이클: 0.5 -> 1.0 -> 1.5 -> 0.5
    const currentScale = layer.scale || 1;
    let newScale;
    if (currentScale <= 0.7) newScale = 1.0;
    else if (currentScale <= 1.2) newScale = 1.5;
    else newScale = 0.5;

    setLayers(layers.map(l => 
      l.id === layer.id ? { ...l, scale: newScale } : l
    ));
  }, [isTeacherMode, getCanvasCoordinates, getLayerAtPosition, layers, setLayers]);

  // 레이어 선택
  const handleLayerClick = useCallback((event: React.MouseEvent) => {
    const coords = getCanvasCoordinates(event.clientX, event.clientY);
    const layer = getLayerAtPosition(coords.x, coords.y);
    
    if (layer) {
      setSelectedLayerId(layer.id);
    } else {
      setSelectedLayerId(null);
    }
  }, [getCanvasCoordinates, getLayerAtPosition]);

  // 크기 조절 버튼 함수들 (교사 모드에서만)
  const scaleUpLayer = useCallback((layerId: string) => {
    if (!isTeacherMode) return;
    
    setLayers(layers.map(layer => {
      if (layer.id === layerId) {
        const currentScale = layer.scale || 1;
        const newScale = Math.min(3.0, currentScale + 0.01);
        return { ...layer, scale: newScale };
      }
      return layer;
    }));
  }, [isTeacherMode, layers, setLayers]);

  const scaleDownLayer = useCallback((layerId: string) => {
    if (!isTeacherMode) return;
    
    setLayers(layers.map(layer => {
      if (layer.id === layerId) {
        const currentScale = layer.scale || 1;
        const newScale = Math.max(0.2, currentScale - 0.01);
        return { ...layer, scale: newScale };
      }
      return layer;
    }));
  }, [isTeacherMode, layers, setLayers]);

  const resetLayerScale = useCallback((layerId: string) => {
    if (!isTeacherMode) return;
    
    setLayers(layers.map(layer => {
      if (layer.id === layerId) {
        return { ...layer, scale: 1.0 };
      }
      return layer;
    }));
  }, [isTeacherMode, layers, setLayers]);

  // 방향키로 레이어 위치 조절
  const moveSelectedLayer = useCallback((direction: 'up' | 'down' | 'left' | 'right', amount: number = 5) => {
    if (!selectedLayerId) return;
    
    setLayers(layers.map(layer => {
      if (layer.id === selectedLayerId) {
        let newX = layer.x;
        let newY = layer.y;
        
        switch (direction) {
          case 'up':
            newY = layer.y - amount;
            break;
          case 'down':
            newY = layer.y + amount;
            break;
          case 'left':
            newX = layer.x - amount;
            break;
          case 'right':
            newX = layer.x + amount;
            break;
        }
        
        return { ...layer, x: newX, y: newY };
      }
      return layer;
    }));
  }, [selectedLayerId, layers, setLayers]);

  // 키보드 이벤트 처리
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (!selectedLayerId || !isTeacherMode) return;
      
      // 입력 필드에 포커스가 있을 때는 방향키 이벤트 무시
      const activeElement = document.activeElement;
      if (activeElement && (
        activeElement.tagName === 'INPUT' || 
        activeElement.tagName === 'TEXTAREA' || 
        activeElement.tagName === 'SELECT' ||
        activeElement.getAttribute('contenteditable') === 'true'
      )) {
        return;
      }

      let moveAmount = 5;
      if (event.shiftKey) moveAmount = 1; // Shift키로 정밀 조작
      if (event.ctrlKey || event.metaKey) moveAmount = 10; // Ctrl/Cmd키로 빠른 이동

      switch (event.key) {
        case 'ArrowUp':
          event.preventDefault();
          moveSelectedLayer('up', moveAmount);
          break;
        case 'ArrowDown':
          event.preventDefault();
          moveSelectedLayer('down', moveAmount);
          break;
        case 'ArrowLeft':
          event.preventDefault();
          moveSelectedLayer('left', moveAmount);
          break;
        case 'ArrowRight':
          event.preventDefault();
          moveSelectedLayer('right', moveAmount);
          break;
        case '+':
        case '=':
          event.preventDefault();
          scaleUpLayer(selectedLayerId);
          break;
        case '-':
          event.preventDefault();
          scaleDownLayer(selectedLayerId);
          break;
        case '0':
          event.preventDefault();
          resetLayerScale(selectedLayerId);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [selectedLayerId, isTeacherMode, moveSelectedLayer, scaleUpLayer, scaleDownLayer, resetLayerScale]);

  return {
    canvasRef,
    dragState,
    selectedLayerId,
    setSelectedLayerId,
    getLayerBounds,
    redrawCanvas,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleDoubleClick,
    handleLayerClick,
    scaleUpLayer,
    scaleDownLayer,
    resetLayerScale,
    moveSelectedLayer,
    baseImageLoaded // 기본 이미지 로드 상태 반환
  };
}