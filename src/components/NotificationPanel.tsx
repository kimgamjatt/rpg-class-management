import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { useClass } from "./ClassContext";
import { NotificationSystem } from "./NotificationSystem";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Bell, Plus, Send, Eye, Trash2, MessageCircle, Calendar, Users, AlertTriangle, Clock, FileText } from "lucide-react";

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
}

export function NotificationPanel() {
  const { students } = useClass();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [newNotification, setNewNotification] = useState({
    title: "",
    message: "",
    type: "general" as Notification['type'],
    targetType: "all" as Notification['targetType'],
    targetId: "",
    priority: "medium" as Notification['priority'],
    expiresAt: ""
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  // API 호출 함수
  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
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
  };

  // 알림 로드
  const loadNotifications = async () => {
    try {
      setIsLoading(true);
      const data = await apiCall('/notifications?targetType=teacher&includeRead=true');
      if (data.success) {
        setNotifications(data.notifications || []);
      }
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 새 알림 추가
  const addNotification = async () => {
    if (!newNotification.title.trim() || !newNotification.message.trim()) {
      return;
    }

    try {
      const notificationData = {
        ...newNotification,
        ...(newNotification.expiresAt && { expiresAt: newNotification.expiresAt })
      };

      const data = await apiCall('/notifications', {
        method: 'POST',
        body: JSON.stringify(notificationData)
      });

      if (data.success) {
        await loadNotifications();
        
        // 폼 초기화
        setNewNotification({
          title: "",
          message: "",
          type: "general",
          targetType: "all",
          targetId: "",
          priority: "medium",
          expiresAt: ""
        });
      }
    } catch (error) {
      console.error('Failed to create notification:', error);
    }
  };

  // 알림 삭제
  const deleteNotification = async (id: string) => {
    try {
      const data = await apiCall(`/notifications/${id}`, {
        method: 'DELETE'
      });

      if (data.success) {
        await loadNotifications();
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  // 알림 타입별 색상
  const getTypeColor = (type: Notification['type']) => {
    switch (type) {
      case 'assignment_deadline': return 'bg-red-100 text-red-800 border-red-200';
      case 'assignment_created': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'assignment_graded': return 'bg-green-100 text-green-800 border-green-200';
      case 'general': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // 알림 타입별 아이콘
  const getTypeIcon = (type: Notification['type']) => {
    switch (type) {
      case 'assignment_deadline': return '⏰';
      case 'assignment_created': return '📝';
      case 'assignment_graded': return '⭐';
      case 'general': return '📢';
      default: return '📢';
    }
  };

  // 알림 타입명
  const getTypeName = (type: Notification['type']) => {
    switch (type) {
      case 'assignment_deadline': return '과제 마감일';
      case 'assignment_created': return '새 과제';
      case 'assignment_graded': return '과제 채점';
      case 'general': return '일반 알림';
      default: return '일반 알림';
    }
  };

  // 우선순위별 색상
  const getPriorityColor = (priority: Notification['priority']) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-orange-600 bg-orange-100';
      case 'low': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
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

  return (
    <div className="space-y-6">
      {/* 헤더 영역 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Bell className="w-6 h-6 text-orange-600" />
          <h1 className="text-orange-800 text-center font-semibold text-xl">
            🔔 실시간 알림 시스템
          </h1>
          <Bell className="w-6 h-6 text-orange-600" />
        </div>
        <p className="text-orange-700 text-center font-medium">
          중요한 소식을 학생들에게 빠르게 전달하고 과제 마감일을 자동 관리하세요! ✨
        </p>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4 text-center">
            <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-red-800">
              {notifications.filter(n => n.priority === 'high').length}
            </div>
            <div className="text-sm text-red-600">긴급 알림</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 text-center">
            <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-800">
              {notifications.filter(n => n.type === 'assignment_deadline').length}
            </div>
            <div className="text-sm text-blue-600">마감일 알림</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 text-center">
            <FileText className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-800">
              {notifications.filter(n => n.type === 'assignment_created').length}
            </div>
            <div className="text-sm text-green-600">새 과제 알림</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4 text-center">
            <MessageCircle className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-800">{notifications.length}</div>
            <div className="text-sm text-purple-600">전체 알림</div>
          </CardContent>
        </Card>
      </div>

      {/* 알림 시스템 통합 */}
      <NotificationSystem 
        targetType="teacher"
        showAsDropdown={false}
        maxNotifications={100}
      />

      {/* 새 알림 작성 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Plus className="w-5 h-5" />
            📝 새 알림 작성
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">알림 제목</label>
                <Input
                  placeholder="알림 제목을 입력하세요"
                  value={newNotification.title}
                  onChange={(e) => setNewNotification(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">알림 타입</label>
                <Select value={newNotification.type} onValueChange={(value) => setNewNotification(prev => ({ ...prev, type: value as Notification['type'] }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">📢 일반 알림</SelectItem>
                    <SelectItem value="assignment_created">📝 새 과제 알림</SelectItem>
                    <SelectItem value="assignment_graded">⭐ 과제 채점 알림</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">알림 내용</label>
              <Textarea
                placeholder="알림 내용을 입력하세요"
                value={newNotification.message}
                onChange={(e) => setNewNotification(prev => ({ ...prev, message: e.target.value }))}
                className="min-h-[100px]"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">대상</label>
                <Select value={newNotification.targetType} onValueChange={(value) => setNewNotification(prev => ({ ...prev, targetType: value as Notification['targetType'] }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">👥 전체 (교사+학생)</SelectItem>
                    <SelectItem value="student">👤 학생만</SelectItem>
                    <SelectItem value="teacher">👨‍🏫 교사만</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">우선순위</label>
                <Select value={newNotification.priority} onValueChange={(value) => setNewNotification(prev => ({ ...prev, priority: value as Notification['priority'] }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">🔵 낮음</SelectItem>
                    <SelectItem value="medium">🟡 보통</SelectItem>
                    <SelectItem value="high">🔴 높음</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">만료일시 (선택)</label>
                <Input
                  type="datetime-local"
                  value={newNotification.expiresAt}
                  onChange={(e) => setNewNotification(prev => ({ ...prev, expiresAt: e.target.value }))}
                />
              </div>
            </div>

            <Button 
              onClick={addNotification}
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Send className="w-4 h-4 mr-2" />
              {isLoading ? '발송 중...' : '알림 발송'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 발송된 알림 목록 */}
      <Card className="bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-blue-800">
              <Bell className="w-5 h-5" />
              📋 발송된 알림 목록
            </span>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={loadNotifications}
              disabled={isLoading}
            >
              새로고침
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p className="text-gray-600">발송된 알림이 없습니다</p>
              <p className="text-sm text-gray-500">새 알림을 작성하거나 과제를 등록하면 자동으로 알림이 생성됩니다!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <div key={notification.id} className={`p-4 rounded-lg border ${getTypeColor(notification.type)}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getTypeIcon(notification.type)}</span>
                      <h3 className="font-semibold">{notification.title}</h3>
                      <Badge variant="outline" className="text-xs">
                        {getTypeName(notification.type)}
                      </Badge>
                      <Badge className={getPriorityColor(notification.priority)}>
                        {notification.priority === 'high' ? '높음' : notification.priority === 'medium' ? '보통' : '낮음'}
                      </Badge>
                      {!notification.isRead && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteNotification(notification.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <p className="mb-3">{notification.message}</p>

                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {notification.targetType === 'all' ? '전체' : 
                         notification.targetType === 'student' ? '학생' : '교사'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {getRelativeTime(notification.createdAt)}
                      </span>
                      {notification.scheduledFor && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          예약: {new Date(notification.scheduledFor).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    {notification.expiresAt && (
                      <span className="text-xs">
                        만료: {new Date(notification.expiresAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}