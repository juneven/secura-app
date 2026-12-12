import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";

import Text from "@/components/AppText";

import ShieldBadge from "./ShieldBadge";
import styles from "./historyStyles";

export default function HistoryCard({ item, onPress }) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.url}, ${item.statusLabel}. View details`}
    >
      <View style={styles.cardLeft}>
        <ShieldBadge status={item.status} />

        <View style={styles.cardTexts}>
          <Text
            style={styles.cardUrl}
            numberOfLines={1}
          >
            {item.url}
          </Text>

          <Text
            style={[
              styles.cardStatus,
              item.status === "avoid"
                ? styles.textRed
                : item.status === "careful"
                  ? styles.textOrange
                  : styles.textGreen,
            ]}
            numberOfLines={1}
          >
            {item.statusLabel}
          </Text>
        </View>
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Text style={styles.cardTime}>
          {item.time}
        </Text>

        <Ionicons
          name="chevron-forward"
          size={18}
          color="#8FA3C7"
        />
      </View>
    </TouchableOpacity>
  );
}