// Debug version of useClass to identify which context is failing
import { useStudent } from './StudentContext';
import { useUI } from './UIContext';
import { useShop } from './ShopContext';
import { useNotification } from './NotificationContext';
import { useClassInfo } from './ClassInfoContext';
import { useTitle } from './TitleContext';

export function useClass() {
  try {
    console.log('Trying to access StudentContext...');
    const student = useStudent();
    console.log('StudentContext success');

    console.log('Trying to access UIContext...');
    const ui = useUI();
    console.log('UIContext success');

    console.log('Trying to access ShopContext...');
    const shop = useShop();
    console.log('ShopContext success');

    console.log('Trying to access NotificationContext...');
    const notification = useNotification();
    console.log('NotificationContext success');

    console.log('Trying to access ClassInfoContext...');
    const classInfo = useClassInfo();
    console.log('ClassInfoContext success');

    console.log('Trying to access TitleContext...');
    const title = useTitle();
    console.log('TitleContext success');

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

      // Legacy compatibility - empty functions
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
  } catch (error) {
    console.error('Error in useClass:', error);
    throw new Error(`useClass must be used within a ClassProvider`);
  }
}