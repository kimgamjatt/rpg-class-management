// Legacy compatibility layer for useClass hook
import { useStudent } from './StudentContext';
import { useUI } from './UIContext';
import { useShop } from './ShopContext';
import { useNotification } from './NotificationContext';
import { useClassInfo } from './ClassInfoContext';
import { useTitle } from './TitleContext';

// 기존 useClass Hook과의 호환성을 위한 통합 Hook
export function useClass() {
  const student = useStudent();
  const ui = useUI();
  const shop = useShop();
  const notification = useNotification();
  const classInfo = useClassInfo();
  const title = useTitle();

  return {
    // Student Context
    students: student.students,
    setStudents: student.setStudents,
    addStudent: student.addStudent,
    addStudentsBatch: student.addStudentsBatch,
    removeStudent: student.removeStudent,
    updateStudent: student.updateStudent,
    updateStudentData: student.updateStudentData,
    addExperience: student.addExperience,
    addMeso: student.addMeso,
    addDiamond: student.addDiamond,
    purchaseItem: student.purchaseItem,

    // UI Context
    currentTab: ui.currentTab,
    setCurrentTab: ui.setCurrentTab,
    submissionMissionGroup: ui.submissionMissionGroup,
    setSubmissionMissionGroup: ui.setSubmissionMissionGroup,
    selectedStudentForDashboard: ui.selectedStudentForDashboard,
    setSelectedStudentForDashboard: ui.setSelectedStudentForDashboard,
    isLoading: ui.isLoading,

    // Shop Context
    avatarShopItems: shop.avatarShopItems,
    seasons: shop.seasons,
    currentSeason: shop.currentSeason,
    addAvatarShopItem: shop.addAvatarShopItem,
    updateAvatarShopItem: shop.updateAvatarShopItem,
    removeAvatarShopItem: shop.removeAvatarShopItem,
    addSeason: shop.addSeason,
    updateSeason: shop.updateSeason,
    activateSeason: shop.activateSeason,
    deactivateSeason: shop.deactivateSeason,
    deleteSeason: shop.deleteSeason,
    addItemToSeason: shop.addItemToSeason,
    removeItemFromSeason: shop.removeItemFromSeason,

    // Notification Context
    notifications: notification.notifications,
    chatMessages: notification.chatMessages,
    addNotification: notification.addNotification,
    markNotificationRead: notification.markNotificationRead,
    sendChatMessage: notification.sendChatMessage,

    // ClassInfo Context
    classInfo: classInfo.classInfo,
    error: classInfo.error,
    updateClassInfo: classInfo.updateClassInfo,
    clearError: classInfo.clearError,
    saveToStorage: classInfo.saveToStorage,
    loadFromStorage: classInfo.loadFromStorage,
    exportData: classInfo.exportData,
    importData: classInfo.importData,

    // Title Context
    titles: title.titles,
    addTitle: title.addTitle,
    grantTitleToStudent: title.grantTitleToStudent,
    updateTitle: title.updateTitle,
    deleteTitle: title.deleteTitle,
    checkAndAwardTitles: title.checkAndAwardTitles,
    equipTitle: title.equipTitle,
    unequipTitle: title.unequipTitle,
    manualAwardTitle: title.manualAwardTitle,

    // 기존에 없던 함수들은 빈 함수로 제공 (호환성 유지)
    assignMission: () => {},
    updateMission: () => {},
    deleteMission: () => {},
    completeMission: () => {},
    completeRepeatableMission: () => {},
    addAbilities: () => {},
    addItemToStudent: () => {},
    addPraiseCardToStudent: () => {},
    addSubmissionRecord: () => {},
    addAchievement: () => {},
    updatePersonalStats: () => {},
    updateStudentMission: () => {},
  };
}