import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  Bell, 
  BookOpen, 
  MessageCircle, 
  Calendar, 
  FileText,
  Download,
  Eye,
  Clock,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';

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

interface StudentClassAnnouncementsPanelProps {
  student: any;
}

export function StudentClassAnnouncementsPanel({ student }: StudentClassAnnouncementsPanelProps) {
  const [posts, setPosts] = useState<ClassBoardPost[]>([]);
  const [activeTab, setActiveTab] = useState<'notice' | 'board'>('notice');
  const [isLoading, setIsLoading] = useState(true);

  // API 호출 함수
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
      console.error('API call error:', error);
      return { success: false, error: error.message };
    }
  };

  // 게시글 로드
  const loadPosts = async () => {
    try {
      setIsLoading(true);
      const data = await apiCall('/posts');
      if (data.success) {
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error('Failed to load posts:', error);
      // API 실패시 더미 데이터 사용
      setPosts([
        {
          id: "1",
          title: "🎯 이번 주 학급 목표",
          content: "모두 함께 열심히 공부하고 서로 도와주며 즐거운 한 주 보내기! 친구들과 협력하여 미션을 완수해보세요.",
          type: "notice",
          category: "notice",
          author: "선생님",
          createdAt: "2024-03-11T09:00:00Z",
          updatedAt: "2024-03-11T09:00:00Z",
          isPinned: true,
          viewCount: 25,
          commentCount: 3
        },
        {
          id: "2",
          title: "📚 독서 챌린지 시작",
          content: "한 달간 책 5권 읽기 챌린지가 시작되었어요. 도서관에서 책을 빌려서 읽고 독후감을 써주세요. 모두 화이팅!",
          type: "activity",
          category: "notice",
          author: "선생님",
          createdAt: "2024-03-10T14:30:00Z",
          updatedAt: "2024-03-10T14:30:00Z",
          isPinned: false,
          viewCount: 18,
          commentCount: 5
        },
        {
          id: "3",
          title: "🌟 칭찬 릴레이 활동",
          content: "친구의 좋은 점을 찾아 칭찬해주는 활동을 진행하고 있어요! 서로의 장점을 발견하고 격려해주세요.",
          type: "activity",
          category: "notice",
          author: "선생님",
          createdAt: "2024-03-09T11:15:00Z",
          updatedAt: "2024-03-09T11:15:00Z",
          isPinned: false,
          viewCount: 22,
          commentCount: 8
        },
        {
          id: "4",
          title: "📝 수학 과제 안내",
          content: "이번 주 수학 과제는 교과서 46-48쪽 문제입니다. 금요일까지 제출해주세요.",
          type: "assignment",
          category: "board",
          author: "선생님",
          createdAt: "2024-03-11T13:20:00Z",
          updatedAt: "2024-03-11T13:20:00Z",
          isPinned: true,
          dueDate: "2024-03-15T23:59:00Z",
          viewCount: 30,
          commentCount: 2,
          attachments: [
            {
              id: "att1",
              name: "수학과제_안내.pdf",
              size: "1.2MB",
              type: "pdf",
              url: "/files/math_assignment.pdf"
            }
          ]
        },
        {
          id: "5",
          title: "🔬 과학 실험 자료",
          content: "다음 주 과학 시간에 할 실험에 대한 자료입니다. 미리 읽어보고 궁금한 점이 있으면 질문해주세요.",
          type: "general",
          category: "board",
          author: "선생님",
          createdAt: "2024-03-10T16:45:00Z",
          updatedAt: "2024-03-10T16:45:00Z",
          isPinned: false,
          viewCount: 15,
          commentCount: 1
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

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
      case "notice": return "공지";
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
      default: return "📎";
    }
  };

  // 날짜 포맷팅
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return "방금 전";
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}시간 전`;
    } else if (diffInHours < 24 * 7) {
      return `${Math.floor(diffInHours / 24)}일 전`;
    } else {
      return date.toLocaleDateString('ko-KR', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  // D-Day 계산
  const getDDay = (dueDateString: string) => {
    const dueDate = new Date(dueDateString);
    const now = new Date();
    const diffInDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays < 0) {
      return { text: "마감", color: "text-red-600 bg-red-100" };
    } else if (diffInDays === 0) {
      return { text: "오늘", color: "text-orange-600 bg-orange-100" };
    } else if (diffInDays === 1) {
      return { text: "D-1", color: "text-yellow-600 bg-yellow-100" };
    } else if (diffInDays <= 3) {
      return { text: `D-${diffInDays}`, color: "text-yellow-600 bg-yellow-100" };
    } else {
      return { text: `D-${diffInDays}`, color: "text-green-600 bg-green-100" };
    }
  };

  // 카테고리별 게시글 필터링
  const filteredPosts = posts.filter(post => post.category === activeTab);
  
  // 고정된 게시글과 일반 게시글 분리
  const pinnedPosts = filteredPosts.filter(post => post.isPinned);
  const regularPosts = filteredPosts.filter(post => !post.isPinned);
  const sortedPosts = [...pinnedPosts, ...regularPosts];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card className="bg-white shadow-sm">
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
              <span className="text-purple-600">학급 알림을 불러오는 중...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Bell className="w-6 h-6" />
            📢 학급 알림
          </CardTitle>
          <p className="text-blue-700">
            선생님이 올린 공지사항과 학습 자료를 확인하세요! 📚
          </p>
        </CardHeader>
      </Card>

      {/* 탭 네비게이션 */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'notice' | 'board')} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="notice" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            학급 공지사항
            <Badge variant="secondary" className="ml-1">
              {posts.filter(p => p.category === 'notice').length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="board" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            학습 게시판
            <Badge variant="secondary" className="ml-1">
              {posts.filter(p => p.category === 'board').length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        {/* 학급 공지사항 탭 */}
        <TabsContent value="notice" className="space-y-4">
          {sortedPosts.length > 0 ? (
            sortedPosts.map((post) => (
              <Card key={post.id} className={`bg-white shadow-sm hover:shadow-md transition-shadow ${post.isPinned ? 'border-blue-300 border-2' : 'border-gray-200'}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2 flex-1">
                      {post.isPinned && (
                        <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                          📌 고정
                        </Badge>
                      )}
                      <Badge className={`border ${getPostTypeColor(post.type)}`}>
                        {getPostTypeIcon(post.type)} {getPostTypeName(post.type)}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Eye className="w-4 h-4" />
                      {post.viewCount}
                      <MessageCircle className="w-4 h-4" />
                      {post.commentCount}
                    </div>
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-800 mt-2">
                    {post.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4 leading-relaxed">
                    {post.content}
                  </p>
                  
                  {/* 첨부파일 */}
                  {post.attachments && post.attachments.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        첨부파일
                      </h4>
                      <div className="space-y-2">
                        {post.attachments.map((file) => (
                          <div key={file.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{getFileIcon(file.type)}</span>
                              <div>
                                <p className="text-sm font-medium text-gray-800">{file.name}</p>
                                <p className="text-xs text-gray-500">{file.size}</p>
                              </div>
                            </div>
                            <Button size="sm" variant="outline" className="text-blue-600 hover:bg-blue-50">
                              <Download className="w-4 h-4 mr-1" />
                              다운로드
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      👨‍🏫 {post.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDate(post.createdAt)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="bg-white shadow-sm">
              <CardContent className="p-8 text-center">
                <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-500 mb-2">
                  아직 공지사항이 없어요
                </h3>
                <p className="text-gray-400">
                  선생님이 공지사항을 올리면 여기에 표시됩니다.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* 학습 게시판 탭 */}
        <TabsContent value="board" className="space-y-4">
          {sortedPosts.length > 0 ? (
            sortedPosts.map((post) => (
              <Card key={post.id} className={`bg-white shadow-sm hover:shadow-md transition-shadow ${post.isPinned ? 'border-purple-300 border-2' : 'border-gray-200'}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2 flex-1">
                      {post.isPinned && (
                        <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                          📌 고정
                        </Badge>
                      )}
                      <Badge className={`border ${getPostTypeColor(post.type)}`}>
                        {getPostTypeIcon(post.type)} {getPostTypeName(post.type)}
                      </Badge>
                      {post.dueDate && (
                        <Badge className={`${getDDay(post.dueDate).color} border-0`}>
                          ⏰ {getDDay(post.dueDate).text}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Eye className="w-4 h-4" />
                      {post.viewCount}
                      <MessageCircle className="w-4 h-4" />
                      {post.commentCount}
                    </div>
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-800 mt-2">
                    {post.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4 leading-relaxed">
                    {post.content}
                  </p>

                  {/* 과제 마감일 표시 */}
                  {post.dueDate && (
                    <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <div className="flex items-center gap-2 text-orange-800">
                        <Calendar className="w-4 h-4" />
                        <span className="font-medium">마감일</span>
                        <Badge className={`${getDDay(post.dueDate).color} border-0 ml-auto`}>
                          {getDDay(post.dueDate).text}
                        </Badge>
                      </div>
                      <p className="text-orange-700 text-sm mt-1">
                        {new Date(post.dueDate).toLocaleString('ko-KR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  )}
                  
                  {/* 첨부파일 */}
                  {post.attachments && post.attachments.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        과제 자료
                      </h4>
                      <div className="space-y-2">
                        {post.attachments.map((file) => (
                          <div key={file.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{getFileIcon(file.type)}</span>
                              <div>
                                <p className="text-sm font-medium text-gray-800">{file.name}</p>
                                <p className="text-xs text-gray-500">{file.size}</p>
                              </div>
                            </div>
                            <Button size="sm" variant="outline" className="text-purple-600 hover:bg-purple-50">
                              <Download className="w-4 h-4 mr-1" />
                              다운로드
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      👨‍🏫 {post.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDate(post.createdAt)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="bg-white shadow-sm">
              <CardContent className="p-8 text-center">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-500 mb-2">
                  아직 학습 자료가 없어요
                </h3>
                <p className="text-gray-400">
                  선생님이 과제나 학습 자료를 올리면 여기에 표시됩니다.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}