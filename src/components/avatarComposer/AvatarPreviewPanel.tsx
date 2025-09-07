import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Camera, Settings, Palette, Save, Sparkles, User } from 'lucide-react';
import { useResponsiveCanvas } from './useResponsiveCanvas';

interface AvatarPreviewPanelProps {
  composedImage: string | null;
  baseCharacter: string | null;
  isComposing: boolean;
  showSaveDialog: boolean;
  setShowSaveDialog: (show: boolean) => void;
  avatarName: string;
  setAvatarName: (name: string) => void;
  onCompose: () => void;
  onSave: () => void;
  onDownload: () => void;
}

export function AvatarPreviewPanel({
  composedImage,
  baseCharacter,
  isComposing,
  showSaveDialog,
  setShowSaveDialog,
  avatarName,
  setAvatarName,
  onCompose,
  onSave,
  onDownload
}: AvatarPreviewPanelProps) {
  const canvasSize = useResponsiveCanvas();
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between w-full">
          <CardTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5" />
            아바타 미리보기
          </CardTitle>
          <div className="flex flex-col gap-1">
            <Badge variant="secondary" className="text-xs">
              미리보기: 중품질
            </Badge>
            <Badge variant="default" className="text-xs flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              저장: 고화질
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div 
          className="aspect-square bg-white rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center relative overflow-hidden mx-auto"
          style={{
            maxWidth: Math.min(canvasSize.width + 40, 400),
            width: '100%'
          }}
        >
          {composedImage ? (
            <img
              src={composedImage}
              alt="내 아바타"
              className="w-4/5 h-4/5 object-contain"
            />
          ) : baseCharacter ? (
            <div className="relative w-full h-full flex items-center justify-center">
              <img
                src={baseCharacter}
                alt="기본 캐릭터"
                className="w-4/5 h-4/5 object-contain"
              />
              <div className="absolute bottom-4 left-0 right-0 text-center text-gray-500">
                <p className="text-sm">아이템을 클릭하여 꾸며보세요! ✨</p>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-400">
              <User className="w-16 h-16 mx-auto mb-4" />
              <p>기본 캐릭터를 불러오는 중...</p>
            </div>
          )}
        </div>
        
        <div className="mt-6 space-y-3">
          <Button
            onClick={onCompose}
            disabled={isComposing}
            className="w-full"
          >
            {isComposing ? (
              <>
                <Settings className="w-4 h-4 mr-2 animate-spin" />
                조합 중...
              </>
            ) : (
              <>
                <Palette className="w-4 h-4 mr-2" />
                아바타 새로고침
              </>
            )}
          </Button>
          
          <div className="grid grid-cols-2 gap-3">
            <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
              <DialogTrigger asChild>
                <Button
                  disabled={!composedImage}
                  variant="outline"
                  className="w-full"
                >
                  <Save className="w-4 h-4 mr-2" />
                  저장하기
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>아바타 저장</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>아바타 이름</Label>
                    <Input
                      value={avatarName}
                      onChange={(e) => setAvatarName(e.target.value)}
                      placeholder="멋진 아바타 이름을 지어주세요"
                    />
                  </div>
                  <Button onClick={onSave} className="w-full">
                    저장하기
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button
              onClick={onDownload}
              disabled={!composedImage}
              variant="outline"
              className="w-full"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              고화질 다운로드
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}