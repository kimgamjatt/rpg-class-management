// 원드라이브 이미지 서비스
export interface OneDriveImage {
  id: string;
  name: string;
  url: string;
  downloadUrl: string;
  category: string;
  size: number;
  lastModified: string;
}

export interface OneDriveConfig {
  sharedFolderUrl: string;
  accessToken?: string;
  isConfigured: boolean;
}

export class OneDriveImageService {
  private config: OneDriveConfig;

  constructor() {
    // localStorage에서 설정 불러오기
    const savedConfig = localStorage.getItem('onedrive-config');
    this.config = savedConfig ? JSON.parse(savedConfig) : {
      sharedFolderUrl: '',
      isConfigured: false
    };
  }

  // 설정 저장
  saveConfig(config: Partial<OneDriveConfig>) {
    this.config = { ...this.config, ...config };
    localStorage.setItem('onedrive-config', JSON.stringify(this.config));
  }

  // 현재 설정 가져오기
  getConfig(): OneDriveConfig {
    return this.config;
  }

  // 원드라이브 공유 URL을 직접 접근 가능한 URL로 변환
  convertToDirectUrl(shareUrl: string): string {
    try {
      // 원드라이브 공유 링크 패턴 감지 및 변환
      if (shareUrl.includes('1drv.ms') || shareUrl.includes('onedrive.live.com')) {
        // 공유 링크를 직접 다운로드 링크로 변환
        const base64 = btoa(shareUrl).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
        return `https://api.onedrive.com/v1.0/shares/u!${base64}/root/content`;
      }
      return shareUrl;
    } catch (error) {
      console.warn('URL 변환 실패:', error);
      return shareUrl;
    }
  }

  // 폴더에서 이미지 목록 가져오기 (시뮬레이션)
  async fetchImagesFromFolder(): Promise<OneDriveImage[]> {
    if (!this.config.isConfigured || !this.config.sharedFolderUrl) {
      throw new Error('원드라이브 설정이 필요합니다');
    }

    try {
      // 실제 구현에서는 OneDrive API를 호출해야 하지만,
      // 여기서는 시뮬레이션 데이터를 반환합니다
      return this.generateMockImages();
    } catch (error) {
      console.error('이미지 가져오기 실패:', error);
      throw error;
    }
  }

  // 목 데이터 생성 (실제로는 OneDrive API 응답)
  private generateMockImages(): OneDriveImage[] {
    const categories = ['hair', 'face', 'clothes', 'shoes', 'accessory', 'pet'];
    const images: OneDriveImage[] = [];

    // 캐릭터 아이템에 적합한 이미지 URL들 (Unsplash)
    const sampleImages = {
      hair: [
        'https://images.unsplash.com/photo-1606813995310-5734aa6a7922?w=400', // 애니메이션 헤어 액세서리
        'https://images.unsplash.com/photo-1594736797933-d0d7c6e4c4c9?w=400', // 귀여운 헤어밴드
        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400', // 헤어클립
        'https://images.unsplash.com/photo-1619895862022-09114b41f16f?w=400', // 헤어리본
        'https://images.unsplash.com/photo-1560264280-88b68371db39?w=400'  // 헤어타이
      ],
      face: [
        'https://images.unsplash.com/photo-1631406630775-f320509291ef?w=400', // 귀여운 얼굴 액세서리
        'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=400', // 안경 액세서리
        'https://images.unsplash.com/photo-1521119989659-a83eee488004?w=400', // 마스크 액세서리
        'https://images.unsplash.com/photo-1554151228-14d9def656e4?w=400', // 페이스 스티커
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400'  // 페이스 파우더
      ],
      clothes: [
        'https://images.unsplash.com/photo-1667890786332-42c2cbd8d695?w=400', // 카와이 의상
        'https://images.unsplash.com/photo-1583743814966-8936f37f86df?w=400', // 귀여운 티셔츠
        'https://images.unsplash.com/photo-1571455786673-1d0d7467e2d4?w=400', // 드레스
        'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400', // 재킷
        'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400'  // 코트
      ],
      shoes: [
        'https://images.unsplash.com/photo-1583615627073-0067376169cc?w=400', // 귀여운 신발
        'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400', // 스니커즈
        'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400', // 부츠
        'https://images.unsplash.com/photo-1543508282-6319a3e2621f?w=400', // 샌들
        'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=400'  // 슬리퍼
      ],
      accessory: [
        'https://images.unsplash.com/photo-1691370298583-4364b396e1e3?w=400', // 카와이 액세서리
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400', // 목걸이
        'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400', // 팔찌
        'https://images.unsplash.com/photo-1506629905496-f1b92fc24081?w=400', // 반지
        'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400'  // 귀걸이
      ],
      pet: [
        'https://images.unsplash.com/photo-1656910210278-37697901ccdb?w=400', // 귀여운 애완동물
        'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400', // 강아지
        'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400', // 고양이
        'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400', // 토끼
        'https://images.unsplash.com/photo-1511044568932-338cba0ad803?w=400'  // 새
      ]
    };

    const rarityPrefixes = ['', 'rare_', 'epic_', 'legendary_'];

    categories.forEach(category => {
      const categoryImages = sampleImages[category as keyof typeof sampleImages];
      
      for (let i = 0; i < 5; i++) {
        const rarity = rarityPrefixes[Math.floor(Math.random() * rarityPrefixes.length)];
        const itemName = `${rarity}${category}_아이템_${i + 1}`;
        
        images.push({
          id: `${category}_${i + 1}`,
          name: `${itemName}.png`,
          url: `${this.config.sharedFolderUrl}/${category}/${itemName}.png`,
          downloadUrl: `https://1drv.ms/i/s!AmZ1234567890_${category}${String(i + 1).padStart(3, '0')}?embed=1&width=400&height=400`,
          category,
          size: Math.floor(Math.random() * 500000) + 100000, // 100KB~600KB
          lastModified: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
        });
      }
    });

    return images;
  }

