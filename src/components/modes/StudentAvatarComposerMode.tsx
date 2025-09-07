import React from "react";
import { StudentAvatarComposerDraggable } from "../StudentAvatarComposerDraggable";

interface StudentAvatarComposerModeProps {
  student: any;
  onBack: () => void;
}

function StudentAvatarComposerMode({ student, onBack }: StudentAvatarComposerModeProps) {
  return (
    <StudentAvatarComposerDraggable 
      student={student}
      onBack={onBack}
    />
  );
}

export default React.memo(StudentAvatarComposerMode);