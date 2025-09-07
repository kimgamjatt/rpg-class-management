// 칭찬카드 템플릿 관리 함수들
const addPraiseCardTemplate = useCallback((template: Omit<PraiseCardTemplate, "id" | "createdDate">) => {
  const newTemplate: PraiseCardTemplate = {
    ...template,
    id: `praise-template-${Date.now()}`,
    createdDate: new Date()
  };
  setPraiseCardTemplates(prev => [...prev, newTemplate]);
  console.log('💖 새 칭찬카드 템플릿 추가됨:', newTemplate.title);
  toast.success(`칭찬카드 템플릿 "${newTemplate.title}"이 생성되었습니다.`);
}, []);

const updatePraiseCardTemplate = useCallback((templateId: string, updates: Partial<PraiseCardTemplate>) => {
  setPraiseCardTemplates(prev => prev.map(template => 
    template.id === templateId ? { ...template, ...updates } : template
  ));
  console.log('💖 칭찬카드 템플릿 업데이트됨:', templateId);
  toast.success('칭찬카드 템플릿이 업데이트되었습니다.');
}, []);

const deletePraiseCardTemplate = useCallback((templateId: string) => {
  setPraiseCardTemplates(prev => prev.filter(template => template.id !== templateId));
  console.log('💖 칭찬카드 템플릿 삭제됨:', templateId);
  toast.success('칭찬카드 템플릿이 삭제되었습니다.');
}, []);