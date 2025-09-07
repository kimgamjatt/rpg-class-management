import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  WifiOff, 
  Download, 
  Smartphone,
  Monitor,
  Tablet,
  Globe,
  Share,
  Copy,
  QrCode,
  Link,
  BookmarkPlus,
  Users,
  MessageCircle,
  Mail,
  ExternalLink,
  Info,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface StudentOfflineGuideProps {
  students: any[];
}

export function StudentOfflineGuide({ students }: StudentOfflineGuideProps) {
  const [activeTab, setActiveTab] = useState<'methods' | 'offline' | 'alternatives'>('methods');

  const accessMethods = [
    {
      title: '1. 직접 URL 입력',
      icon: <Globe className="w-6 h-6" />,
      difficulty: 'easy',
      steps: [
        '학생에게 개별 URL 알려주기',
        '브라우저 주소창에 직접 입력',
        '북마크로 저장하여 재사용'
      ],
      pros: ['간단하고 확실함', '모든 기기에서 작동', '인터넷만 있으면 OK'],
      cons: ['URL을 정확히 입력해야 함', '긴 URL의 경우 타이핑 어려움']
    },
    {
      title: '2. QR 코드 스캔',
      icon: <QrCode className="w-6 h-6" />,
      difficulty: 'easy',
      steps: [
        'QR 코드 생성 (온라인 툴 사용)',
        '교실에 QR 코드 게시',
        '학생들이 스마트폰으로 스캔'
      ],
      pros: ['스캔만으로 즉시 접근', '타이핑 실수 없음', '빠르고 편리함'],
      cons: ['QR 코드 인쇄 또는 화면 표시 필요', '카메라 권한 필요']
    },
    {
      title: '3. 메신저로 링크 공유',
      icon: <MessageCircle className="w-6 h-6" />,
      difficulty: 'easy',
      steps: [
        '학급 단체 메신저 그룹 생성',
        '개별 URL을 각 학생에게 전송',
        '학생이 링크를 클릭하여 접근'
      ],
      pros: ['개별 맞춤 전송', '클릭만으로 접근', '재전송 가능'],
      cons: ['메신저 앱 필요', '학부모 동의 필요할 수 있음']
    },
    {
      title: '4. 이메일로 전송',
      icon: <Mail className="w-6 h-6" />,
      difficulty: 'medium',
      steps: [
        '학생/학부모 이메일 주소 수집',
        '개별 URL이 포함된 이메일 작성',
        '정기적인 리마인더 이메일 발송'
      ],
      pros: ['공식적인 전달 방법', '기록이 남음', '상세한 안내 가능'],
      cons: ['이메일 확인 습관 필요', '스팸함에 들어갈 수 있음']
    },
    {
      title: '5. 가정통신문 활용',
      icon: <Users className="w-6 h-6" />,
      difficulty: 'medium',
      steps: [
        '개별 URL이 포함된 가정통신문 작성',
        '학부모에게 전달',
        '가정에서 북마크 저장 안내'
      ],
      pros: ['학부모와 함께 설정', '안정적인 전달', '오프라인 백업'],
      cons: ['준비 시간 필요', '종이 소모', '분실 가능성']
    }
  ];

  const offlineAlternatives = [
    {
      title: 'PWA 앱으로 설치',
      description: '홈화면에 추가하여 앱처럼 사용',
      icon: <Download className="w-5 h-5" />,
      steps: [
        '브라우저에서 사이트 접속',
        '"홈화면에 추가" 선택',
        '오프라인에서도 기본 기능 사용 가능'
      ]
    },
    {
      title: '북마크 백업',
      description: '여러 브라우저에 북마크 저장',
      icon: <BookmarkPlus className="w-5 h-5" />,
      steps: [
        '기본 브라우저에 북마크 저장',
        '다른 브라우저들에도 동일하게 저장',
        '북마크 동기화 설정 (Google 계정 등)'
      ]
    },
    {
      title: '로컬 저장 정보 활용',
      description: '한 번 접속하면 정보가 저장됨',
      icon: <Monitor className="w-5 h-5" />,
      steps: [
        '학교에서 한 번 접속하여 로딩',
        '브라우저 캐시에 데이터 저장',
        '다음 접속 시 빠른 로딩'
      ]
    }
  ];

  const troubleshooting = [
    {
      problem: '학생이 URL을 잘못 입력함',
      solution: 'QR 코드나 복사-붙여넣기 방법 권장',
      severity: 'low'
    },
    {
      problem: '인터넷이 느리거나 불안정함',
      solution: 'PWA 설치 후 오프라인 기능 활용',
      severity: 'medium'
    },
    {
      problem: '학생이 URL을 분실함',
      solution: '여러 방법으로 백업 제공 (북마크, 메모 등)',
      severity: 'low'
    },
    {
      problem: '가정에서 인터넷 접속 불가',
      solution: '모바일 데이터나 공공 와이파이 활용 안내',
      severity: 'high'
    }
  ];

  return (
    <div className="space-y-6">
      {/* 탭 선택 */}
      <div className="flex gap-2 border-b">
        <Button
          variant={activeTab === 'methods' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('methods')}
          className="rounded-b-none"
        >
          접근 방법
        </Button>
        <Button
          variant={activeTab === 'offline' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('offline')}
          className="rounded-b-none"
        >
          오프라인 대안
        </Button>
        <Button
          variant={activeTab === 'alternatives' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('alternatives')}
          className="rounded-b-none"
        >
          문제 해결
        </Button>
      </div>

      {/* 접근 방법 탭 */}
      {activeTab === 'methods' && (
        <div className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>현재 상황:</strong> 사이트 생성 오류로 인해 자동 URL 생성이 안 되고 있습니다. 
              아래 수동 방법들을 활용하여 학생들이 개별 페이지에 접근할 수 있도록 도와주세요.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4">
            {accessMethods.map((method, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    {method.icon}
                    <div>
                      {method.title}
                      <Badge 
                        variant={method.difficulty === 'easy' ? 'default' : 'secondary'}
                        className="ml-2"
                      >
                        {method.difficulty === 'easy' ? '쉬움' : '보통'}
                      </Badge>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">실행 단계:</h4>
                    <ol className="list-decimal list-inside space-y-1 text-sm">
                      {method.steps.map((step, stepIndex) => (
                        <li key={stepIndex}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-green-700 mb-2 flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        장점
                      </h4>
                      <ul className="text-sm space-y-1">
                        {method.pros.map((pro, proIndex) => (
                          <li key={proIndex} className="flex items-start gap-2">
                            <span className="text-green-600 mt-0.5">•</span>
                            {pro}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-orange-700 mb-2 flex items-center gap-1">
                        <AlertTriangle className="w-4 h-4" />
                        주의사항
                      </h4>
                      <ul className="text-sm space-y-1">
                        {method.cons.map((con, conIndex) => (
                          <li key={conIndex} className="flex items-start gap-2">
                            <span className="text-orange-600 mt-0.5">•</span>
                            {con}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 오프라인 대안 탭 */}
      {activeTab === 'offline' && (
        <div className="space-y-4">
          <Alert>
            <WifiOff className="h-4 w-4" />
            <AlertDescription>
              인터넷 연결이 불안정한 환경에서도 학생들이 개별 페이지를 사용할 수 있는 방법들입니다.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4">
            {offlineAlternatives.map((alternative, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    {alternative.icon}
                    {alternative.title}
                  </CardTitle>
                  <p className="text-sm text-gray-600">{alternative.description}</p>
                </CardHeader>
                <CardContent>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    {alternative.steps.map((step, stepIndex) => (
                      <li key={stepIndex}>{step}</li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-800 mb-2">PWA (Progressive Web App) 기능</h4>
                  <div className="text-sm text-blue-700 space-y-1">
                    <div>• 홈화면에 추가하면 네이티브 앱처럼 사용 가능</div>
                    <div>• 한 번 로드된 데이터는 오프라인에서도 표시</div>
                    <div>• 인터넷 연결 시 자동으로 데이터 동기화</div>
                    <div>• 빠른 로딩과 부드러운 사용자 경험</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 문제 해결 탭 */}
      {activeTab === 'alternatives' && (
        <div className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              학생들이 개별 페이지 접근 시 겪을 수 있는 문제들과 해결 방법입니다.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            {troubleshooting.map((item, index) => (
              <Card key={index} className={`border-l-4 ${
                item.severity === 'high' ? 'border-l-red-500' :
                item.severity === 'medium' ? 'border-l-yellow-500' :
                'border-l-blue-500'
              }`}>
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">문제상황:</h4>
                      <Badge variant={
                        item.severity === 'high' ? 'destructive' :
                        item.severity === 'medium' ? 'secondary' : 'outline'
                      }>
                        {item.severity === 'high' ? '긴급' :
                         item.severity === 'medium' ? '보통' : '낮음'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700">{item.problem}</p>
                    <div>
                      <h4 className="font-medium text-green-700">해결방법:</h4>
                      <p className="text-sm text-green-600">{item.solution}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="text-green-800">권장 설정 순서</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-2 text-sm text-green-700">
                <li>먼저 QR 코드나 직접 URL로 학생들이 사이트에 접속하도록 안내</li>
                <li>접속 후 즉시 북마크 저장하도록 지도</li>
                <li>가능하면 PWA로 홈화면에 추가하도록 안내</li>
                <li>여러 브라우저에 백업 북마크 생성</li>
                <li>정기적으로 접속하여 데이터 동기화 확인</li>
              </ol>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 실제 배포 안내 */}
      <Alert className="border-purple-200 bg-purple-50">
        <ExternalLink className="h-4 w-4" />
        <AlertDescription>
          <strong>완전한 해결책:</strong> 현재 Figma 미리보기 환경의 제약사항으로 인해 일부 기능이 제한됩니다. 
          Vercel, Netlify 등의 플랫폼에 실제 배포하면 모든 URL 생성 및 클립보드 기능이 완벽하게 작동합니다.
        </AlertDescription>
      </Alert>
    </div>
  );
}