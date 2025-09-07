import { Hono } from "hono";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// 알림 타입 정의
interface Notification {
  id: string;
  type: 'assignment_deadline' | 'assignment_created' | 'assignment_graded' | 'general';
  title: string;
  message: string;
  targetType: 'all' | 'student' | 'teacher';
  targetId?: string; // 특정 학생 대상일 때
  relatedPostId?: string; // 연관된 과제/게시글 ID
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
  createdAt: string;
  scheduledFor?: string; // 예약 알림용
  expiresAt?: string; // 알림 만료 시간
}

// 모든 알림 조회
app.get("/make-server-45357f6a/notifications", async (c) => {
  try {
    const targetType = c.req.query('targetType') || 'all';
    const targetId = c.req.query('targetId');
    const includeRead = c.req.query('includeRead') === 'true';

    const allNotifications = await kv.getByPrefix(`notification:`);
    
    let filteredNotifications = allNotifications.filter((notification: Notification) => {
      // 대상 필터링
      if (targetType !== 'all' && notification.targetType !== 'all' && notification.targetType !== targetType) {
        return false;
      }
      
      // 특정 사용자 대상 필터링
      if (targetId && notification.targetId && notification.targetId !== targetId) {
        return false;
      }
      
      // 읽지 않은 알림만 필터링
      if (!includeRead && notification.isRead) {
        return false;
      }
      
      // 만료된 알림 제거
      if (notification.expiresAt && new Date(notification.expiresAt) < new Date()) {
        return false;
      }
      
      return true;
    });

    // 최신 순으로 정렬
    filteredNotifications = filteredNotifications.sort((a: Notification, b: Notification) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({
      success: true,
      notifications: filteredNotifications
    });
  } catch (error) {
    console.log('Get notifications error:', error);
    return c.json({ error: 'Failed to fetch notifications' }, 500);
  }
});

// 알림 생성
app.post("/make-server-45357f6a/notifications", async (c) => {
  try {
    const body = await c.req.json();
    const { 
      type, 
      title, 
      message, 
      targetType = 'all', 
      targetId, 
      relatedPostId, 
      priority = 'medium',
      scheduledFor,
      expiresAt
    } = body;

    if (!type || !title || !message) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const notificationId = Date.now().toString();
    const notification: Notification = {
      id: notificationId,
      type,
      title,
      message,
      targetType,
      targetId,
      relatedPostId,
      priority,
      isRead: false,
      createdAt: new Date().toISOString(),
      scheduledFor,
      expiresAt
    };

    await kv.set(`notification:${notificationId}`, notification);

    return c.json({
      success: true,
      notification
    });
  } catch (error) {
    console.log('Create notification error:', error);
    return c.json({ error: 'Failed to create notification' }, 500);
  }
});

// 알림 읽음 처리
app.patch("/make-server-45357f6a/notifications/:notificationId/read", async (c) => {
  try {
    const notificationId = c.req.param('notificationId');
    
    const notification = await kv.get(`notification:${notificationId}`);
    if (!notification) {
      return c.json({ error: 'Notification not found' }, 404);
    }

    const updatedNotification = {
      ...notification,
      isRead: true,
      readAt: new Date().toISOString()
    };

    await kv.set(`notification:${notificationId}`, updatedNotification);

    return c.json({
      success: true,
      notification: updatedNotification
    });
  } catch (error) {
    console.log('Mark notification as read error:', error);
    return c.json({ error: 'Failed to mark notification as read' }, 500);
  }
});

// 모든 알림 읽음 처리
app.patch("/make-server-45357f6a/notifications/mark-all-read", async (c) => {
  try {
    const body = await c.req.json();
    const { targetType, targetId } = body;

    const allNotifications = await kv.getByPrefix(`notification:`);
    
    const filteredNotifications = allNotifications.filter((notification: Notification) => {
      if (targetType && notification.targetType !== 'all' && notification.targetType !== targetType) {
        return false;
      }
      if (targetId && notification.targetId && notification.targetId !== targetId) {
        return false;
      }
      return !notification.isRead;
    });

    for (const notification of filteredNotifications) {
      const updatedNotification = {
        ...notification,
        isRead: true,
        readAt: new Date().toISOString()
      };
      await kv.set(`notification:${notification.id}`, updatedNotification);
    }

    return c.json({
      success: true,
      markedCount: filteredNotifications.length
    });
  } catch (error) {
    console.log('Mark all notifications as read error:', error);
    return c.json({ error: 'Failed to mark all notifications as read' }, 500);
  }
});

// 알림 삭제
app.delete("/make-server-45357f6a/notifications/:notificationId", async (c) => {
  try {
    const notificationId = c.req.param('notificationId');
    
    const notification = await kv.get(`notification:${notificationId}`);
    if (!notification) {
      return c.json({ error: 'Notification not found' }, 404);
    }

    await kv.del(`notification:${notificationId}`);

    return c.json({ success: true });
  } catch (error) {
    console.log('Delete notification error:', error);
    return c.json({ error: 'Failed to delete notification' }, 500);
  }
});

// 과제 마감일 기반 알림 자동 생성
app.post("/make-server-45357f6a/notifications/assignment-deadline", async (c) => {
  try {
    const body = await c.req.json();
    const { postId, title, dueDate, studentIds = [] } = body;

    if (!postId || !title || !dueDate) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const dueDateObj = new Date(dueDate);
    const now = new Date();
    
    // 마감일이 과거라면 알림 생성하지 않음
    if (dueDateObj <= now) {
      return c.json({ success: true, message: 'Due date is in the past, no notifications created' });
    }

    const notifications = [];

    // D-3 알림 (3일 전)
    const threeDaysBefore = new Date(dueDateObj);
    threeDaysBefore.setDate(threeDaysBefore.getDate() - 3);
    
    if (threeDaysBefore > now) {
      const notificationId1 = `${postId}_d3_${Date.now()}`;
      const notification1: Notification = {
        id: notificationId1,
        type: 'assignment_deadline',
        title: `📅 과제 마감 3일 전 알림`,
        message: `"${title}" 과제가 3일 후(${dueDateObj.toLocaleDateString()})에 마감됩니다.`,
        targetType: 'all',
        relatedPostId: postId,
        priority: 'medium',
        isRead: false,
        createdAt: now.toISOString(),
        scheduledFor: threeDaysBefore.toISOString(),
        expiresAt: dueDateObj.toISOString()
      };
      
      await kv.set(`notification:${notificationId1}`, notification1);
      notifications.push(notification1);
    }

    // D-1 알림 (1일 전)
    const oneDayBefore = new Date(dueDateObj);
    oneDayBefore.setDate(oneDayBefore.getDate() - 1);
    
    if (oneDayBefore > now) {
      const notificationId2 = `${postId}_d1_${Date.now()}`;
      const notification2: Notification = {
        id: notificationId2,
        type: 'assignment_deadline',
        title: `⚠️ 과제 마감 1일 전 알림`,
        message: `"${title}" 과제가 내일(${dueDateObj.toLocaleDateString()})에 마감됩니다. 서둘러 제출하세요!`,
        targetType: 'all',
        relatedPostId: postId,
        priority: 'high',
        isRead: false,
        createdAt: now.toISOString(),
        scheduledFor: oneDayBefore.toISOString(),
        expiresAt: dueDateObj.toISOString()
      };
      
      await kv.set(`notification:${notificationId2}`, notification2);
      notifications.push(notification2);
    }

    // 마감일 당일 알림
    const dueDateMorning = new Date(dueDateObj);
    dueDateMorning.setHours(9, 0, 0, 0); // 오전 9시에 알림
    
    if (dueDateMorning > now) {
      const notificationId3 = `${postId}_today_${Date.now()}`;
      const notification3: Notification = {
        id: notificationId3,
        type: 'assignment_deadline',
        title: `🚨 과제 마감일 당일 알림`,
        message: `"${title}" 과제가 오늘(${dueDateObj.toLocaleDateString()})에 마감됩니다. 마지막 기회입니다!`,
        targetType: 'all',
        relatedPostId: postId,
        priority: 'high',
        isRead: false,
        createdAt: now.toISOString(),
        scheduledFor: dueDateMorning.toISOString(),
        expiresAt: dueDateObj.toISOString()
      };
      
      await kv.set(`notification:${notificationId3}`, notification3);
      notifications.push(notification3);
    }

    return c.json({
      success: true,
      notifications,
      message: `Created ${notifications.length} deadline notifications`
    });
  } catch (error) {
    console.log('Create assignment deadline notifications error:', error);
    return c.json({ error: 'Failed to create assignment deadline notifications' }, 500);
  }
});

// 활성 알림 조회 (현재 표시되어야 할 알림들)
app.get("/make-server-45357f6a/notifications/active", async (c) => {
  try {
    const targetType = c.req.query('targetType') || 'all';
    const targetId = c.req.query('targetId');

    const allNotifications = await kv.getByPrefix(`notification:`);
    const now = new Date();
    
    const activeNotifications = allNotifications.filter((notification: Notification) => {
      // 대상 필터링
      if (targetType !== 'all' && notification.targetType !== 'all' && notification.targetType !== targetType) {
        return false;
      }
      
      // 특정 사용자 대상 필터링
      if (targetId && notification.targetId && notification.targetId !== targetId) {
        return false;
      }
      
      // 읽지 않은 알림만
      if (notification.isRead) {
        return false;
      }
      
      // 예약된 알림이면 시간 확인
      if (notification.scheduledFor && new Date(notification.scheduledFor) > now) {
        return false;
      }
      
      // 만료된 알림 제거
      if (notification.expiresAt && new Date(notification.expiresAt) < now) {
        return false;
      }
      
      return true;
    });

    // 우선순위 및 최신 순으로 정렬
    const sortedNotifications = activeNotifications.sort((a: Notification, b: Notification) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return c.json({
      success: true,
      notifications: sortedNotifications,
      count: sortedNotifications.length
    });
  } catch (error) {
    console.log('Get active notifications error:', error);
    return c.json({ error: 'Failed to fetch active notifications' }, 500);
  }
});

export default app;