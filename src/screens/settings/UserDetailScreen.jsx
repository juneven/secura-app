import { useState } from "react";
import { ScrollView } from "react-native";

// User detail components
import UserDetailHeader from "./user-detail-components/UserDetailHeader";
import UserProfileCard from "./user-detail-components/UserProfileCard";
import AccountInformationSection from "./user-detail-components/AccountInformationSection";
import PreferencesSection from "./user-detail-components/PreferencesSection";

// Profile and notification components
import EditProfileForm from "./user-detail-components/EditProfileForm";
import NotificationSettingsSection from "./user-detail-components/NotificationSettingsSection";
import NotificationSettingsPanel from "./user-detail-components/NotificationSettingsPanel";

import styles from "./user-detail-components/userDetailStyles";

export default function UserDetailScreen({ onBack }) {
  // Panel state
  const [panel, setPanel] = useState(null);

  // Open edit profile panel
  const handleEditProfile = () => {
    setPanel("edit");
  };

  // Open notification settings panel
  const handleOpenNotifications = () => {
    setPanel("notifications");
  };

  // Close the active panel
  const handleClosePanel = () => {
    setPanel(null);
  };

  // Edit profile screen
  if (panel === "edit") {
    return (
      <EditProfileForm
        onClose={handleClosePanel}
      />
    );
  }

  // Notification settings screen
  if (panel === "notifications") {
    return (
      <NotificationSettingsPanel
        onClose={handleClosePanel}
      />
    );
  }

  // Main user detail screen
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <UserDetailHeader
        onBack={onBack}
      />

      <UserProfileCard
        onEditProfile={handleEditProfile}
      />

      <AccountInformationSection />

      <PreferencesSection />

      <NotificationSettingsSection
        onOpen={handleOpenNotifications}
      />
    </ScrollView>
  );
}