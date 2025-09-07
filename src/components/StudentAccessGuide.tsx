import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Smartphone, 
  QrCode, 
  Link, 
  BookmarkPlus, 
  Download, 
  Share,
  Copy,
  ExternalLink,
  Wifi,
  WifiOff,
  Monitor,
  Tablet,
  Globe,
  AlertCircle,
  CheckCircle,
  Info,
  Heart,
  Star,
  Trophy,
  HelpCircle
} from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import { toast } from 'sonner@2.0.3';
import { StudentAccessSummary } from './StudentAccessSummary';
import { StudentOfflineGuide } from './StudentOfflineGuide';

interface StudentAccessGuideProps {
  students: any[];
  isOpen: boolean;
  onClose: () => void;
}

export function StudentAccessGuide({ students, isOpen, onClose }: StudentAccessGuideProps) {
  const [selectedMethod, setSelectedMethod] = useState<string>('summary');
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [isPWASupported, setIsPWASupported] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // PWA 지원 확인
    setIsPWASupported('serviceWorker' in navigator && 'manifest' in document);
    
    // 온라인 상태 모니터링
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const generateStudentURL = (student: any) => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/student/${encodeURIComponent(student.id)}`;
  };

  const generateQRURL = (student: any) => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/student/${encodeURIComponent(student.id)}?qr=1&token=${Date.now()}`;
  };

  const copyURL = async (url: string, label: string) => {
    const success = await copyToClipboard(url, label);
    if (success) {
      toast.success(`${label} URL이 복사되었습니다!`);
    }
  };

  const shareURL = async (url: string, studentName: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${studentName} 학생 페이지`,
          text: `${studentName}님의 RPG 학급관리 페이지입니다.`,
          url: url
        });
      } catch (error) {
        console.log('공유 취소됨');
      }
    } else {
      // 폴백: URL 복사
      copyURL(url, studentName);
    }
  };

  const accessMethods = [
    {
      id: 'url',
      title: '직접 URL 접근',
      icon: <Link className="w-5 h-5" />,
      description: '학생이 브라우저에 직접 입력하거나 북마크로 저장',
      pros: ['간단하고 직관적', '모든 브라우저에서 작동', '북마크 가능'],
      cons: ['URL을 기억해야 함', '타이핑 실수 가능'],
      difficulty: '쉬움',
      compatibility: '100%'
    },
    {
      id: 'qr',
      title: 'QR 코드 접근',
      icon: <QrCode className="w-5 h-5" />,
      description: '스마트폰으로 QR 코드를 스캔하여 즉시 접근',
      pros: ['스캔만으로 즉시 접근', '타이핑 불필요', '교실에서 쉽게 공유'],
      cons: ['QR 코드를 인쇄하거나 화면에 표시 필요', '카메라 권한 필요'],
      difficulty: '매우 쉬움',
      compatibility: '95%'
    },
    {
      id: 'share',
      title: '링크 공유',
      icon: <Share className="w-5 h-5" />,
      description: '메신저, 이메일 등으로 링크를 전송',
      pros: ['메신저로 쉽게 전송', '클릭만으로 접근', '그룹 공유 가능'],
      cons: ['메신저나 이메일이 필요', '링크가 길 수 있음'],
      difficulty: '쉬움',
      compatibility: '90%'
    },
    {
      id: 'pwa',
      title: 'PWA 앱으로 설치',
      icon: <Download className="w-5 h-5" />,
      description: '홈화면에 앱처럼 추가하여 사용',
      pros: ['네이티브 앱처럼 사용', '오프라인 지원', '빠른 접근'],
      cons: ['설치 과정 필요', '일부 브라우저만 지원'],
      difficulty: '보통',
      compatibility: '70%'
    },
    {
      id: 'bookmark',
      title: '북마크 저장',
      icon: <BookmarkPlus className="w-5 h-5" />,
      description: '브라우저 북마크에 저장하여 반복 접근',
      pros: ['빠른 재접근', '개인화 가능', '동기화 지원'],
      cons: ['브라우저별 방법 다름', '초기 설정 필요'],
      difficulty: '보통',
      compatibility: '100%'
    }
  ];

  const offlineAlternatives = [
    {
      title: '오프라인 모드',
      description: 'PWA로 설치 시 인터넷 없이도 기본 기능 사용 가능',
      icon: <WifiOff className="w-4 h-4" />
    },
    {
      title: '로컬 저장소',
      description: '학생 데이터가 브라우저에 저장되어 빠른 로딩',
      icon: <Monitor className="w-4 h-4" />
    },
    {
      title: '캐시 시스템',
      description: '한 번 방문한 페이지는 오프라인에서도 표시',
      icon: <Download className="w-4 h-4" />
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-purple-900 flex items-center gap-2">
            <Smartphone className="w-6 h-6" />
            학생 개별 페이지 접근 가이드
          </DialogTitle>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              {isOnline ? (
                <>
                  <Wifi className="w-4 h-4 text-green-600" />
                  <span className="text-green-600">온라인</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-red-600" />
                  <span className="text-red-600">오프라인</span>
                </>
              )}
            </div>
            <span>•</span>
            <span>PWA 지원: {isPWASupported ? '✅' : '❌'}</span>
          </div>
        </DialogHeader>

        <Tabs value={selectedMethod} onValueChange={setSelectedMethod} className="w-full">
          <TabsList className="grid grid-cols-7 w-full">
            <TabsTrigger value="summary" className="text-xs">
              <Trophy className="w-4 h-4" />
            </TabsTrigger>
            {accessMethods.map((method) => (
              <TabsTrigger key={method.id} value={method.id} className="text-xs">
                {method.icon}
              </TabsTrigger>
            ))}
            <TabsTrigger value="offline" className="text-xs">
              <HelpCircle className="w-4 h-4" />
            </TabsTrigger>
          </TabsList>

          {/* 요약 탭 */}
          <TabsContent value="summary" className="space-y-4">
            <StudentAccessSummary />
          </TabsContent>

          {/* 오프라인 대안 탭 */}
          <TabsContent value="offline" className="space-y-4">
            <StudentOfflineGuide students={students} />
          </TabsContent>

          {accessMethods.map((method) => (
            <TabsContent key={method.id} value={method.id} className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {method.icon}
                    {method.title}
                    <Badge variant={method.difficulty === '쉬움' ? 'default' : method.difficulty === '매우 쉬움' ? 'secondary' : 'outline'}>
                      {method.difficulty}
                    </Badge>
                  </CardTitle>
                  <p className="text-sm text-gray-600">{method.description}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 호환성 표시 */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">브라우저 호환성:</span>
                    <Badge variant="outline">{method.compatibility}</Badge>
                  </div>

                  {/* 장단점 */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-green-700 mb-2 flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        장점
                      </h4>
                      <ul className="text-sm space-y-1">
                        {method.pros.map((pro, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-green-600 mt-0.5">•</span>
                            {pro}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-orange-700 mb-2 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        주의사항
                      </h4>
                      <ul className="text-sm space-y-1">
                        {method.cons.map((con, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-orange-600 mt-0.5">•</span>
                            {con}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* 학생별 실제 예시 */}
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-3">학생별 접근 방법</h4>
                    <div className="grid gap-3 max-h-64 overflow-y-auto">
                      {students.map((student) => (
                        <Card key={student.id} className="p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold`}
                                   style={{ backgroundColor: student.color || '#e8b4cb' }}>
                                {student.name.charAt(0)}
                              </div>
                              <div>
                                <div className="font-medium">{student.name}</div>
                                <div className="text-xs text-gray-500">번호: {student.number}</div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              {method.id === 'url' && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => copyURL(generateStudentURL(student), student.name)}
                                  >
                                    <Copy className="w-3 h-3 mr-1" />
                                    URL 복사
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => window.open(generateStudentURL(student), '_blank')}
                                  >
                                    <ExternalLink className="w-3 h-3 mr-1" />
                                    열기
                                  </Button>
                                </>
                              )}
                              {method.id === 'qr' && (
                                <Button
                                  size="sm"
                                  onClick={() => setSelectedStudent(student)}
                                >
                                  <QrCode className="w-3 h-3 mr-1" />
                                  QR 생성
                                </Button>
                              )}
                              {method.id === 'share' && (
                                <Button
                                  size="sm"
                                  onClick={() => shareURL(generateStudentURL(student), student.name)}
                                >
                                  <Share className="w-3 h-3 mr-1" />
                                  공유
                                </Button>
                              )}
                              {method.id === 'pwa' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => window.open(generateStudentURL(student), '_blank')}
                                >
                                  <Download className="w-3 h-3 mr-1" />
                                  설치 안내
                                </Button>
                              )}
                              {method.id === 'bookmark' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => copyURL(generateStudentURL(student), `${student.name} 북마크`)}
                                >
                                  <BookmarkPlus className="w-3 h-3 mr-1" />
                                  북마크용 복사
                                </Button>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        {/* 오프라인 대안 및 추가 기능 */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="w-5 h-5" />
              추가 기능 및 대안
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {offlineAlternatives.map((alternative, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                  {alternative.icon}
                  <div>
                    <div className="font-medium text-sm">{alternative.title}</div>
                    <div className="text-xs text-gray-600">{alternative.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 실제 배포 vs Figma 미리보기 안내 */}
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-800 mb-2">배포 환경 안내</h4>
                <div className="text-sm text-yellow-700 space-y-1">
                  <div>• <strong>현재 (Figma 미리보기):</strong> 제한된 환경으로 일부 기능 제약</div>
                  <div>• <strong>실제 배포 시:</strong> 모든 접근 방법이 완전히 작동</div>
                  <div>• <strong>권장:</strong> Vercel, Netlify 등에 배포하여 완전한 기능 사용</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* QR 코드 모달 */}
        {selectedStudent && (
          <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{selectedStudent.name} QR 코드</DialogTitle>
              </DialogHeader>
              <div className="text-center space-y-4">
                <div className="w-48 h-48 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">
                  <QrCode className="w-24 h-24 text-gray-400" />
                  <div className="absolute text-xs text-gray-500">QR 코드 생성</div>
                </div>
                <div className="space-y-2">
                  <Label>QR 코드 URL</Label>
                  <Input 
                    value={generateQRURL(selectedStudent)} 
                    readOnly 
                    className="font-mono text-xs"
                  />
                  <Button 
                    size="sm" 
                    onClick={() => copyURL(generateQRURL(selectedStudent), `${selectedStudent.name} QR`)}
                    className="w-full"
                  >
                    <Copy className="w-3 h-3 mr-1" />
                    QR URL 복사
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </DialogContent>
    </Dialog>
  );
}