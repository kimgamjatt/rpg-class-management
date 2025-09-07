import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { generatePin } from './helpers';

interface Student {
  id: string;
  name: string;
  number: number;
  level: number;
}

interface QuickLoginCardProps {
  students: Student[];
  onQuickLogin: (student: Student) => void;
  onSetSelectedStudent: (studentId: string) => void;
  onSetPin: (pin: string) => void;
  maxStudents?: number;
}

export function QuickLoginCard({ 
  students, 
  onQuickLogin, 
  onSetSelectedStudent, 
  onSetPin,
  maxStudents = 3 
}: QuickLoginCardProps) {
  const displayStudents = students.slice(0, maxStudents);

  const handleQuickLogin = (student: Student) => {
    onSetSelectedStudent(student.id);
    onSetPin(generatePin(student.number));
    // 자동으로 로그인
    setTimeout(() => onQuickLogin(student), 100);
  };

  return (
    <Card className="mt-6 bg-white/60 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg text-purple-800">🚀 빠른 로그인 (테스트용)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-2">
          {displayStudents.map((student) => (
            <Button
              key={student.id}
              variant="outline"
              onClick={() => handleQuickLogin(student)}
              className="justify-start h-auto p-3 bg-white/80 hover:bg-purple-50 border-purple-200"
            >
              <div className="flex items-center gap-3 w-full">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {student.name.charAt(0)}
                </div>
                <div className="flex-1 text-left">
                  <div className="font-semibold text-purple-900">{student.name}</div>
                  <div className="text-sm text-purple-600">
                    {student.number}번 • PIN: {generatePin(student.number)}
                  </div>
                </div>
                <Badge className="bg-purple-200 text-purple-800">
                  Lv.{student.level}
                </Badge>
              </div>
            </Button>
          ))}
        </div>
        {students.length > maxStudents && (
          <p className="text-xs text-gray-500 text-center mt-3">
            더 많은 학생들은 위의 수동 로그인을 이용하세요
          </p>
        )}
      </CardContent>
    </Card>
  );
}