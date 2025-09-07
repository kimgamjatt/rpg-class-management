import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Progress } from "./ui/progress";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { 
  MessageCircle, 
  Plus, 
  Edit, 
  Trash2, 
  Check, 
  X, 
  Upload, 
  FileText, 
  Download, 
  Calendar, 
  User, 
  Pin, 
  Bell,
  BookOpen,
  MessageSquare,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye
} from "lucide-react";

interface ClassBoardPost {
  id: string;
  title: string;
  content: string;
  type: 'notice' | 'assignment' | 'activity' | 'general';
  category: 'notice' | 'board';
  author: string;
  createdAt: string;
  updatedAt: string;
  isPinned: boolean;
  attachments?: FileAttachment[];
  dueDate?: string;
  viewCount: number;
  commentCount: number;
}

interface FileAttachment {
  id: string;
  name: string;
  size: string;
  type: string;
  url: string;
}

interface Comment {
  id: string;
  postId: string;
  content: string;
  author: string;
  createdAt: string;
  updatedAt: string;
}

interface AssignmentSubmission {
  id: string;
  postId: string;
  studentId: string;
  studentName: string;
  files: FileAttachment[];
  comment: string;
  status: 'not_submitted' | 'submitted' | 'late' | 'graded';
  submittedAt?: string;
  grade?: number;
  feedback?: string;
}

