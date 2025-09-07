#!/bin/bash

echo "🔧 Bulk fixing ClassContext imports..."

# List of files and their wrong import patterns
declare -A file_fixes=(
    ["ClassSidebar.tsx"]="ClassContextFixed_NEW"
    ["ClassMissionPanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["TitlePanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["NotificationPanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["PersonalDashboardPanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["PortfolioPanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["PraiseCardPanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["SchedulePanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["SpecialEventItemManager.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["StudentItemGiftManager.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["SubmissionMissionPanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["MissionPanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["MissionCreateDialog.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["CustomRewardPanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["GrowthReportPanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["ClassBoardPanel.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
    ["ClassCouponShop.tsx"]="ClassContextFixed_NEW_clean_complete_fixed"
)

for file in "${!file_fixes[@]}"; do
    filepath="./components/$file"
    wrong_import="${file_fixes[$file]}"
    
    if [ -f "$filepath" ]; then
        echo "📝 Fixing $file..."
        sed -i "s/from ['\"]\.\\/$wrong_import['\"]/from '.\/ClassContext'/g" "$filepath"
        echo "✅ Fixed $file"
    else
        echo "⚠️  File not found: $file"
    fi
done

echo "🎉 Bulk import fixing complete!"