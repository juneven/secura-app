import {
  Image,
  TouchableOpacity,
  View,
} from "react-native";

import Text from "@/components/AppText";
import { useProfile } from "@/services/profile";

import styles from "./settingsStyles";

export default function ProfileCard({
  onNavigateToUserDetail,
}) {
  const { name, photoUri } = useProfile();

  const displayName = name?.trim() || "Secura User";

  return (
    <TouchableOpacity
      style={styles.profileCard}
      activeOpacity={0.8}
      onPress={onNavigateToUserDetail}
      accessibilityRole="button"
      accessibilityLabel={`${displayName}. View profile details`}
    >
      <View style={styles.profileLeft}>
        {/* Profile photo or default avatar */}

        {photoUri ? (
          <Image
            source={{ uri: photoUri }}
            style={styles.avatarPhoto}
          />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>
              👤
            </Text>
          </View>
        )}

        {/* Profile name */}

        <Text
          style={styles.profileName}
          numberOfLines={1}
        >
          {displayName}
        </Text>
      </View>

      {/* Navigation indicator */}

      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}