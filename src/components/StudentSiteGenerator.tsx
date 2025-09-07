import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Badge } from './ui/badge';
import { Globe, ExternalLink, Users, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { useClass } from './ClassContext';
import { toast } from 'sonner@2.0.3';

interface StudentSiteGeneratorProps {
  onClose?: () => void;
}

export function StudentSiteGenerator({ onClose }: StudentSiteGeneratorProps) {
  const { students } = useClass();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSites, setGeneratedSites] = useState<{[key: string]: { window: Window | null; url: string; status: 'success' | 'failed' }}>({});
  const [selectedStudents, setSelectedStudents] = useState<string[]>(students.map(s => s.id));

  // 학생별 개별 URL 생성
  const generateStudentURL = (student: any) => {
    const baseUrl = `/student/${encodeURIComponent(student.id)}`;
    const params = new URLSearchParams();
    params.set('token', student.qrToken || 'default-token');
    params.set('pin', student.password || '1234');
    params.set('qr', '1');
    params.set('mobile', '1');
    params.set('site', '1'); // 개별 사이트임을 표시
    
    return `${window.location.origin}${baseUrl}?${params.toString()}`;
  };

  // 단일 학생 사이트 생성
  const createStudentSite = (student: any) => {
    const studentUrl = generateStudentURL(student);
    const studentName = student.name || '학생';
    
    // 새 창 특성 설정 (학생 전용 사이트처럼 보이게)
    const windowFeatures = [
      'width=1200',
      'height=800',
      'scrollbars=yes',
      'resizable=yes',
      'status=no',
      'toolbar=no',
      'menubar=no',
      'location=yes', // URL 표시
      'directories=no'
    ].join(',');
    
    try {
      const newWindow = window.open(studentUrl, `student-site-${student.id}`, windowFeatures);
      
      if (newWindow) {
        // 새 창이 로드되면 제목 변경
        setTimeout(() => {
          try {
            if (newWindow.document && !newWindow.closed) {
              newWindow.document.title = `${studentName}의 RPG 학급 페이지`;
            }
          } catch (e) {
            // 동일 출처 정책으로 접근할 수 없는 경우 무시
            console.log('새 창 제목 설정 제한됨 (정상적인 보안 정책)');
          }
        }, 2000);
        
        setGeneratedSites(prev => ({
          ...prev,
          [student.id]: { window: newWindow, url: studentUrl, status: 'success' }
        }));
        
        return { success: true, window: newWindow };
      } else {
        setGeneratedSites(prev => ({
          ...prev,
          [student.id]: { window: null, url: studentUrl, status: 'failed' }
        }));
        
        return { success: false, error: '팝업 차단' };
      }
    } catch (error) {
      console.error(`${studentName} 사이트 생성 실패:`, error);
      setGeneratedSites(prev => ({
        ...prev,
        [student.id]: { window: null, url: studentUrl, status: 'failed' }
      }));
      
      return { success: false, error: '사이트 생성 실패' };
    }
  };

  // 모든 선택된 학생의 사이트 생성
  const createAllSelectedSites = async () => {
    if (selectedStudents.length === 0) {
      toast.error('선택된 학생이 없습니다.');
      return;
    }
    
    const confirmMessage = `${selectedStudents.length}명의 학생 개별 사이트를 생성하시겠습니까?\n\n• 각 학생마다 새 창이 열립니다\n• 생성된 사이트는 QR 코드로 접근 가능합니다\n• 브라우저 팝업 차단을 해제해주세요`;
    
    if (!window.confirm(confirmMessage)) return;
    
    setIsGenerating(true);
    
    let successCount = 0;
    let failCount = 0;
    
    // 선택된 학생들만 필터링
    const studentsToGenerate = students.filter(s => selectedStudents.includes(s.id));
    
    for (let i = 0; i < studentsToGenerate.length; i++) {
      const student = studentsToGenerate[i];
      
      // 0.7초 간격으로 순차 생성 (브라우저 부하 방지)
      await new Promise(resolve => setTimeout(resolve, i * 700));
      
      const result = createStudentSite(student);
      
      if (result.success) {
        successCount++;
        console.log(`✅ ${student.name} 사이트 생성 성공`);
      } else {
        failCount++;
        console.log(`❌ ${student.name} 사이트 생성 실패:`, result.error);
      }
    }
    
    setIsGenerating(false);
    
    // 결과 알림
    if (successCount > 0) {
      toast.success(
        `학생 사이트 생성 완료!\n성공: ${successCount}개${failCount > 0 ? `, 실패: ${failCount}개` : ''}`,
        { duration: 5000 }
      );
    } else {
      toast.error(
        `모든 사이트 생성이 실패했습니다.\n브라우저 팝업 차단을 해제하고 다시 시도해주세요.`,
        { duration: 5000 }
      );
    }
  };

  // 학생 선택 토글
  const toggleStudent = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  // 모든 학생 선택/해제
  const toggleAllStudents = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(s => s.id));
    }
  };

  // 생성된 사이트 상태 확인
  const checkSiteStatus = (studentId: string) => {
    const site = generatedSites[studentId];
    if (!site) return 'none';
    
    if (site.window && !site.window.closed) {
      return 'active';
    } else if (site.status === 'success') {
      return 'closed';
    } else {
      return 'failed';
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-600" />
            학생 개별 사이트 생성기
            <Badge variant="secondary" className="ml-2">
              🎯 QR 접근 지원
            </Badge>
          </DialogTitle>
          <p className="text-sm text-gray-600 mt-2">
            학생별 전용 사이트를 새 창에서 생성합니다. 생성된 사이트는 QR 코드로 직접 접근 가능합니다.
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* 컨트롤 영역 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  학생 선택 ({selectedStudents.length}/{students.length})
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleAllStudents}
                  >
                    {selectedStudents.length === students.length ? '전체 해제' : '전체 선택'}
                  </Button>
                  <Button
                    onClick={createAllSelectedSites}
                    disabled={selectedStudents.length === 0 || isGenerating}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600"
                  >
                    <Globe className="w-4 h-4 mr-1" />
                    {isGenerating ? '생성 중...' : `선택된 ${selectedStudents.length}개 사이트 생성`}
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {students.map((student) => {
                  const isSelected = selectedStudents.includes(student.id);
                  const siteStatus = checkSiteStatus(student.id);
                  
                  return (
                    <div
                      key={student.id}
                      className={`
                        p-3 border rounded-lg cursor-pointer transition-all
                        ${isSelected 
                          ? 'border-purple-300 bg-purple-50' 
                          : 'border-gray-200 hover:border-gray-300'
                        }
                      `}
                      onClick={() => toggleStudent(student.id)}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {student.name?.charAt(0) || '?'}
                        </div>
                        <span className="text-sm font-medium truncate">{student.name}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleStudent(student.id)}
                          className="rounded"
                          onClick={(e) => e.stopPropagation()}
                        />
                        
                        <div className="flex items-center gap-1">
                          {siteStatus === 'active' && (
                            <Badge variant="default" className="text-xs bg-green-500">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              실행중
                            </Badge>
                          )}
                          {siteStatus === 'closed' && (
                            <Badge variant="secondary" className="text-xs">
                              종료됨
                            </Badge>
                          )}
                          {siteStatus === 'failed' && (
                            <Badge variant="destructive" className="text-xs">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              실패
                            </Badge>
                          )}
                          
                          {generatedSites[student.id] && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(generatedSites[student.id].url, '_blank');
                              }}
                            >
                              <ExternalLink className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* 생성된 사이트 현황 */}
          {Object.keys(generatedSites).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  생성된 사이트 현황
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(generatedSites).map(([studentId, site]) => {
                    const student = students.find(s => s.id === studentId);
                    const status = checkSiteStatus(studentId);
                    
                    return (
                      <div key={studentId} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {student?.name?.charAt(0) || '?'}
                          </div>
                          <span className="font-medium">{student?.name}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {status === 'active' && (
                            <Badge className="bg-green-500">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              실행 중
                            </Badge>
                          )}
                          {status === 'closed' && (
                            <Badge variant="secondary">
                              종료됨
                            </Badge>
                          )}
                          {status === 'failed' && (
                            <Badge variant="destructive">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              실패
                            </Badge>
                          )}
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(site.url, '_blank')}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* 사용법 안내 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">💡 사용법 안내</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">🎯 개별 사이트 생성 방법:</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• 원하는 학생들을 선택하고 "사이트 생성" 버튼 클릭</li>
                    <li>• 각 학생마다 새 창이 열림</li>
                    <li>• 브라우저 팝업 차단을 해제해야 함</li>
                    <li>• 생성된 창은 학생 전용 사이트로 작동</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">📱 QR 코드 접근:</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• 생성된 사이트 URL은 QR 코드로 접근 가능</li>
                    <li>• 모바일에서 QR 스캔 시 자동 로그인</li>
                    <li>• PIN 입력 없이 바로 학생 페이지 진입</li>
                    <li>• 개별 창이므로 독립적인 사용 가능</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            닫기
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default StudentSiteGenerator;