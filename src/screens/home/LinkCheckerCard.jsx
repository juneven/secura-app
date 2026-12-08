import { Ionicons } from "@expo/vector-icons";

import {
  ActivityIndicator,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import styles from "./homeStyles";

export default function LinkCheckerCard({
  linkInput,
  setLinkInput,
  handleCheckLink,
  handleShareHelp,
  isAnalyzing = false,
}) {
  return (
    <View style={styles.card}>

      <Text style={styles.cardTitle}>
        Is this link safe?
      </Text>

      <Text style={styles.cardSubtitle}>
        Check a link before you click
      </Text>

      <View style={styles.inputBox}>
        <Ionicons
          name="link-outline"
          size={20}
          color="#5B8DEF"
          style={styles.inputIcon}
        />

        <TextInput
          style={styles.textInput}
          placeholder="Paste a link here"
          placeholderTextColor="#7A93B8"
          value={linkInput}
          onChangeText={setLinkInput}
          editable={!isAnalyzing}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          multiline
        />
      </View>

      <TouchableOpacity
        style={[
          styles.checkButton,
          isAnalyzing && {
            opacity: 0.8,
          },
        ]}
        activeOpacity={0.85}
        onPress={handleCheckLink}
        disabled={isAnalyzing}
        accessibilityRole="button"
        accessibilityState={{
          disabled: isAnalyzing,
          busy: isAnalyzing,
        }}
      >
        {isAnalyzing ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
            />

            <Text style={styles.checkButtonText}>
              Checking...
            </Text>
          </View>
        ) : (
          <Text style={styles.checkButtonText}>
            Check Link
          </Text>
        )}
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

        <Text style={styles.shareButtonText}>
          How to share a link
        </Text>
      </TouchableOpacity>

    </View>
  );
}