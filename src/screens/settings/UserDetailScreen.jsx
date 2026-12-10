import { useState } from "react";
import { ScrollView } from "react-native";
import UserDetailHeader from "./user-detail-components/UserDetailHeader";
import UserProfileCard from "./user-detail-components/UserProfileCard";
import AccountInformationSection from "./user-detail-components/AccountInformationSection";
import PreferencesSection from "./user-detail-components/PreferencesSection";
import EditProfileForm from "./user-detail-components/EditProfileForm";
import NotificationSettingsSection from "./user-detail-components/NotificationSettingsSection";
import NotificationSettingsPanel from "./user-detail-components/NotificationSettingsPanel";
import styles from "./user-detail-components/userDetailStyles";

export default function UserDetailScreen({ onBack }) {
  const [panel, setPanel] = useState(null);

  const handleEditProfile = () => {
    setPanel("edit");
  };

  if (panel === "edit") {
    return <EditProfileForm onClose={() => setPanel(null)} />;
  }

  if (panel === "notifications") {
    return <NotificationSettingsPanel onClose={() => setPanel(null)} />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <UserDetailHeader onBack={onBack} />
      <UserProfileCard onEditProfile={handleEditProfile} />
      <AccountInformationSection />
      <NotificationSettingsSection onOpen={() => setPanel("notifications")} />
    </ScrollView>
  );
}