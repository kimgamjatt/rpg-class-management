import { useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Button } from "./ui/button";
import { AlertCircle, X, Wifi, Database, AlertTriangle, Info } from "lucide-react";
import { useClass } from "./ClassContext";

export function ErrorDisplay() {
  const { error, clearError } = useClass();

  // 안전장치: error가 undefined인 경우 처리
  if (!error) return null;

  // 자동 소멸 (일부 에러 타입에 대해)
  useEffect(() => {
    if (error?.hasError && error?.type === "network") {
      const timer = setTimeout(() => {
        if (clearError) clearError();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  if (!error?.hasError) return null;

  const getErrorIcon = () => {
    switch (error?.type) {
      case "validation":
        return <AlertTriangle className="h-4 w-4" />;
      case "storage":
        return <Database className="h-4 w-4" />;
      case "network":
        return <Wifi className="h-4 w-4" />;
      case "system":
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getErrorTitle = () => {
    switch (error?.type) {
      case "validation":
        return "입력 오류";
      case "storage":
        return "저장소 오류";
      case "network":
        return "네트워크 오류";
      case "system":
      default:
        return "시스템 오류";
    }
  };

  const getAlertVariant = () => {
    return error?.type === "validation" ? "default" : "destructive";
  };

  return (
    <div className="fixed top-4 right-4 z-50 w-96 max-w-[90vw]">
      <Alert variant={getAlertVariant()} className="shadow-lg border border-border bg-background">
        {getErrorIcon()}
        <AlertTitle className="flex items-center justify-between">
          {getErrorTitle()}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => clearError && clearError()}
            className="h-4 w-4 p-0 hover:bg-transparent"
          >
            <X className="h-3 w-3" />
          </Button>
        </AlertTitle>
        <AlertDescription className="mt-2">
          {error?.message || "알 수 없는 오류가 발생했습니다."}
        </AlertDescription>
        
        {/* 추가 안내 정보 */}
        {error?.type === "storage" && (
          <div className="mt-3 text-xs text-muted-foreground">
            💡 브라우저의 로컬 저장소 용량을 확인하거나 시크릿 모드가 아닌지 확인해보세요.
          </div>
        )}
        
        {error?.type === "network" && (
          <div className="mt-3 text-xs text-muted-foreground">
            💡 인터넷 연결을 확인하고 잠시 후 다시 시도해보세요.
          </div>
        )}
      </Alert>
    </div>
  );
}