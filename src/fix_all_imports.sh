#!/bin/bash

# Fix all import statements to point to the correct ClassContext file
echo "🔧 Fixing all ClassContext imports..."

# Array of files that need import fixes
components=(
    "ClassEditDialog.tsx"
    "ClassMissionPanel.tsx" 
    "ClassSidebar.tsx"
    "CustomRewardPanel.tsx"
    "GrowthReportPanel.tsx"
    "MissionAchievementDialog.tsx"
    "MissionCreateDialog.tsx"
    "NotificationPanel.tsx"
    "PersonalDashboardPanel.tsx"
    "PraiseCardCreateDialog.tsx"
    "PraiseCardPanel.tsx"
    "SchedulePanel.tsx"
    "SubmissionMissionCreateDialog.tsx"
    "SubmissionMissionEditDialog.tsx"
    "SubmissionMissionPanel.tsx"
    "SubmissionStatusDialog.tsx"
    "SubmissionStatusPanel.tsx"
    "TitlePanel.tsx"
    "VirtualizedStudentGrid.tsx"
    "StudentApp.tsx"
    "StudentAvatarComposer.tsx"
    "StudentContent.tsx"
    "StudentInventoryPanel.tsx"
    "StudentMissionPanel.tsx"
    "StudentOverviewPanel.tsx"
    "StudentShopPanel.tsx"
    "StudentSidebar.tsx"
    "StudentWalletPanel.tsx"
    "TeacherAvatarComposer.tsx"
    "ClassCouponShop.tsx"
    "ClassBoardPanel.tsx"
    "SpecialEventItemManager.tsx"
    "StudentItemGiftManager.tsx"
)

# Fix each component
for component in "${components[@]}"
do
    if [ -f "/components/$component" ]; then
        echo "Fixing imports in $component..."
        
        # Replace various old import patterns
        sed -i 's/ClassContextFixed_NEW"/ClassContextFixed_NEW_clean_complete_fixed_FINAL"/g' "/components/$component"
        sed -i 's/ClassContextFixed_NEW_clean_complete_fixed"/ClassContextFixed_NEW_clean_complete_fixed_FINAL"/g' "/components/$component"
        sed -i 's/ClassContextFixed_NEW_clean_complete"/ClassContextFixed_NEW_clean_complete_fixed_FINAL"/g' "/components/$component"
        sed -i 's/ClassContextFixed"/ClassContextFixed_NEW_clean_complete_fixed_FINAL"/g' "/components/$component"
        sed -i 's/ClassContext"/ClassContextFixed_NEW_clean_complete_fixed_FINAL"/g' "/components/$component"
        
        echo "✅ Fixed $component"
    else
        echo "⚠️ File not found: $component"
    fi
done

echo "🎉 All imports fixed!"