import React, { memo } from 'react';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Calendar, Clock, Zap, Coins, Gem } from 'lucide-react';
import { CharacterAvatar } from '../CharacterAvatar';
import exampleImage from 'figma:asset/7899582c9b7808b2a3acf7cfbf25756f60938344.png';

interface Student {
  id: string;
  name: string;
  number: number;
  level: number;
  experience: number;
  experienceToNext: number;
  avatarUrl?: string;
  personalData: {
    titles: Array<{
      titleId: string;
      title: {
        emoji: string;
        name: string;
      };
      isEquipped: boolean;
    }>;
    personalStats: {
      joinDate: any;
      lastActiveDate: any;
    };
    inventory?: {
      items?: string[];
    };
  };
}

interface PersonalStats {
  currentExp: number;
  currentMeso: number;
  currentDiamond: number;
}

interface StudentHeaderProps {
  student: Student;
  stats: PersonalStats;
  selectedTitle1: string;
  selectedTitle2: string;
  onTitleSelect: (titleId: string, slotNumber: 1 | 2) => void;
  formatDate: (dateValue: any) => string;
}

export const StudentHeader = memo<StudentHeaderProps>(({
  student,
  stats,
  selectedTitle1,
  selectedTitle2,
  onTitleSelect,
  formatDate
}) => {
  return (
    <div className="flex items-center gap-8 p-6 bg-gradient-to-r from-purple-50 via-indigo-50 to-pink-50 rounded-2xl border border-purple-100">
      <div className="flex-1 space-y-3">
        <div className="flex items-center gap-3 mb-3 flex-wrap">
          <h2 className="text-purple-900 text-3xl font-bold">{student.name}</h2>
          
          {/* 번호 */}
          <Badge className="bg-purple-200 text-purple-800 text-sm">
            {student.number}번
          </Badge>
          
          {/* 레벨 표시 */}
          <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-3 py-1 rounded-full shadow-lg border-2 border-white">
            <span className="font-bold text-sm">Lv.{student.level}</span>
          </div>
          
          {/* 칭호 선택 1 */}
          <div className="relative">
            <Select value={selectedTitle1 || "none"} onValueChange={(value) => onTitleSelect(value, 1)}>
              <SelectTrigger className="h-7 px-3 bg-gradient-to-r from-yellow-100 to-orange-100 text-orange-800 text-sm border-2 border-yellow-300 hover:from-yellow-200 hover:to-orange-200 transition-all duration-200 min-w-[80px]">
                <SelectValue placeholder="칭호1">
                  {selectedTitle1 && (() => {
                    const titleData = student.personalData.titles.find(t => t.titleId === selectedTitle1);
                    return titleData ? `${titleData.title.emoji} ${titleData.title.name}` : "칭호1";
                  })()} 
                  {!selectedTitle1 && "칭호1"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">칭호 없음</SelectItem>
                {student.personalData.titles.map((titleData) => (
                  <SelectItem key={titleData.titleId} value={titleData.titleId}>
                    {titleData.title.emoji} {titleData.title.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* 칭호 선택 2 */}
          <div className="relative">
            <Select value={selectedTitle2 || "none"} onValueChange={(value) => onTitleSelect(value, 2)}>
              <SelectTrigger className="h-7 px-3 bg-gradient-to-r from-blue-100 to-indigo-100 text-indigo-800 text-sm border-2 border-blue-300 hover:from-blue-200 hover:to-indigo-200 transition-all duration-200 min-w-[80px]">
                <SelectValue placeholder="칭호2">
                  {selectedTitle2 && (() => {
                    const titleData = student.personalData.titles.find(t => t.titleId === selectedTitle2);
                    return titleData ? `${titleData.title.emoji} ${titleData.title.name}` : "칭호2";
                  })()} 
                  {!selectedTitle2 && "칭호2"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">칭호 없음</SelectItem>
                {student.personalData.titles
                  .filter(titleData => titleData.titleId !== selectedTitle1)
                  .map((titleData) => (
                    <SelectItem key={titleData.titleId} value={titleData.titleId}>
                      {titleData.title.emoji} {titleData.title.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {/* 경험치 정보를 이름 밑에 표시 */}
        <div className="flex items-center gap-2 text-sm text-purple-700">
          <span className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg shadow-sm">
            <span className="text-green-600">⭐</span>
            경험치: {student.experience} / {student.experienceToNext}
          </span>
          <div className="flex-1 bg-purple-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-purple-400 to-pink-400 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(student.experience / student.experienceToNext) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* 실시간 화폐 정보 - 메소와 다이아만 한 줄로 표시 */}
      <div className="flex gap-4 min-w-[240px]">
        <div className="bg-yellow-100 p-3 rounded-xl border-2 border-yellow-200 shadow-sm text-center flex-1">
          <div className="flex justify-center mb-1">
            <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
              <Coins className="w-5 h-5 text-yellow-800" />
            </div>
          </div>
          <div className="text-xs font-semibold text-yellow-800">메소</div>
          <div className="text-lg font-bold text-yellow-800">{stats.currentMeso}</div>
        </div>
        
        <div className="bg-blue-100 p-3 rounded-xl border-2 border-blue-200 shadow-sm text-center flex-1">
          <div className="flex justify-center mb-1">
            <div className="w-8 h-8 bg-blue-400 rounded-full flex items-center justify-center">
              <Gem className="w-5 h-5 text-blue-800" />
            </div>
          </div>
          <div className="text-xs font-semibold text-blue-800">다이아</div>
          <div className="text-lg font-bold text-blue-800">{stats.currentDiamond}</div>
        </div>
      </div>
    </div>
  );
});

StudentHeader.displayName = 'StudentHeader';