export function ClassBoardPanel() {
  // 게시글 상태
  const [posts, setPosts] = useState<ClassBoardPost[]>([]);
  const [comments, setComments] = useState<{ [postId: string]: Comment[] }>({});
  const [submissions, setSubmissions] = useState<{ [postId: string]: AssignmentSubmission[] }>({});
  
  // 새 게시글 상태
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostType, setNewPostType] = useState("general");
  const [newPostFiles, setNewPostFiles] = useState<FileList | null>(null);
  const [newPostDueDate, setNewPostDueDate] = useState("");
  const [currentCategory, setCurrentCategory] = useState<'notice' | 'board'>('notice');

  // 수정 중인 게시글 상태
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingContent, setEditingContent] = useState("");
  const [editingType, setEditingType] = useState("general");

  // 댓글 상태
  const [newComments, setNewComments] = useState<{ [postId: string]: string }>({});
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentContent, setEditingCommentContent] = useState("");

  // 로딩 상태
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // 초기 데이터 로드
  useEffect(() => {
    loadPosts();
  }, []);

  // API 호출 함수들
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

  // 게시글 로드
  const loadPosts = async () => {
    try {
      setIsLoading(true);
      const data = await apiCall('/posts');
      if (data.success) {
        setPosts(data.posts || []);
        // 각 게시글의 댓글도 로드
        for (const post of data.posts || []) {
          loadComments(post.id);
          if (post.type === 'assignment') {
            loadSubmissions(post.id);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 댓글 로드
  const loadComments = async (postId: string) => {
    try {
      const data = await apiCall(`/posts/${postId}/comments`);
      if (data.success) {
        setComments(prev => ({
          ...prev,
          [postId]: data.comments || []
        }));
      }
    } catch (error) {
      console.error('Failed to load comments:', error);
    }
  };

  // 과제 제출 현황 로드
  const loadSubmissions = async (postId: string) => {
    try {
      const data = await apiCall(`/assignments/${postId}/submissions`);
      if (data.success) {
        setSubmissions(prev => ({
          ...prev,
          [postId]: data.submissions || []
        }));
      }
    } catch (error) {
      console.error('Failed to load submissions:', error);
    }
  };

  // 파일 업로드
  const uploadFiles = async (postId: string, files: FileList): Promise<FileAttachment[]> => {
    const uploadedFiles: FileAttachment[] = [];
    setIsUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('postId', postId);
        formData.append('uploaderId', 'teacher');

        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-45357f6a/upload-file`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`File upload failed: ${response.statusText}`);
        }

        const data = await response.json();
        if (data.success) {
          uploadedFiles.push(data.file);
        }
      }
    } catch (error) {
      console.error('File upload error:', error);
    } finally {
      setIsUploading(false);
    }

    return uploadedFiles;
  };

  // 새 게시글 추가
  const addPost = async () => {
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    try {
      setIsLoading(true);
      
      // 임시 게시글 ID 생성
      const tempPostId = Date.now().toString();
      
      // 파일이 있으면 먼저 업로드
      let attachments: FileAttachment[] = [];
      if (newPostFiles && newPostFiles.length > 0) {
        attachments = await uploadFiles(tempPostId, newPostFiles);
      }

      const postData = {
        title: newPostTitle,
        content: newPostContent,
        type: newPostType,
        category: currentCategory,
        author: "선생님",
        attachments,
        ...(newPostDueDate && { dueDate: newPostDueDate })
      };

      const data = await apiCall('/posts', {
        method: 'POST',
        body: JSON.stringify(postData)
      });

      if (data.success) {
        await loadPosts();
        setNewPostTitle("");
        setNewPostContent("");
        setNewPostType("general");
        setNewPostFiles(null);
        setNewPostDueDate("");
        // 파일 입력 초기화
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      }
    } catch (error) {
      console.error('Failed to create post:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 게시글 수정
  const updatePost = async (postId: string) => {
    try {
      const updateData = {
        title: editingTitle,
        content: editingContent,
        type: editingType
      };

      const data = await apiCall(`/posts/${postId}`, {
        method: 'PUT',
        body: JSON.stringify(updateData)
      });

      if (data.success) {
        await loadPosts();
        cancelPostEdit();
      }
    } catch (error) {
      console.error('Failed to update post:', error);
    }
  };

  // 게시글 삭제
  const deletePost = async (postId: string) => {
    if (!confirm('정말로 이 게시글을 삭제하시겠습니까?')) return;

    try {
      const data = await apiCall(`/posts/${postId}`, {
        method: 'DELETE'
      });

      if (data.success) {
        await loadPosts();
      }
    } catch (error) {
      console.error('Failed to delete post:', error);
    }
  };

  // 게시글 고정/해제
  const togglePin = async (postId: string) => {
    try {
      const data = await apiCall(`/posts/${postId}/pin`, {
        method: 'PATCH'
      });

      if (data.success) {
        await loadPosts();
      }
    } catch (error) {
      console.error('Failed to toggle pin:', error);
    }
  };

  // 댓글 추가
  const addComment = async (postId: string) => {
    const content = newComments[postId];
    if (!content?.trim()) return;

    try {
      const commentData = {
        content,
        author: "선생님"
      };

      const data = await apiCall(`/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify(commentData)
      });

      if (data.success) {
        await loadComments(postId);
        setNewComments(prev => ({ ...prev, [postId]: "" }));
      }
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  // 댓글 수정
  const updateComment = async (postId: string, commentId: string) => {
    try {
      const updateData = {
        content: editingCommentContent
      };

      const data = await apiCall(`/posts/${postId}/comments/${commentId}`, {
        method: 'PUT',
        body: JSON.stringify(updateData)
      });

      if (data.success) {
        await loadComments(postId);
        setEditingCommentId(null);
        setEditingCommentContent("");
      }
    } catch (error) {
      console.error('Failed to update comment:', error);
    }
  };

  // 댓글 삭제
  const deleteComment = async (postId: string, commentId: string) => {
    if (!confirm('정말로 이 댓글을 삭제하시겠습니까?')) return;

    try {
      const data = await apiCall(`/posts/${postId}/comments/${commentId}`, {
        method: 'DELETE'
      });

      if (data.success) {
        await loadComments(postId);
      }
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };

  // 게시글 수정 시작
  const startEditPost = (post: ClassBoardPost) => {
    setEditingPostId(post.id);
    setEditingTitle(post.title);
    setEditingContent(post.content);
    setEditingType(post.type);
  };

  // 게시글 수정 취소
  const cancelPostEdit = () => {
    setEditingPostId(null);
    setEditingTitle("");
    setEditingContent("");
    setEditingType("general");
  };

  // 댓글 수정 시작
  const startEditComment = (comment: Comment) => {
    setEditingCommentId(comment.id);
    setEditingCommentContent(comment.content);
  };

  // 게시글 타입별 색상
  const getPostTypeColor = (type: string) => {
    switch (type) {
      case "notice": return "bg-blue-100 text-blue-800 border-blue-200";
      case "assignment": return "bg-red-100 text-red-800 border-red-200";
      case "activity": return "bg-green-100 text-green-800 border-green-200";
      case "general": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // 게시글 타입별 아이콘
  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case "notice": return "📢";
      case "assignment": return "📝";
      case "activity": return "🎉";
      case "general": return "💬";
      default: return "📄";
    }
  };

  // 게시글 타입명
  const getPostTypeName = (type: string) => {
    switch (type) {
      case "notice": return "공지사항";
      case "assignment": return "과제";
      case "activity": return "활동";
      case "general": return "일반";
      default: return "일반";
    }
  };

  // 파일 타입 아이콘
  const getFileIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pdf': return "📄";
      case 'doc':
      case 'docx': return "📝";
      case 'xls':
      case 'xlsx': return "📊";
      case 'ppt':
      case 'pptx': return "📋";
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return "🖼️";
      case 'mp4':
      case 'avi':
      case 'mov': return "🎬";
      case 'mp3':
      case 'wav': return "🎵";
      default: return "📎";
    }
  };

  // 카테고리별 게시글 필터링
  const filteredPosts = posts.filter(post => post.category === currentCategory);
  
  // 고정된 게시글과 일반 게시글 분리
  const pinnedPosts = filteredPosts.filter(post => post.isPinned);
  const regularPosts = filteredPosts.filter(post => !post.isPinned);
  const sortedPosts = [...pinnedPosts, ...regularPosts];

  // 과제 통계
  const assignmentPosts = posts.filter(post => post.type === 'assignment');
  const totalAssignments = assignmentPosts.length;
  const submittedAssignments = Object.values(submissions).reduce((acc, subs) => 
    acc + subs.filter(sub => sub.status !== 'not_submitted').length, 0
  );

  return (
    <div className="space-y-6">
      {/* 헤더 영역 */}
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-4">
          <MessageCircle className="w-6 h-6 text-green-600" />
          <h1 className="text-green-800 text-center font-semibold text-xl">
            📢 학급 게시판
          </h1>
          <MessageCircle className="w-6 h-6 text-green-600" />
        </div>
        <p className="text-green-700 text-center font-medium">
          학급의 소식과 과제 자료를 공유하고 소통해보세요! ✨
        </p>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 text-center">
            <Bell className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-800">{posts.filter(p => p.category === 'notice').length}</div>
            <div className="text-sm text-blue-600">학급 공지사항</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4 text-center">
            <BookOpen className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-800">{posts.filter(p => p.category === 'board').length}</div>
            <div className="text-sm text-purple-600">학습 게시글</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4 text-center">
            <FileText className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-red-800">{totalAssignments}</div>
            <div className="text-sm text-red-600">전체 과제</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 text-center">
            <MessageSquare className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-800">{Object.values(comments).reduce((acc, cmts) => acc + cmts.length, 0)}</div>
            <div className="text-sm text-green-600">총 댓글 수</div>
          </CardContent>
        </Card>
      </div>

      {/* 탭 네비게이션 */}
      <Tabs value={currentCategory} onValueChange={(value) => setCurrentCategory(value as 'notice' | 'board')} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="notice" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            학급 공지사항
          </TabsTrigger>
          <TabsTrigger value="board" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            학습 게시판
          </TabsTrigger>
        </TabsList>

        {/* 학급 공지사항 탭 */}
        <TabsContent value="notice" className="space-y-6">
          {/* 새 공지사항 작성 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <Plus className="w-5 h-5" />
                📢 새 공지사항 작성
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Input
                    placeholder="공지사항 제목"
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    className="flex-1"
                  />
                  <Select value={newPostType} onValueChange={setNewPostType}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="notice">공지사항</SelectItem>
                      <SelectItem value="activity">활동</SelectItem>
                      <SelectItem value="general">일반</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Textarea
                  placeholder="공지사항 내용을 입력하세요"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="min-h-[120px]"
                />
                
                <Button 
                  onClick={addPost}
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {isLoading ? '등록 중...' : '공지사항 등록'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 공지사항 목록 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <Bell className="w-5 h-5" />
                📋 학급 공지사항 목록
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PostList 
                posts={sortedPosts}
                comments={comments}
                newComments={newComments}
                editingPostId={editingPostId}
                editingTitle={editingTitle}
                editingContent={editingContent}
                editingType={editingType}
                editingCommentId={editingCommentId}
                editingCommentContent={editingCommentContent}
                onStartEditPost={startEditPost}
                onUpdatePost={updatePost}
                onCancelPostEdit={cancelPostEdit}
                onDeletePost={deletePost}
                onTogglePin={togglePin}
                onAddComment={addComment}
                onStartEditComment={startEditComment}
                onUpdateComment={updateComment}
                onDeleteComment={deleteComment}
                onNewCommentChange={(postId, content) => setNewComments(prev => ({ ...prev, [postId]: content }))}
                onEditingCommentChange={setEditingCommentContent}
                onEditingTitleChange={setEditingTitle}
                onEditingContentChange={setEditingContent}
                onEditingTypeChange={setEditingType}
                getPostTypeColor={getPostTypeColor}
                getPostTypeIcon={getPostTypeIcon}
                getPostTypeName={getPostTypeName}
                getFileIcon={getFileIcon}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* 학습 게시판 탭 */}
        <TabsContent value="board" className="space-y-6">
          {/* 새 학습 게시글 작성 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-800">
                <Plus className="w-5 h-5" />
                📚 새 학습 게시글 작성
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Input
                    placeholder="게시글 제목"
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    className="flex-1"
                  />
                  <Select value={newPostType} onValueChange={setNewPostType}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="assignment">과제</SelectItem>
                      <SelectItem value="activity">활동</SelectItem>
                      <SelectItem value="general">일반</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Textarea
                  placeholder="게시글 내용을 입력하세요"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="min-h-[120px]"
                />

                {/* 과제 마감일 (과제일 때만 표시) */}
                {newPostType === 'assignment' && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-red-500" />
                      📅 과제 마감일
                    </label>
                    <input
                      type="datetime-local"
                      value={newPostDueDate}
                      onChange={(e) => setNewPostDueDate(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                      min={new Date().toISOString().slice(0, 16)}
                    />
                    <p className="text-xs text-red-600">
                      ⚠️ 마감일을 설정하면 자동으로 D-3, D-1, 당일 알림이 생성됩니다.
                    </p>
                  </div>
                )}
                
                {/* 파일 첨부 */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">파일 첨부 (과제 자료 등)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      multiple
                      onChange={(e) => setNewPostFiles(e.target.files)}
                      className="flex-1 p-2 border border-gray-300 rounded-lg text-sm"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.mp4,.avi,.mov,.mp3,.wav"
                    />
                    <Upload className="w-5 h-5 text-gray-500" />
                  </div>
                  <p className="text-xs text-gray-500">
                    PDF, Word, Excel, PowerPoint, 이미지, 동영상, 음성 파일을 첨부할 수 있습니다. (최대 50MB)
                  </p>
                </div>

                <Button 
                  onClick={addPost}
                  disabled={isLoading || isUploading}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {isLoading || isUploading ? '등록 중...' : '게시글 등록'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 과제 제출 현황 (과제가 있을 때만 표시) */}
          {assignmentPosts.length > 0 && (
            <Card className="bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <CheckCircle className="w-5 h-5" />
                  📊 과제 제출 현황
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-800">{totalAssignments}</div>
                    <div className="text-sm text-blue-600">전체 과제</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-800">{submittedAssignments}</div>
                    <div className="text-sm text-green-600">제출 완료</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-800">
                      {totalAssignments > 0 ? Math.round((submittedAssignments / (totalAssignments * 5)) * 100) : 0}%
                    </div>
                    <div className="text-sm text-orange-600">평균 제출률</div>
                  </div>
                </div>

                {/* 과제별 제출 현황 */}
                <div className="space-y-3">
                  {assignmentPosts.map(post => {
                    const postSubmissions = submissions[post.id] || [];
                    const submissionCount = postSubmissions.length;
                    const submissionRate = submissionCount > 0 ? (submissionCount / 5) * 100 : 0; // 임시로 5명 기준

                    return (
                      <div key={post.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-medium text-gray-800">{post.title}</h4>
                          <Badge variant="outline" className={`${submissionRate >= 80 ? 'border-green-500 text-green-700' : submissionRate >= 50 ? 'border-yellow-500 text-yellow-700' : 'border-red-500 text-red-700'}`}>
                            {submissionCount}/5 제출
                          </Badge>
                        </div>
                        <Progress value={submissionRate} className="h-2" />
                        <div className="flex justify-between text-xs text-gray-600 mt-1">
                          <span>제출률: {Math.round(submissionRate)}%</span>
                          <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* 학습 게시글 목록 */}
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-800">
                <BookOpen className="w-5 h-5" />
                📋 학습 게시판 목록
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PostList 
                posts={sortedPosts}
                comments={comments}
                newComments={newComments}
                editingPostId={editingPostId}
                editingTitle={editingTitle}
                editingContent={editingContent}
                editingType={editingType}
                editingCommentId={editingCommentId}
                editingCommentContent={editingCommentContent}
                onStartEditPost={startEditPost}
                onUpdatePost={updatePost}
                onCancelPostEdit={cancelPostEdit}
                onDeletePost={deletePost}
                onTogglePin={togglePin}
                onAddComment={addComment}
                onStartEditComment={startEditComment}
                onUpdateComment={updateComment}
                onDeleteComment={deleteComment}
                onNewCommentChange={(postId, content) => setNewComments(prev => ({ ...prev, [postId]: content }))}
                onEditingCommentChange={setEditingCommentContent}
                onEditingTitleChange={setEditingTitle}
                onEditingContentChange={setEditingContent}
                onEditingTypeChange={setEditingType}
                getPostTypeColor={getPostTypeColor}
                getPostTypeIcon={getPostTypeIcon}
                getPostTypeName={getPostTypeName}
                getFileIcon={getFileIcon}
                showSubmissions={true}
                submissions={submissions}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// 게시글 목록 컴포넌트
function PostList({ 
  posts, 
  comments, 
  newComments, 
  editingPostId, 
  editingTitle, 
  editingContent, 
  editingType,
  editingCommentId,
  editingCommentContent,
  onStartEditPost, 
  onUpdatePost, 
  onCancelPostEdit, 
  onDeletePost, 
  onTogglePin, 
  onAddComment,
  onStartEditComment,
  onUpdateComment,
  onDeleteComment,
  onNewCommentChange,
  onEditingCommentChange,
  onEditingTitleChange,
  onEditingContentChange,
  onEditingTypeChange,
  getPostTypeColor, 
  getPostTypeIcon, 
  getPostTypeName, 
  getFileIcon,
  showSubmissions = false,
  submissions = {}
}: {
  posts: ClassBoardPost[];
  comments: { [postId: string]: Comment[] };
  newComments: { [postId: string]: string };
  editingPostId: string | null;
  editingTitle: string;
  editingContent: string;
  editingType: string;
  editingCommentId: string | null;
  editingCommentContent: string;
  onStartEditPost: (post: ClassBoardPost) => void;
  onUpdatePost: (postId: string) => void;
  onCancelPostEdit: () => void;
  onDeletePost: (postId: string) => void;
  onTogglePin: (postId: string) => void;
  onAddComment: (postId: string) => void;
  onStartEditComment: (comment: Comment) => void;
  onUpdateComment: (postId: string, commentId: string) => void;
  onDeleteComment: (postId: string, commentId: string) => void;
  onNewCommentChange: (postId: string, content: string) => void;
  onEditingCommentChange: (content: string) => void;
  onEditingTitleChange: (title: string) => void;
  onEditingContentChange: (content: string) => void;
  onEditingTypeChange: (type: string) => void;
  getPostTypeColor: (type: string) => string;
  getPostTypeIcon: (type: string) => string;
  getPostTypeName: (type: string) => string;
  getFileIcon: (type: string) => string;
  showSubmissions?: boolean;
  submissions?: { [postId: string]: AssignmentSubmission[] };
}) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400 mb-2">
          <MessageCircle className="w-12 h-12 mx-auto mb-3" />
        </div>
        <p className="text-gray-600">아직 작성된 게시글이 없습니다</p>
        <p className="text-sm text-gray-500">첫 번째 게시글을 작성해보세요!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <div key={post.id} className={`p-4 rounded-lg border ${post.isPinned ? 'bg-yellow-50 border-yellow-200' : 'bg-gray-50 border-gray-200'}`}>
          {editingPostId === post.id ? (
            // 수정 모드
            <div className="space-y-3">
              <div className="flex gap-3">
                <Input
                  value={editingTitle}
                  onChange={(e) => onEditingTitleChange(e.target.value)}
                  placeholder="게시글 제목"
                  className="flex-1"
                />
                <Select value={editingType} onValueChange={onEditingTypeChange}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">일반</SelectItem>
                    <SelectItem value="notice">공지사항</SelectItem>
                    <SelectItem value="assignment">과제</SelectItem>
                    <SelectItem value="activity">활동</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Textarea
                value={editingContent}
                onChange={(e) => onEditingContentChange(e.target.value)}
                placeholder="게시글 내용"
                className="min-h-[100px]"
              />
              <div className="flex gap-2 justify-end">
                <Button 
                  onClick={() => onUpdatePost(post.id)}
                  size="sm" 
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Check className="w-4 h-4 mr-1" />
                  저장
                </Button>
                <Button 
                  onClick={onCancelPostEdit}
                  variant="ghost" 
                  size="sm"
                >
                  <X className="w-4 h-4 mr-1" />
                  취소
                </Button>
              </div>
            </div>
          ) : (
            // 일반 모드
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="text-2xl">{getPostTypeIcon(post.type)}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {post.isPinned && <Pin className="w-4 h-4 text-yellow-600" />}
                    <h3 className="font-semibold text-gray-800">{post.title}</h3>
                    <Badge className={`text-xs border ${getPostTypeColor(post.type)}`}>
                      {getPostTypeName(post.type)}
                    </Badge>
                    {showSubmissions && post.type === 'assignment' && (
                      <Badge variant="outline" className="text-xs">
                        📊 제출 현황: {(submissions[post.id] || []).length}/5
                      </Badge>
                    )}
                  </div>
                  <p className="text-gray-700 mb-3 whitespace-pre-line">{post.content}</p>
                  
                  {/* 첨부 파일 */}
                  {/* 과제 마감일 표시 */}
                  {post.type === 'assignment' && post.dueDate && (
                    <div className="bg-red-50 p-3 rounded-lg border border-red-200 mb-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-4 h-4 text-red-600" />
                        <span className="text-sm font-medium text-red-700">📅 과제 마감일</span>
                      </div>
                      <div className="text-sm text-red-800">
                        {new Date(post.dueDate).toLocaleString('ko-KR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                      {(() => {
                        const now = new Date();
                        const dueDate = new Date(post.dueDate);
                        const diffInHours = Math.floor((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60));
                        
                        if (diffInHours < 0) {
                          return <div className="text-xs text-red-700 mt-1">⚠️ 마감일이 지났습니다</div>;
                        } else if (diffInHours < 24) {
                          return <div className="text-xs text-red-700 mt-1">🚨 마감까지 {diffInHours}시간 남음</div>;
                        } else {
                          const diffInDays = Math.floor(diffInHours / 24);
                          return <div className="text-xs text-red-700 mt-1">⏰ 마감까지 {diffInDays}일 남음</div>;
                        }
                      })()}
                    </div>
                  )}

                  {post.attachments && post.attachments.length > 0 && (
                    <div className="bg-white p-3 rounded-lg border border-gray-200 mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-4 h-4 text-gray-600" />
                        <span className="text-sm font-medium text-gray-700">첨부 파일</span>
                      </div>
                      <div className="space-y-2">
                        {post.attachments.map((file) => (
                          <div key={file.id} className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{getFileIcon(file.type)}</span>
                              <div>
                                <div className="text-sm font-medium text-gray-800">{file.name}</div>
                                <div className="text-xs text-gray-500">{file.size}</div>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-blue-600 hover:text-blue-700"
                              onClick={() => window.open(file.url, '_blank')}
                            >
                              <Download className="w-4 h-4 mr-1" />
                              다운로드
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {post.author}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(post.createdAt).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {post.commentCount || 0}개 댓글
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => onTogglePin(post.id)}
                        variant="ghost" 
                        size="sm" 
                        className="h-8 w-8 p-0"
                      >
                        <Pin className={`w-4 h-4 ${post.isPinned ? 'text-yellow-600' : 'text-gray-400'}`} />
                      </Button>
                      <Button 
                        onClick={() => onStartEditPost(post)}
                        variant="ghost" 
                        size="sm" 
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="w-4 h-4 text-gray-600" />
                      </Button>
                      <Button 
                        onClick={() => onDeletePost(post.id)}
                        variant="ghost" 
                        size="sm" 
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 댓글 섹션 */}
              <div className="ml-10 mt-4 space-y-3">
                {/* 기존 댓글 목록 */}
                {comments[post.id] && comments[post.id].length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-700">💬 댓글 ({comments[post.id].length}개)</h4>
                    {comments[post.id].map((comment) => (
                      <div key={comment.id} className="p-3 bg-white rounded border border-gray-200">
                        {editingCommentId === comment.id ? (
                          <div className="space-y-2">
                            <Textarea
                              value={editingCommentContent}
                              onChange={(e) => onEditingCommentChange(e.target.value)}
                              className="min-h-[60px]"
                            />
                            <div className="flex gap-2 justify-end">
                              <Button 
                                onClick={() => onUpdateComment(post.id, comment.id)}
                                size="sm"
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <Check className="w-4 h-4 mr-1" />
                                저장
                              </Button>
                              <Button 
                                onClick={() => {
                                  onEditingCommentChange("");
                                  onStartEditComment({ ...comment, id: '' });
                                }}
                                variant="ghost"
                                size="sm"
                              >
                                <X className="w-4 h-4 mr-1" />
                                취소
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-sm font-medium text-gray-800">{comment.author}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">
                                  {new Date(comment.createdAt).toLocaleDateString()} {new Date(comment.createdAt).toLocaleTimeString()}
                                </span>
                                <Button
                                  onClick={() => onStartEditComment(comment)}
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                >
                                  <Edit className="w-3 h-3 text-gray-500" />
                                </Button>
                                <Button
                                  onClick={() => onDeleteComment(post.id, comment.id)}
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                >
                                  <Trash2 className="w-3 h-3 text-red-500" />
                                </Button>
                              </div>
                            </div>
                            <p className="text-sm text-gray-700">{comment.content}</p>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 새 댓글 작성 */}
                <div className="flex gap-2">
                  <Input
                    placeholder="댓글을 입력하세요..."
                    value={newComments[post.id] || ''}
                    onChange={(e) => onNewCommentChange(post.id, e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        onAddComment(post.id);
                      }
                    }}
                    className="flex-1"
                  />
                  <Button
                    onClick={() => onAddComment(post.id)}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <MessageSquare className="w-4 h-4 mr-1" />
                    댓글
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}