import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { History, Clock, Trash2 } from 'lucide-react';
import { AvatarComposition } from './types';

interface SavedAvatarsDialogProps {
  savedAvatars: AvatarComposition[];
  showHistoryDialog: boolean;
  setShowHistoryDialog: (show: boolean) => void;
  onLoadAvatar: (avatar: AvatarComposition) => void;
  onDeleteAvatar: (avatarId: string) => void;
}

export function SavedAvatarsDialog({
  savedAvatars,
  showHistoryDialog,
  setShowHistoryDialog,
  onLoadAvatar,
  onDeleteAvatar
}: SavedAvatarsDialogProps) {
  return (
    <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <History className="w-4 h-4" />
          내 아바타 ({savedAvatars.length})
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            저장된 아바타 목록
          </DialogTitle>
        </DialogHeader>
        
        {savedAvatars.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>저장된 아바타가 없습니다</p>
            <p className="text-sm">아바타를 만들고 저장해보세요</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedAvatars.map((avatar) => (
              <Card key={avatar.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden">
                    <img 
                      src={avatar.preview} 
                      alt={avatar.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-medium text-sm mb-2 truncate">{avatar.name}</h3>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>{new Date(avatar.timestamp).toLocaleString()}</span>
                    <Badge variant="outline">{avatar.layers.length} 아이템</Badge>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      onClick={() => onLoadAvatar(avatar)}
                      className="flex-1"
                    >
                      불러오기
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => onDeleteAvatar(avatar.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}