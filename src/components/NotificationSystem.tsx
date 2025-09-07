import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { 
  Bell, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  X, 
  Eye, 
  Calendar,
  FileText,
  Star,
  Info
} from "lucide-react";

interface Notification {
  id: string;
  type: 'assignment_deadline' | 'assignment_created' | 'assignment_graded' | 'general';
  title: string;
  message: string;
  targetType: 'all' | 'student' | 'teacher';
  targetId?: string;
  relatedPostId?: string;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
  createdAt: string;
  scheduledFor?: string;
  expiresAt?: string;
  readAt?: string;
}

interface NotificationSystemProps {
  targetType?: 'all' | 'student' | 'teacher';
  targetId?: string;
  showAsDropdown?: boolean;
  maxNotifications?: number;
}

export function NotificationSystem({ 
  targetType = 'all', 
  targetId, 
  showAsDropdown = false,
  maxNotifications = 50
}: NotificationSystemProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadNotifications();
    
    // 5분마다 새 알림 확인
    const interval = setInterval(loadNotifications, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [targetType, targetId]);

  // API 호출 함수 - 서버 연결 실패 시 로컬 데이터 사용
  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-45357f6a${endpoint}`, {
        ...options,
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });
      
      if (!response.ok) {
        throw new Error(`API call failed: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.log(`Server connection failed for ${endpoint}, using local fallback:`, error);
      
      // 로컬 알림 데이터 반환
      return getLocalNotifications(endpoint);
    }
  };

  // 로컬 알림 데이터 생성
  const getLocalNotifications = (endpoint: string) => {
    if (endpoint.includes('/notifications')) {
      // 기본 알림들
      const mockNotifications: Notification[] = [
        {
          id: 'welcome-1',
          type: 'general',
          title: '🎉 학급운영 시스템에 오신 것을 환영합니다!',
          message: 'RPG 스타일의 재미있는 학급 관리를 경험해보세요.',
          targetType: 'all',
          priority: 'medium',
          isRead: false,
          createdAt: new Date().toISOString()
        },
        {
          id: 'guide-1',
          type: 'general',
          title: '📚 사용법 안내',
          message: '사이드바의 메뉴들을 통해 다양한 기능을 사용할 수 있습니다.',
          targetType: 'all',
          priority: 'low',
          isRead: false,
          createdAt: new Date(Date.now() - 300000).toISOString() // 5분 전
        }
      ];

      return {
        success: true,
        notifications: mockNotifications,
        count: mockNotifications.length
      };
    }

    return { success: false, notifications: [], count: 0 };
  };

  // 알림 로드
  const loadNotifications = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (targetType) params.append('targetType', targetType);
      if (targetId) params.append('targetId', targetId);
      params.append('includeRead', 'true');

      const data = await apiCall(`/notifications?${params.toString()}`);
      if (data.success) {
        const sortedNotifications = data.notifications.slice(0, maxNotifications);
        setNotifications(sortedNotifications);
        setUnreadCount(sortedNotifications.filter((n: Notification) => !n.isRead).length);
      }
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 활성 알림만 로드
  const loadActiveNotifications = async () => {
    try {
      const params = new URLSearchParams();
      if (targetType) params.append('targetType', targetType);
      if (targetId) params.append('targetId', targetId);

      const data = await apiCall(`/notifications/active?${params.toString()}`);
      if (data.success) {
        return data.notifications;
      }
      return [];
    } catch (error) {
      console.error('Failed to load active notifications:', error);
      return [];
    }
  };

  // 알림 읽음 처리
  const markAsRead = async (notificationId: string) => {
    try {
      const data = await apiCall(`/notifications/${notificationId}/read`, {
        method: 'PATCH'
      });

      if (data.success) {
        setNotifications(prev => 
          prev.map(n => 
            n.id === notificationId 
              ? { ...n, isRead: true, readAt: new Date().toISOString() }
              : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  // 모든 알림 읽음 처리
  const markAllAsRead = async () => {
    try {
      const data = await apiCall('/notifications/mark-all-read', {
        method: 'PATCH',
        body: JSON.stringify({ targetType, targetId })
      });

      if (data.success) {
        setNotifications(prev => 
          prev.map(n => ({ ...n, isRead: true, readAt: new Date().toISOString() }))
        );
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  // 알림 삭제
  const deleteNotification = async (notificationId: string) => {
    try {
      const data = await apiCall(`/notifications/${notificationId}`, {
        method: 'DELETE'
      });

      if (data.success) {
        const deletedNotification = notifications.find(n => n.id === notificationId);
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        
        if (deletedNotification && !deletedNotification.isRead) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  // 알림 타입별 아이콘
  const getNotificationIcon = (type: string, priority: string) => {
    switch (type) {
      case 'assignment_deadline':
        return priority === 'high' ? 
          <AlertCircle className="w-5 h-5 text-red-500" /> : 
          <Clock className="w-5 h-5 text-orange-500" />;
      case 'assignment_created':
        return <FileText className="w-5 h-5 text-blue-500" />;
      case 'assignment_graded':
        return <Star className="w-5 h-5 text-green-500" />;
      default:
        return <Info className="w-5 h-5 text-gray-500" />;
    }
  };

  // 우선순위별 색상
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-200 bg-red-50';
      case 'medium': return 'border-orange-200 bg-orange-50';
      case 'low': return 'border-blue-200 bg-blue-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  // 상대적 시간 표시
  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return '방금 전';
    if (diffInMinutes < 60) return `${diffInMinutes}분 전`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}시간 전`;
    return `${Math.floor(diffInMinutes / 1440)}일 전`;
  };

  // 드롭다운 형태
  if (showAsDropdown) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="relative p-2">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md max-h-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                알림
              </span>
              {unreadCount > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={markAllAsRead}
                  className="text-xs"
                >
                  모두 읽음
                </Button>
              )}
            </DialogTitle>
          </DialogHeader>
          <NotificationList 
            notifications={notifications}
            onMarkAsRead={markAsRead}
            onDelete={deleteNotification}
            isLoading={isLoading}
            compact
          />
        </DialogContent>
      </Dialog>
    );
  }

  // 전체 패널 형태
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            🔔 알림 센터
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount}개의 새 알림
              </Badge>
            )}
          </span>
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={loadNotifications}
              disabled={isLoading}
            >
              새로고침
            </Button>
            {unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={markAllAsRead}
              >
                모두 읽음
              </Button>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <NotificationList 
          notifications={notifications}
          onMarkAsRead={markAsRead}
          onDelete={deleteNotification}
          isLoading={isLoading}
        />
      </CardContent>
    </Card>
  );
}

// 알림 목록 컴포넌트
function NotificationList({ 
  notifications, 
  onMarkAsRead, 
  onDelete, 
  isLoading,
  compact = false 
}: {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
  isLoading: boolean;
  compact?: boolean;
}) {
  const getNotificationIcon = (type: string, priority: string) => {
    switch (type) {
      case 'assignment_deadline':
        return priority === 'high' ? 
          <AlertCircle className="w-4 h-4 text-red-500" /> : 
          <Clock className="w-4 h-4 text-orange-500" />;
      case 'assignment_created':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'assignment_graded':
        return <Star className="w-4 h-4 text-green-500" />;
      default:
        return <Info className="w-4 h-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-200 bg-red-50';
      case 'medium': return 'border-orange-200 bg-orange-50';
      case 'low': return 'border-blue-200 bg-blue-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return '방금 전';
    if (diffInMinutes < 60) return `${diffInMinutes}분 전`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}시간 전`;
    return `${Math.floor(diffInMinutes / 1440)}일 전`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="text-center py-8">
        <Bell className="w-12 h-12 mx-auto mb-3 text-gray-400" />
        <p className="text-gray-600">알림이 없습니다</p>
        <p className="text-sm text-gray-500">새로운 알림이 오면 여기에 표시됩니다</p>
      </div>
    );
  }

  return (
    <ScrollArea className={compact ? "h-[400px]" : "h-[600px]"}>
      <div className="space-y-3">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`p-3 rounded-lg border transition-all duration-200 ${
              notification.isRead ? 'bg-gray-50 border-gray-200' : getPriorityColor(notification.priority)
            } ${!notification.isRead ? 'shadow-sm' : ''}`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-1">
                {getNotificationIcon(notification.type, notification.priority)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className={`text-sm font-medium ${!notification.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                    {notification.title}
                  </h4>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!notification.isRead && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => onMarkAsRead(notification.id)}
                      >
                        <Eye className="w-3 h-3" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
                      onClick={() => onDelete(notification.id)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                
                <p className={`text-xs mt-1 ${!notification.isRead ? 'text-gray-800' : 'text-gray-600'}`}>
                  {notification.message}
                </p>
                
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">
                    {getRelativeTime(notification.createdAt)}
                  </span>
                  
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${
                        notification.priority === 'high' ? 'border-red-300 text-red-700' :
                        notification.priority === 'medium' ? 'border-orange-300 text-orange-700' :
                        'border-blue-300 text-blue-700'
                      }`}
                    >
                      {notification.priority === 'high' ? '긴급' : 
                       notification.priority === 'medium' ? '중요' : '일반'}
                    </Badge>
                    
                    {!notification.isRead && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}