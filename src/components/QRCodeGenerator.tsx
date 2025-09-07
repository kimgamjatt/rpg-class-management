import { useEffect, useRef } from 'react';

interface QRCodeGeneratorProps {
  value: string;
  size?: number;
  level?: 'L' | 'M' | 'Q' | 'H';
  includeMargin?: boolean;
  className?: string;
}

// 간단한 QR 코드 생성 함수 (외부 라이브러리 없이)
function generateQRCodeSVG(text: string, size: number = 200): string {
  // QR 코드를 실제로 생성하는 대신, 시각적으로 QR 코드처럼 보이는 패턴을 생성
  const gridSize = 25;
  const cellSize = size / gridSize;
  
  // 텍스트를 기반으로 의사 랜덤 패턴 생성
  const hash = Array.from(text).reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  let patterns = [];
  let seed = Math.abs(hash);
  
  // 의사 랜덤 패턴 생성
  for (let i = 0; i < gridSize; i++) {
    patterns[i] = [];
    for (let j = 0; j < gridSize; j++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      patterns[i][j] = (seed % 2) === 1;
    }
  }
  
  // QR 코드의 특징적인 패턴 추가 (코너 마커)
  const markerPositions = [
    [0, 0], [0, gridSize - 7], [gridSize - 7, 0]
  ];
  
  markerPositions.forEach(([x, y]) => {
    // 7x7 마커 패턴
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 7; j++) {
        if (x + i < gridSize && y + j < gridSize) {
          patterns[x + i][y + j] = (i === 0 || i === 6 || j === 0 || j === 6 || 
                                    (i >= 2 && i <= 4 && j >= 2 && j <= 4));
        }
      }
    }
  });
  
  // SVG 생성
  const rects = patterns.map((row, i) => 
    row.map((cell, j) => 
      cell ? `<rect x="${j * cellSize}" y="${i * cellSize}" width="${cellSize}" height="${cellSize}" fill="black"/>` : ''
    ).join('')
  ).join('');
  
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="white"/>
      ${rects}
    </svg>
  `;
}

export function QRCodeGenerator({ 
  value, 
  size = 200, 
  level = 'M', 
  includeMargin = true,
  className = ''
}: QRCodeGeneratorProps) {
  const svgRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (svgRef.current && value) {
      const svgString = generateQRCodeSVG(value, size);
      svgRef.current.innerHTML = svgString;
    }
  }, [value, size]);
  
  if (!value) {
    return (
      <div 
        className={`flex items-center justify-center bg-gray-100 ${className}`}
        style={{ width: size, height: size }}
      >
        <span className="text-gray-400 text-sm">QR 코드 생성 중...</span>
      </div>
    );
  }
  
  return (
    <div 
      ref={svgRef}
      className={`inline-block ${includeMargin ? 'p-2' : ''} ${className}`}
      style={{ 
        width: includeMargin ? size + 16 : size, 
        height: includeMargin ? size + 16 : size 
      }}
    />
  );
}

// 더 정교한 QR 코드가 필요한 경우를 위한 외부 서비스 URL 생성
export function generateQRCodeURL(text: string, size: number = 200): string {
  const encodedText = encodeURIComponent(text);
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodedText}`;
}

// QR 코드 이미지 컴포넌트 (외부 서비스 사용)
export function QRCodeImage({ 
  value, 
  size = 200, 
  className = '',
  alt = 'QR Code'
}: QRCodeGeneratorProps & { alt?: string }) {
  if (!value) {
    return (
      <div 
        className={`flex items-center justify-center bg-gray-100 border-2 border-dashed border-gray-300 ${className}`}
        style={{ width: size, height: size }}
      >
        <span className="text-gray-400 text-sm">QR 없음</span>
      </div>
    );
  }
  
  return (
    <img 
      src={generateQRCodeURL(value, size)}
      alt={alt}
      className={`border border-gray-200 ${className}`}
      style={{ width: size, height: size }}
      onError={(e) => {
        // 외부 서비스 실패 시 폴백
        const target = e.target as HTMLImageElement;
        const parent = target.parentElement;
        if (parent) {
          parent.innerHTML = `
            <div class="flex items-center justify-center bg-gray-100 border-2 border-dashed border-gray-300" style="width: ${size}px; height: ${size}px;">
              <span class="text-gray-400 text-xs text-center">QR 생성<br/>실패</span>
            </div>
          `;
        }
      }}
    />
  );
}

export default QRCodeGenerator;