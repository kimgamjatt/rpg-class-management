import React from "react";
import { ClassSidebar } from "../ClassSidebar";
import { ClassContent } from "../ClassContent";

interface TeacherModeProps {
  onSwitchToTeacherAvatarComposer: () => void;
  authenticatedStudent: any;
}

function TeacherMode({ onSwitchToTeacherAvatarComposer, authenticatedStudent }: TeacherModeProps) {
  return (
    <div className="min-h-screen w-full flex relative">
      <ClassSidebar 
        onSwitchToTeacherAvatarComposer={onSwitchToTeacherAvatarComposer}
      />
      <div className="flex-1 bg-yellow-50">
        <ClassContent />
      </div>
    </div>
  );
}

export default React.memo(TeacherMode);