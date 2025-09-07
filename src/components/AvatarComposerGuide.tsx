import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ExternalLink, Palette, Users, Sparkles } from 'lucide-react';

export function AvatarComposerGuide() {
  const openAvatarComposer = () => {
    // 상태 변경을 통한 모드 전환
    if (window.dispatchEvent) {
      const event = new CustomEvent('switchToAvatarComposer');
      window.dispatchEvent(event);
    } else {
      // 폴백: URL 변경 후 새로고침
      const newUrl = window.location.pathname + '?mode=avatar-composer';
      window.history.pushState({}, '', newUrl);
      window.location.reload();
    }
  };

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-purple-800">
          <Palette className="w-6 h-6" />
          아바타 조합 사이트 🎨
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🎭</div>
          <h3 className="text-xl font-semibold text-purple-900 mb-2">
            이미지 파일 조합 스튜디오가 준비되었습니다!
          </h3>
          <p className="text-purple-700 mb-4">
            여러 이미지 파일을 업로드하여 레이어별로 조합하고 나만의 아바타를 만들어보세요.
          </p>
        </div>

        {/* 기능 소개 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg text-center">
            <Users className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <h4 className="font-semibold text-blue-800 mb-1">다중 파일 업로드</h4>
            <p className="text-sm text-blue-600">
              여러 이미지를 한번에 업로드할 수 있습니다
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg text-center">
            <Sparkles className="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <h4 className="font-semibold text-purple-800 mb-1">레이어 시스템</h4>
            <p className="text-sm text-purple-600">
              각 이미지를 레이어로 관리하고 조합합니다
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg text-center">
            <ExternalLink className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <h4 className="font-semibold text-green-800 mb-1">실시간 미리보기</h4>
            <p className="text-sm text-green-600">
              조합 결과를 즉시 확인하고 다운로드할 수 있습니다
            </p>
          </div>
        </div>

        {/* 접근 방법 */}
        <div className="bg-white p-4 rounded-lg">
          <h4 className="font-semibold text-gray-800 mb-3">접근 방법</h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Badge variant="outline">방법 1</Badge>
              <span>왼쪽 사이드바 → 상점 & 캐릭터 → 아바타 조합 사이트</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">방법 2</Badge>
              <span>아래 버튼으로 직접 접근</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">방법 3</Badge>
              <span>URL에 ?mode=avatar-composer 추가</span>
            </div>
          </div>
        </div>

        {/* 체험하기 버튼 */}
        <div className="text-center">
          <Button
            onClick={openAvatarComposer}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3"
          >
            <Palette className="w-5 h-5 mr-2" />
            이미지 조합 스튜디오 열기
          </Button>
          <p className="text-xs text-gray-500 mt-2">
            파일 업로드 및 레이어 조합 기능 체험
          </p>
        </div>

        {/* 개발 정보 */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <h4 className="font-semibold text-yellow-800 mb-1">🎨 새로운 기능</h4>
          <p className="text-sm text-yellow-700">
            • 다중 이미지 파일 업로드 지원<br />
            • 레이어별 투명도 및 순서 조정<br />
            • 실시간 캔버스 조합 및 다운로드<br />
            • PNG, JPG, WebP 형식 지원
          </p>
        </div>
      </CardContent>
    </Card>
  );
}