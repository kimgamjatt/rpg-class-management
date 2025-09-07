import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Lightbulb,
  Trophy,
  Target,
  Zap,
  Shield,
  Star,
  CheckCircle,
  ArrowRight,
  Smartphone,
  Monitor,
  Wifi,
  Download,
  QrCode,
  Link,
  Share,
  BookmarkPlus
} from 'lucide-react';

export function StudentAccessSummary() {
  const recommendations = [
    {
      title: '🥇 최고 추천: QR 코드',
      icon: <QrCode className="w-5 h-5 text-yellow-600" />,
      description: '가장 쉽고 빠른 방법',
      pros: ['스캔만으로 즉시 접근', '타이핑 실수 없음', '모든 연령대 사용 가능'],
      difficulty: '매우 쉬움',
      setup: '5분',
      reliability: '95%',
      details: [
        '온라인 QR 생성기 사용 (qr-code-generator.com 등)',
        '학생 개별 URL을 QR 코드로 변환',
        '교실 게시판이나 학습지에 인쇄',
        '가정통신문에 포함하여 배포'
      ]
    },
    {
      title: '🥈 안정적: 직접 URL + 북마크',
      icon: <BookmarkPlus className="w-5 h-5 text-blue-600" />,
      description: '한 번 설정하면 계속 사용',
      pros: ['100% 확실한 접근', '오프라인 지원', '빠른 재접근'],
      difficulty: '쉬움',
      setup: '10분',
      reliability: '100%',
      details: [
        '학생별 개별 URL 안내',
        '브라우저 북마크에 저장 지도',
        '여러 브라우저에 백업 저장',
        '북마크 이름을 "내 학급 페이지"로 설정'
      ]
    },
    {
      title: '🥉 편리함: 메신저 공유',
      icon: <Share className="w-5 h-5 text-green-600" />,
      description: '빠른 전달과 재전송 가능',
      pros: ['즉시 전달', '개별 맞춤', '재전송 용이'],
      difficulty: '쉬움',
      setup: '15분',
      reliability: '85%',
      details: [
        '학급 단체 메신저 그룹 활용',
        '각 학생에게 개별 URL 전송',
        '정기적인 리마인더 발송',
        '학부모와 함께 설정 안내'
      ]
    }
  ];

  const deviceSpecific = [
    {
      device: '스마트폰',
      icon: <Smartphone className="w-4 h-4" />,
      recommended: ['QR 코드 스캔', 'PWA 설치', '메신저 링크'],
      tips: [
        '홈화면에 추가하여 앱처럼 사용',
        '모바일 브라우저 북마크 활용',
        'WiFi 연결 확인 후 처음 접속'
      ]
    },
    {
      device: 'PC/노트북',
      icon: <Monitor className="w-4 h-4" />,
      recommended: ['직접 URL 입력', '북마크 저장', '브라우저 동기화'],
      tips: [
        '여러 브라우저에 백업 북마크',
        '학교와 집 PC 모두 설정',
        'Chrome/Edge 계정 동기화 활용'
      ]
    },
    {
      device: '태블릿',
      icon: <Target className="w-4 h-4" />,
      recommended: ['QR 코드', 'PWA 설치', '북마크'],
      tips: [
        '화면이 커서 QR 스캔 용이',
        '홈화면 위젯으로 추가',
        '가족 공용 기기인 경우 개별 북마크 폴더 생성'
      ]
    }
  ];

  const situations = [
    {
      situation: '인터넷이 느린 환경',
      icon: <Wifi className="w-4 h-4 text-orange-500" />,
      solution: 'PWA 설치 + 오프라인 기능 활용',
      description: '한 번 로드된 후 오프라인에서도 기본 기능 사용 가능'
    },
    {
      situation: '다양한 기기 사용',
      icon: <Monitor className="w-4 h-4 text-blue-500" />,
      solution: '북마크 동기화 + 여러 방법 병행',
      description: '구글 계정 등으로 북마크 동기화하고 QR코드도 병행'
    },
    {
      situation: '기술에 익숙하지 않은 학생',
      icon: <Shield className="w-4 h-4 text-green-500" />,
      solution: 'QR 코드 + 단계별 안내',
      description: '가장 간단한 QR 스캔 방법과 함께 상세한 그림 안내'
    },
    {
      situation: '가정에서 기기 공유',
      icon: <Smartphone className="w-4 h-4 text-purple-500" />,
      solution: '개별 북마크 폴더 + 빠른 접근',
      description: '학생별 북마크 폴더 생성하고 바탕화면 바로가기 만들기'
    }
  ];

  return (
    <div className="space-y-6">
      {/* 메인 추천 방법들 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2 text-purple-900">
          <Trophy className="w-5 h-5" />
          TOP 3 추천 방법
        </h3>
        
        <div className="grid gap-4">
          {recommendations.map((rec, index) => (
            <Card key={index} className="border-l-4 border-l-yellow-500">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {rec.icon}
                    {rec.title}
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline">{rec.difficulty}</Badge>
                    <Badge variant="secondary">설정 {rec.setup}</Badge>
                    <Badge variant="default">{rec.reliability} 성공률</Badge>
                  </div>
                </CardTitle>
                <p className="text-sm text-gray-600">{rec.description}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    주요 장점
                  </h4>
                  <ul className="text-sm space-y-1">
                    {rec.pros.map((pro, proIndex) => (
                      <li key={proIndex} className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        {pro}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-1">
                    <ArrowRight className="w-4 h-4 text-blue-500" />
                    구체적 실행 방법
                  </h4>
                  <ol className="list-decimal list-inside text-sm space-y-1">
                    {rec.details.map((detail, detailIndex) => (
                      <li key={detailIndex}>{detail}</li>
                    ))}
                  </ol>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* 기기별 맞춤 방법 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2 text-purple-900">
          <Target className="w-5 h-5" />
          기기별 맞춤 방법
        </h3>
        
        <div className="grid md:grid-cols-3 gap-4">
          {deviceSpecific.map((device, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {device.icon}
                  {device.device}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="font-medium text-sm mb-2">추천 방법:</h4>
                  <ul className="text-xs space-y-1">
                    {device.recommended.map((method, methodIndex) => (
                      <li key={methodIndex} className="flex items-center gap-2">
                        <Zap className="w-3 h-3 text-blue-500" />
                        {method}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium text-sm mb-2">팁:</h4>
                  <ul className="text-xs space-y-1">
                    {device.tips.map((tip, tipIndex) => (
                      <li key={tipIndex} className="flex items-start gap-2">
                        <Lightbulb className="w-3 h-3 text-yellow-500 mt-0.5" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* 상황별 해결책 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2 text-purple-900">
          <Shield className="w-5 h-5" />
          상황별 해결책
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          {situations.map((situation, index) => (
            <Card key={index} className="border-l-2 border-l-blue-500">
              <CardContent className="pt-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {situation.icon}
                    <h4 className="font-medium">{situation.situation}</h4>
                  </div>
                  <div className="text-sm">
                    <strong className="text-blue-700">해결책:</strong> {situation.solution}
                  </div>
                  <p className="text-xs text-gray-600">{situation.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* 실행 로드맵 */}
      <Alert className="border-green-200 bg-green-50">
        <CheckCircle className="h-4 w-4" />
        <AlertDescription>
          <div className="space-y-2">
            <strong className="text-green-800">권장 실행 순서:</strong>
            <ol className="list-decimal list-inside text-sm text-green-700 space-y-1">
              <li><strong>1단계:</strong> QR 코드 생성 및 교실 게시 (즉시 접근 가능)</li>
              <li><strong>2단계:</strong> 학생들이 처음 접속 시 북마크 저장 지도</li>
              <li><strong>3단계:</strong> 가능한 학생들은 PWA로 홈화면에 추가</li>
              <li><strong>4단계:</strong> 가정통신문으로 학부모에게 안내</li>
              <li><strong>5단계:</strong> 정기적으로 접속 확인 및 문제 해결</li>
            </ol>
          </div>
        </AlertDescription>
      </Alert>

      {/* 현재 상황 안내 */}
      <Alert className="border-blue-200 bg-blue-50">
        <Download className="h-4 w-4" />
        <AlertDescription>
          <strong>현재 Figma 미리보기 제약사항:</strong> 클립보드 API와 일부 URL 생성 기능이 제한됩니다. 
          실제 웹사이트로 배포하면 모든 기능이 완벽하게 작동하며, 위의 모든 방법들을 원활하게 사용할 수 있습니다.
        </AlertDescription>
      </Alert>
    </div>
  );
}