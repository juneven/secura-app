import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";
import Text from "@/components/AppText";
import { useProfile } from "@/services/profile";
import styles from "./userDetailStyles";

export default function UserDetailHeader({ onBack }) {
  const { name } = useProfile();

  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        activeOpacity={0.8}
        onPress={onBack}
      >
        <Ionicons name="arrow-back" size={22} color="#4E8DF8" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{name}</Text>
    </View>
  );
}