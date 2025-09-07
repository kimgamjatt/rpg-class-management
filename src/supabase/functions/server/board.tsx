import { Hono } from "hono";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// 게시글 관련 엔드포인트

// 모든 게시글 조회
app.get("/make-server-45357f6a/posts", async (c) => {
  try {
    const posts = await kv.getByPrefix(`post:`);
    
    // 최신 순으로 정렬
    const sortedPosts = posts.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({
      success: true,
      posts: sortedPosts
    });
  } catch (error) {
    console.log('Get posts error:', error);
    return c.json({ error: 'Failed to fetch posts' }, 500);
  }
});

// 특정 게시글 조회
app.get("/make-server-45357f6a/posts/:postId", async (c) => {
  try {
    const postId = c.req.param('postId');
    const post = await kv.get(`post:${postId}`);

    if (!post) {
      return c.json({ error: 'Post not found' }, 404);
    }

    return c.json({
      success: true,
      post: post
    });
  } catch (error) {
    console.log('Get post error:', error);
    return c.json({ error: 'Failed to fetch post' }, 500);
  }
});

// 게시글 생성
app.post("/make-server-45357f6a/posts", async (c) => {
  try {
    const body = await c.req.json();
    const { title, content, type, category, author, attachments = [], dueDate } = body;

    if (!title || !content || !type || !category || !author) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const postId = Date.now().toString();
    const post = {
      id: postId,
      title,
      content,
      type, // 'notice' | 'assignment' | 'activity' | 'general'
      category, // 'notice' | 'board'
      author,
      isPinned: false,
      attachments,
      dueDate, // 마감일 추가
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 0,
      commentCount: 0
    };

    await kv.set(`post:${postId}`, post);

    // 과제이고 마감일이 있으면 알림 생성
    if (type === 'assignment' && dueDate) {
      try {
        // 마감일 알림 생성 API 호출
        const notificationResponse = await fetch(`${c.req.url.replace('/posts', '/notifications/assignment-deadline')}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': c.req.header('Authorization') || ''
          },
          body: JSON.stringify({
            postId,
            title,
            dueDate
          })
        });
        
        if (!notificationResponse.ok) {
          console.log('Failed to create deadline notifications');
        }
      } catch (error) {
        console.log('Error creating deadline notifications:', error);
      }
    }

    return c.json({
      success: true,
      post: post
    });
  } catch (error) {
    console.log('Create post error:', error);
    return c.json({ error: 'Failed to create post' }, 500);
  }
});

// 게시글 수정
app.put("/make-server-45357f6a/posts/:postId", async (c) => {
  try {
    const postId = c.req.param('postId');
    const body = await c.req.json();

    const existingPost = await kv.get(`post:${postId}`);
    if (!existingPost) {
      return c.json({ error: 'Post not found' }, 404);
    }

    const updatedPost = {
      ...existingPost,
      ...body,
      updatedAt: new Date().toISOString()
    };

    await kv.set(`post:${postId}`, updatedPost);

    return c.json({
      success: true,
      post: updatedPost
    });
  } catch (error) {
    console.log('Update post error:', error);
    return c.json({ error: 'Failed to update post' }, 500);
  }
});

// 게시글 삭제
app.delete("/make-server-45357f6a/posts/:postId", async (c) => {
  try {
    const postId = c.req.param('postId');
    
    const existingPost = await kv.get(`post:${postId}`);
    if (!existingPost) {
      return c.json({ error: 'Post not found' }, 404);
    }

    // 게시글 삭제
    await kv.del(`post:${postId}`);

    // 연관된 댓글들도 삭제
    const comments = await kv.getByPrefix(`comment:${postId}:`);
    for (const comment of comments) {
      await kv.del(`comment:${postId}:${comment.id}`);
    }

    return c.json({ success: true });
  } catch (error) {
    console.log('Delete post error:', error);
    return c.json({ error: 'Failed to delete post' }, 500);
  }
});

// 게시글 고정/해제
app.patch("/make-server-45357f6a/posts/:postId/pin", async (c) => {
  try {
    const postId = c.req.param('postId');
    
    const existingPost = await kv.get(`post:${postId}`);
    if (!existingPost) {
      return c.json({ error: 'Post not found' }, 404);
    }

    const updatedPost = {
      ...existingPost,
      isPinned: !existingPost.isPinned,
      updatedAt: new Date().toISOString()
    };

    await kv.set(`post:${postId}`, updatedPost);

    return c.json({
      success: true,
      post: updatedPost
    });
  } catch (error) {
    console.log('Toggle pin error:', error);
    return c.json({ error: 'Failed to toggle pin' }, 500);
  }
});

// 댓글 관련 엔드포인트

// 특정 게시글의 댓글 조회
app.get("/make-server-45357f6a/posts/:postId/comments", async (c) => {
  try {
    const postId = c.req.param('postId');
    
    const comments = await kv.getByPrefix(`comment:${postId}:`);
    
    // 생성 시간 순으로 정렬
    const sortedComments = comments.sort((a: any, b: any) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    return c.json({
      success: true,
      comments: sortedComments
    });
  } catch (error) {
    console.log('Get comments error:', error);
    return c.json({ error: 'Failed to fetch comments' }, 500);
  }
});

// 댓글 생성
app.post("/make-server-45357f6a/posts/:postId/comments", async (c) => {
  try {
    const postId = c.req.param('postId');
    const body = await c.req.json();
    const { content, author } = body;

    if (!content || !author) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // 게시글 존재 확인
    const post = await kv.get(`post:${postId}`);
    if (!post) {
      return c.json({ error: 'Post not found' }, 404);
    }

    const commentId = Date.now().toString();
    const comment = {
      id: commentId,
      postId,
      content,
      author,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`comment:${postId}:${commentId}`, comment);

    // 게시글의 댓글 수 업데이트
    const updatedPost = {
      ...post,
      commentCount: (post.commentCount || 0) + 1,
      updatedAt: new Date().toISOString()
    };
    await kv.set(`post:${postId}`, updatedPost);

    return c.json({
      success: true,
      comment: comment
    });
  } catch (error) {
    console.log('Create comment error:', error);
    return c.json({ error: 'Failed to create comment' }, 500);
  }
});

// 댓글 수정
app.put("/make-server-45357f6a/posts/:postId/comments/:commentId", async (c) => {
  try {
    const postId = c.req.param('postId');
    const commentId = c.req.param('commentId');
    const body = await c.req.json();

    const existingComment = await kv.get(`comment:${postId}:${commentId}`);
    if (!existingComment) {
      return c.json({ error: 'Comment not found' }, 404);
    }

    const updatedComment = {
      ...existingComment,
      ...body,
      updatedAt: new Date().toISOString()
    };

    await kv.set(`comment:${postId}:${commentId}`, updatedComment);

    return c.json({
      success: true,
      comment: updatedComment
    });
  } catch (error) {
    console.log('Update comment error:', error);
    return c.json({ error: 'Failed to update comment' }, 500);
  }
});

// 댓글 삭제
app.delete("/make-server-45357f6a/posts/:postId/comments/:commentId", async (c) => {
  try {
    const postId = c.req.param('postId');
    const commentId = c.req.param('commentId');
    
    const existingComment = await kv.get(`comment:${postId}:${commentId}`);
    if (!existingComment) {
      return c.json({ error: 'Comment not found' }, 404);
    }

    await kv.del(`comment:${postId}:${commentId}`);

    // 게시글의 댓글 수 업데이트
    const post = await kv.get(`post:${postId}`);
    if (post) {
      const updatedPost = {
        ...post,
        commentCount: Math.max((post.commentCount || 1) - 1, 0),
        updatedAt: new Date().toISOString()
      };
      await kv.set(`post:${postId}`, updatedPost);
    }

    return c.json({ success: true });
  } catch (error) {
    console.log('Delete comment error:', error);
    return c.json({ error: 'Failed to delete comment' }, 500);
  }
});

// 과제 제출 관련 엔드포인트

// 과제 제출 상태 조회
app.get("/make-server-45357f6a/assignments/:postId/submissions", async (c) => {
  try {
    const postId = c.req.param('postId');
    
    // 해당 과제의 모든 제출 상태 조회
    const submissions = await kv.getByPrefix(`submission:${postId}:`);

    return c.json({
      success: true,
      submissions: submissions
    });
  } catch (error) {
    console.log('Get submissions error:', error);
    return c.json({ error: 'Failed to fetch submissions' }, 500);
  }
});

// 과제 제출
app.post("/make-server-45357f6a/assignments/:postId/submit", async (c) => {
  try {
    const postId = c.req.param('postId');
    const body = await c.req.json();
    const { studentId, studentName, files = [], comment = '' } = body;

    if (!studentId || !studentName) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // 게시글이 과제인지 확인
    const post = await kv.get(`post:${postId}`);
    if (!post || post.type !== 'assignment') {
      return c.json({ error: 'Post is not an assignment' }, 404);
    }

    const submissionId = `${studentId}`;
    const submittedAt = new Date();
    
    // 마감일 확인하여 지각 여부 판단
    let status = 'submitted';
    if (post.dueDate) {
      const dueDate = new Date(post.dueDate);
      if (submittedAt > dueDate) {
        status = 'late';
      }
    }
    
    const submission = {
      id: submissionId,
      postId,
      studentId,
      studentName,
      files,
      comment,
      status, // 'not_submitted', 'submitted', 'late', 'graded'
      submittedAt: submittedAt.toISOString(),
      grade: null,
      feedback: ''
    };

    await kv.set(`submission:${postId}:${submissionId}`, submission);

    return c.json({
      success: true,
      submission: submission
    });
  } catch (error) {
    console.log('Submit assignment error:', error);
    return c.json({ error: 'Failed to submit assignment' }, 500);
  }
});

// 과제 채점
app.patch("/make-server-45357f6a/assignments/:postId/grade/:studentId", async (c) => {
  try {
    const postId = c.req.param('postId');
    const studentId = c.req.param('studentId');
    const body = await c.req.json();
    const { grade, feedback } = body;

    const submission = await kv.get(`submission:${postId}:${studentId}`);
    if (!submission) {
      return c.json({ error: 'Submission not found' }, 404);
    }

    const updatedSubmission = {
      ...submission,
      grade,
      feedback,
      status: 'graded',
      gradedAt: new Date().toISOString()
    };

    await kv.set(`submission:${postId}:${studentId}`, updatedSubmission);

    return c.json({
      success: true,
      submission: updatedSubmission
    });
  } catch (error) {
    console.log('Grade assignment error:', error);
    return c.json({ error: 'Failed to grade assignment' }, 500);
  }
});

// 학생별 제출 현황 조회
app.get("/make-server-45357f6a/students/:studentId/submissions", async (c) => {
  try {
    const studentId = c.req.param('studentId');
    
    // 해당 학생의 모든 제출 현황 조회
    const allSubmissions = await kv.getByPrefix(`submission:`);
    const studentSubmissions = allSubmissions.filter((sub: any) => sub.studentId === studentId);

    return c.json({
      success: true,
      submissions: studentSubmissions
    });
  } catch (error) {
    console.log('Get student submissions error:', error);
    return c.json({ error: 'Failed to fetch student submissions' }, 500);
  }
});

export default app;