  // 이미지 URL 검증
  async validateImageUrl(url: string): Promise<boolean> {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      return response.ok && response.headers.get('content-type')?.startsWith('image/');
    } catch {
      return false;
    }
  }

  // 폴더 구조에서 카테고리 추출
  extractCategoryFromPath(path: string): string {
    const pathParts = path.split('/');
    const possibleCategories = ['hair', 'face', 'clothes', 'shoes', 'accessory', 'pet', '헤어', '얼굴', '의상', '신발', '액세서리', '펫'];
    
    for (const part of pathParts) {
      const lowerPart = part.toLowerCase();
      if (possibleCategories.includes(lowerPart)) {
        // 한글 카테고리를 영문으로 변환
        const categoryMap: { [key: string]: string } = {
          '헤어': 'hair',
          '얼굴': 'face', 
          '의상': 'clothes',
          '신발': 'shoes',
          '액세서리': 'accessory',
          '펫': 'pet'
        };
        return categoryMap[part] || lowerPart;
      }
    }
    
    return 'misc'; // 기본 카테고리
  }

  // 이미지 메타데이터 추출
  extractImageMetadata(filename: string): { name: string; rarity: string; price: number } {
    const baseName = filename.replace(/\.[^/.]+$/, ''); // 확장자 제거
    
    // 파일명에서 등급 추출 (rare_, epic_, legendary_ 접두사)
    let rarity = 'common';
    let name = baseName;
    let price = 100;

    if (baseName.includes('rare_')) {
      rarity = 'rare';
      name = baseName.replace('rare_', '');
      price = 200;
    } else if (baseName.includes('epic_')) {
      rarity = 'epic'; 
      name = baseName.replace('epic_', '');
      price = 500;
    } else if (baseName.includes('legendary_')) {
      rarity = 'legendary';
      name = baseName.replace('legendary_', '');
      price = 10; // 다이아몬드로 판매
    }

    // 언더스코어를 공백으로 변환
    name = name.replace(/_/g, ' ');
    
    return { name, rarity, price };
  }

  // 실제 OneDrive API 호출 (실제 구현시 사용)
  async callOneDriveAPI(endpoint: string, options: RequestInit = {}): Promise<any> {
    if (!this.config.accessToken) {
      throw new Error('OneDrive 액세스 토큰이 필요합니다');
    }

    const response = await fetch(`https://graph.microsoft.com/v1.0${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.config.accessToken}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) {
      throw new Error(`OneDrive API 오류: ${response.statusText}`);
    }

    return response.json();
  }
}

// 싱글톤 인스턴스
export const oneDriveService = new OneDriveImageService();