import { useState, useRef, useEffect } from "react";
import { useClass } from "./ClassContextFixed";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { MessageCircle, Send, Users } from "lucide-react";

export function ClassChat() {
  const { chatMessages, sendChatMessage } = useClass();
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // 현재 사용자 이름 (실제 구현에서는 사용자 컨텍스트에서 가져올 예정)
  const currentUserName = "선생님";

  useEffect(() => {
    // 새 메시지가 올 때마다 스크롤을 맨 아래로
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const isTeacher = currentUserName === "선생님";
      sendChatMessage(newMessage.trim(), isTeacher, currentUserName);
      setNewMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ko-KR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };



  return (
    <Card className="flex flex-col h-96 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-primary" />
            <span className="text-primary font-bold">💬 학급 채팅</span>
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-2xl border-2 border-purple-100">
            <Users className="w-4 h-4 text-green-500" />
            <span className="text-sm font-semibold text-green-600">온라인 🟢</span>
          </div>
        </CardTitle>
        <CardDescription className="text-purple-500 font-medium">
          실시간으로 학급 친구들과 즐겁게 소통해요! ✨
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex flex-col flex-1 p-0">
        {/* 메시지 영역 */}
        <ScrollArea className="flex-1 px-4">
          <div className="space-y-3 pb-4">
            {chatMessages.map(message => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.isTeacher ? "" : "pl-8"}`}
              >
                <Avatar className="w-8 h-8">
                  <AvatarFallback className={message.isTeacher ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}>
                    {message.sender.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-sm font-medium ${message.isTeacher ? "text-primary" : "text-foreground"}`}>
                      {message.sender}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                  <div className={`
                    inline-block p-3 rounded-2xl text-sm max-w-xs cute-hover
                    ${message.isTeacher 
                      ? "bg-gradient-to-r from-primary to-purple-400 text-primary-foreground border-2 border-primary/20" 
                      : "bg-muted text-muted-foreground border-2 border-muted/50"
                    }
                  `}>
                    {message.message}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* 메시지 입력 영역 */}
        <div className="border-t-2 border-purple-100 p-4 space-y-3 bg-white">
          {/* 현재 사용자 표시 */}
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-purple-600">현재 사용자:</span>
            <span className="bg-purple-100 px-3 py-1 rounded-xl font-semibold text-purple-700">
              👩‍🏫 {currentUserName}
            </span>
          </div>

          {/* 메시지 입력 */}
          <div className="flex gap-3">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="즐거운 메시지를 입력해주세요... ✨"
              className="flex-1 rounded-xl border-2 border-purple-200 focus:border-purple-400 font-medium"
            />
            <Button 
              onClick={handleSendMessage} 
              disabled={!newMessage.trim()}
              className="rounded-xl font-semibold cute-hover bg-gradient-to-r from-primary to-purple-400 hover:from-purple-400 hover:to-primary border-2 border-primary/20"
            >
              <Send className="w-4 h-4 mr-2" />
              전송 📤
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}