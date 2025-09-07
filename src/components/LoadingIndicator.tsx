import { Loader2, Database } from "lucide-react";
import { useClass } from "./ClassContext";

export function LoadingIndicator() {
  const { isLoading } = useClass();

  if (!isLoading) return null;

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-white border border-border rounded-lg shadow-lg px-4 py-2 flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <Database className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-foreground">데이터 처리 중...</span>
      </div>
    </div>
  );
}