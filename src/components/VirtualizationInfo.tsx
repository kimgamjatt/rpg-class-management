import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Info, 
  Zap, 
  Monitor, 
  Eye, 
  Settings, 
  ChevronDown, 
  ChevronUp,
  CheckCircle,
  Layers,
  BarChart3
} from 'lucide-react';

interface VirtualizationInfoProps {
  className?: string;
  totalItems: number;
  visibleItems: number;
  memoryReduction: number; // 백분율
}

export function VirtualizationInfo({ 
  className = '', 
  totalItems, 
  visibleItems, 
  memoryReduction 
}: VirtualizationInfoProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const benefits = [
    {
      icon: Zap,
      title: '빠른 렌더링',
      description: '화면에 보이는 항목만 렌더링하여 성능 최적화',
      improvement: '렌더링 속도 최대 10배 향상'
    },
    {
      icon: Monitor,
      title: '메모리 절약',
      description: '불필요한 DOM 요소를 생성하지 않아 메모리 사용량 감소',
      improvement: `메모리 사용량 ${memoryReduction}% 감소`
    },
    {
      icon: Eye,
      title: '부드러운 스크롤',
      description: '가상화를 통한 일관된 스크롤 성능 제공',
      improvement: '60 FPS 일정한 스크롤 성능'
    },
    {
      icon: Layers,
      title: '확장성',
      description: '수천 개의 항목도 부드럽게 처리',
      improvement: '무제한 데이터 처리 가능'
    }
  ];

  const technicalDetails = [
    {
      label: '가상화 기술',
      value: '네이티브 스크롤 기반 가상화'
    },
    {
      label: '렌더링 전략',
      value: '오버스캔을 통한 미리 렌더링'
    },
    {
      label: '성능 모니터링',
      value: 'FPS, 메모리, 렌더링 시간 실시간 추적'
    },
    {
      label: '반응형 지원',
      value: '컨테이너 크기에 따른 동적 그리드'
    }
  ];

  if (!isExpanded) {
    return (
      <Card className={`bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 ${className}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Zap className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-blue-900">가상화 시스템 활성</h3>
                <p className="text-sm text-blue-700">
                  {totalItems}개 중 {visibleItems}개만 렌더링하여 성능 최적화
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-800">
                <CheckCircle className="w-3 h-3 mr-1" />
                활성
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(true)}
                className="text-blue-600 hover:text-blue-700"
              >
                <Info className="w-4 h-4 mr-1" />
                자세히
                <ChevronDown className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 ${className}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Zap className="w-6 h-6" />
            가상화 시스템 정보
            <Badge className="bg-green-100 text-green-800">
              <CheckCircle className="w-3 h-3 mr-1" />
              활성
            </Badge>
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(false)}
            className="text-blue-600 hover:text-blue-700"
          >
            축소
            <ChevronUp className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* 현재 상태 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white rounded-lg border border-blue-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{totalItems}</div>
              <div className="text-sm text-blue-800">총 항목 수</div>
            </div>
          </div>
          <div className="p-4 bg-white rounded-lg border border-green-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{visibleItems}</div>
              <div className="text-sm text-green-800">렌더링된 항목</div>
            </div>
          </div>
          <div className="p-4 bg-white rounded-lg border border-purple-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{memoryReduction}%</div>
              <div className="text-sm text-purple-800">메모리 절약</div>
            </div>
          </div>
        </div>

        {/* 장점 */}
        <div>
          <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            가상화의 장점
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {benefits.map((benefit, index) => {
              const IconComponent = benefit.icon;
              return (
                <div key={index} className="p-3 bg-white rounded-lg border border-blue-100">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                      <IconComponent className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h5 className="font-medium text-blue-900 mb-1">{benefit.title}</h5>
                      <p className="text-sm text-blue-700 mb-2">{benefit.description}</p>
                      <Badge className="bg-green-100 text-green-800 text-xs">
                        {benefit.improvement}
                      </Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 기술적 세부사항 */}
        <div>
          <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
            <Settings className="w-4 h-4" />
            기술적 구현
          </h4>
          <div className="space-y-2">
            {technicalDetails.map((detail, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-white rounded-lg border border-blue-100">
                <span className="font-medium text-blue-800">{detail.label}</span>
                <span className="text-sm text-blue-600">{detail.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 추가 정보 */}
        <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <h5 className="font-medium text-yellow-800 mb-2">💡 알아두세요!</h5>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• 가상화는 데이터가 50개 이상일 때 자동으로 활성화됩니다</li>
            <li>• 스크롤할 때만 새로운 항목이 렌더링되어 부드러운 성능을 제공합니다</li>
            <li>• 브라우저 메모리 부족 현상을 예방하고 전체적인 시스템 안정성을 향상시킵니다</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}