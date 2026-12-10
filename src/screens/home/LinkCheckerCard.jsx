import { Ionicons } from "@expo/vector-icons";
import { TextInput, TouchableOpacity, View } from "react-native";
import Text, { scaleTextStyle } from "@/components/AppText";
import { useSettings } from "@/services/settings";
import styles from "./homeStyles";

export default function LinkCheckerCard({
  linkInput,
  setLinkInput,
  handleCheckLink,
  handleShareHelp,
}) {
  const { largeText } = useSettings();

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Is this link safe?</Text>
      <Text style={styles.cardSubtitle}>Check a link before you click</Text>

      <View style={styles.inputBox}>
        <Ionicons
          name="link-outline"
          size={20}
          color="#5B8DEF"
          style={styles.inputIcon}
        />
        <TextInput
          style={scaleTextStyle(styles.textInput, largeText)}
          placeholder="Paste a link here"
          placeholderTextColor="#7A93B8"
          value={linkInput}
          onChangeText={setLinkInput}
          multiline
        />
      </View>

      <TouchableOpacity
        style={styles.checkButton}
        activeOpacity={0.85}
        onPress={handleCheckLink}
        accessibilityRole="button"
      >
        <Text style={styles.checkButtonText}>Check Link</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.shareButton}
        activeOpacity={0.6}
        onPress={handleShareHelp}
        accessibilityRole="button"
      >
        <Ionicons
          name="help-circle-outline"
          size={16}
          color="#1D4ED8"
          style={{ marginRight: 5 }}
        />
        <Text style={styles.shareButtonText}>How to share a link</Text>
      </TouchableOpacity>
    </View>
  );
}
