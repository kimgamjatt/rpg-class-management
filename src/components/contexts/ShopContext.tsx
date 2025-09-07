import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { toast } from 'sonner@2.0.3';

interface ShopContextType {
  avatarShopItems: any[];
  setAvatarShopItems: (items: any[]) => void;
  praiseCardTemplates: any[];
  addPraiseCardTemplate: (template: any) => void;
  deletePraiseCardTemplate: (templateId: string) => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return context;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [avatarShopItems, setAvatarShopItems] = useState<any[]>([]);
  const [praiseCardTemplates, setPraiseCardTemplates] = useState<any[]>([]);

  const addPraiseCardTemplate = useCallback((template: any) => {
    try {
      const newTemplate = {
        ...template,
        id: `praise-template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      };
      
      setPraiseCardTemplates(prev => [...prev, newTemplate]);
      console.log('💖 칭찬카드 템플릿 추가됨:', newTemplate.title);
      toast.success(`칭찬카드 템플릿 "${newTemplate.title}"이 추가되었습니다.`);
    } catch (error) {
      console.error('칭찬카드 템플릿 추가 실패:', error);
      toast.error('칭찬카드 템플릿 추가 중 오류가 발생했습니다.');
    }
  }, []);

  const deletePraiseCardTemplate = useCallback((templateId: string) => {
    try {
      console.log('💖 칭찬카드 템플릿 삭제 시작:', templateId);
      
      setPraiseCardTemplates(prev => {
        const beforeLength = prev.length;
        const filtered = prev.filter(template => template.id !== templateId);
        const afterLength = filtered.length;
        
        console.log('💖 칭찬카드 템플릿 삭제 완료:', {
          templateId,
          삭제전: beforeLength,
          삭제후: afterLength,
          삭제됨: beforeLength - afterLength > 0
        });
        
        // 즉시 localStorage 업데이트
        localStorage.setItem('praiseCardTemplates', JSON.stringify(filtered));
        console.log('💖 localStorage 즉시 업데이트됨');
        
        return filtered;
      });
      
      toast.success('칭찬카드 템플릿이 삭제되었습니다.');
    } catch (error) {
      console.error('칭찬카드 템플릿 삭제 실패:', error);
      toast.error('칭찬카드 템플릿 삭제 중 오류가 발생했습니다.');
    }
  }, []);

  const value: ShopContextType = {
    avatarShopItems,
    setAvatarShopItems,
    praiseCardTemplates,
    addPraiseCardTemplate,
    deletePraiseCardTemplate,
  };

  return (
    <ShopContext.Provider value={value}>
      {children}
    </ShopContext.Provider>
  );
}