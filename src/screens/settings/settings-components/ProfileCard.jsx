import { Image, TouchableOpacity, View } from "react-native";
import Text from "@/components/AppText";
import { useProfile } from "@/services/profile";
import styles from "./settingsStyles";

export default function ProfileCard({ onNavigateToUserDetail }) {
  const { name, photoUri } = useProfile();

  return (
    <TouchableOpacity
      style={styles.profileCard}
      activeOpacity={0.8}
      onPress={onNavigateToUserDetail}
    >
      <View style={styles.profileLeft}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.avatarPhoto} />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>👤</Text>
          </View>
        )}
        <Text style={styles.profileName}>{name}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}