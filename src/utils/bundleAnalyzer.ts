// 번들 크기 및 성능 분석 도구
import React from 'react';

interface BundleInfo {
  components: Record<string, number>;
  totalSize: number;
  recommendations: string[];
}

export class BundleAnalyzer {
  private static instance: BundleAnalyzer | null = null;
  private componentSizes: Map<string, number> = new Map();
  private loadTimes: Map<string, number> = new Map();

  static getInstance(): BundleAnalyzer {
    if (!BundleAnalyzer.instance) {
      BundleAnalyzer.instance = new BundleAnalyzer();
    }
    return BundleAnalyzer.instance;
  }

  // 컴포넌트 크기 추적
  trackComponentSize(componentName: string, size: number) {
    this.componentSizes.set(componentName, size);
    
    if (import.meta.env?.DEV) {
      console.log(`📦 컴포넌트 크기 추적: ${componentName} = ${this.formatBytes(size)}`);
    }
  }

  // 컴포넌트 로드 시간 추적
  trackLoadTime(componentName: string, startTime: number) {
    const loadTime = performance.now() - startTime;
    this.loadTimes.set(componentName, loadTime);
    
    if (import.meta.env?.DEV) {
      console.log(`⏱️ 로드 시간: ${componentName} = ${loadTime.toFixed(2)}ms`);
    }
  }

  // 번들 정보 분석
  analyzeBundles(): BundleInfo {
    const components: Record<string, number> = {};
    let totalSize = 0;
    const recommendations: string[] = [];

    // 컴포넌트 크기 집계
    this.componentSizes.forEach((size, name) => {
      components[name] = size;
      totalSize += size;
    });

    // 권장사항 생성
    const sortedComponents = Array.from(this.componentSizes.entries())
      .sort(([, a], [, b]) => b - a);

    // 큰 컴포넌트 식별
    const largeComponents = sortedComponents.filter(([, size]) => size > 100 * 1024); // 100KB 이상
    if (largeComponents.length > 0) {
      recommendations.push(
        `🚨 큰 컴포넌트들: ${largeComponents.map(([name, size]) => 
          `${name} (${this.formatBytes(size)})`
        ).join(', ')} - 코드 분할을 고려하세요.`
      );
    }

    // 느린 로드 시간 식별
    const slowComponents = Array.from(this.loadTimes.entries())
      .filter(([, time]) => time > 1000) // 1초 이상
      .sort(([, a], [, b]) => b - a);
    
    if (slowComponents.length > 0) {
      recommendations.push(
        `⏰ 로드 시간이 긴 컴포넌트들: ${slowComponents.map(([name, time]) => 
          `${name} (${time.toFixed(0)}ms)`
        ).join(', ')} - 지연 로딩을 고려하세요.`
      );
    }

    // 전체 크기 경고
    if (totalSize > 1024 * 1024) { // 1MB 이상
      recommendations.push(
        `📦 전체 번들 크기가 ${this.formatBytes(totalSize)}입니다. 청크 분할을 고려하세요.`
      );
    }

    return {
      components,
      totalSize,
      recommendations
    };
  }

  // 성능 권장사항 생성
  generatePerformanceReport(): void {
    const analysis = this.analyzeBundles();
    
    if (import.meta.env?.DEV) {
      console.group('📊 번들 분석 리포트');
      console.log('전체 크기:', this.formatBytes(analysis.totalSize));
      console.table(analysis.components);
      
      if (analysis.recommendations.length > 0) {
        console.group('💡 최적화 권장사항');
        analysis.recommendations.forEach(rec => console.log(rec));
        console.groupEnd();
      }
      console.groupEnd();
    }
  }

  // 메모리 사용량 모니터링
  monitorMemoryUsage(): void {
    if (!('memory' in performance)) {
      console.warn('브라우저가 메모리 API를 지원하지 않습니다.');
      return;
    }

    const memoryInfo = (performance as any).memory;
    const usedMB = Math.round(memoryInfo.usedJSHeapSize / 1024 / 1024);
    const totalMB = Math.round(memoryInfo.totalJSHeapSize / 1024 / 1024);
    const limitMB = Math.round(memoryInfo.jsHeapSizeLimit / 1024 / 1024);
    
    const usagePercent = (memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit) * 100;

    if (import.meta.env?.DEV) {
      console.log(`🧠 메모리 사용량: ${usedMB}MB / ${limitMB}MB (${usagePercent.toFixed(1)}%)`);
    }

    // 메모리 사용량이 높으면 경고
    if (usagePercent > 75) {
      console.warn('⚠️ 높은 메모리 사용량 감지! 메모리 누수를 확인하세요.');
    }
  }

  // 바이트를 읽기 쉬운 형태로 변환
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // 코드 분할 추천
  recommendCodeSplitting(): string[] {
    const recommendations: string[] = [];
    const analysis = this.analyzeBundles();
    
    // 큰 컴포넌트들에 대한 권장사항
    const largeComponents = Object.entries(analysis.components)
      .filter(([, size]) => size > 50 * 1024) // 50KB 이상
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5); // 상위 5개

    if (largeComponents.length > 0) {
      recommendations.push('📦 다음 컴포넌트들을 React.lazy()로 지연 로딩하세요:');
      largeComponents.forEach(([name, size]) => {
        recommendations.push(`  - ${name} (${this.formatBytes(size)})`);
      });
    }

    // 라우트 기반 분할 권장
    recommendations.push('🛣️ 라우트 기반 코드 분할을 고려하세요:');
    recommendations.push('  - 교사 모드와 학생 모드 분리');
    recommendations.push('  - 아바타 조합기 별도 번들');
    recommendations.push('  - 관리자 도구들 별도 번들');

    return recommendations;
  }

  // 실시간 성능 모니터링 시작
  startPerformanceMonitoring(interval = 30000): void {
    setInterval(() => {
      this.monitorMemoryUsage();
      this.generatePerformanceReport();
    }, interval);
  }
}

// 전역 인스턴스
export const bundleAnalyzer = BundleAnalyzer.getInstance();

// 컴포넌트 래퍼 HOC
export function withBundleTracking<T extends object>(
  WrappedComponent: React.ComponentType<T>,
  componentName: string
) {
  return function BundleTrackedComponent(props: T) {
    const startTime = performance.now();
    
    React.useEffect(() => {
      bundleAnalyzer.trackLoadTime(componentName, startTime);
    }, []);

    return React.createElement(WrappedComponent, props);
  };
}