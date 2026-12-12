import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";
import Text from "@/components/AppText";
import ShieldBadge from "../history/ShieldBadge";
import styles from "./homeStyles";

const STATUS_TEXT = {
  avoid: styles.textRed,
  careful: styles.textOrange,
  safe: styles.textGreen,
};

export default function RecentChecks({ recentItems, onViewAll, onOpenItem }) {
  return (
    <>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Checks</Text>
        <TouchableOpacity
          style={styles.viewAll}
          activeOpacity={0.6}
          onPress={onViewAll}
          accessibilityRole="button"
          accessibilityLabel="View all checks"
        >
          <Text style={styles.viewAllText}>View all</Text>
        </TouchableOpacity>
      </View>

      {recentItems.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="time-outline" size={26} color="#8FA3C7" />
          <Text style={styles.emptyTitle}>No checks yet</Text>
          <Text style={styles.emptyText}>
            Links you check will appear here.
          </Text>
        </View>
      ) : (
        <View style={styles.recentList}>
          {recentItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.historyCard}
              activeOpacity={0.7}
              onPress={() => onOpenItem(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`${item.hostname}, ${item.statusLabel}. View details`}
            >
              <ShieldBadge status={item.status} />
              <View style={styles.historyTexts}>
                <Text style={styles.historyHost} numberOfLines={1}>
                  {item.hostname}
                </Text>
                <Text
                  style={[
                    styles.historyStatus,
                    STATUS_TEXT[item.status] ?? styles.textGreen,
                  ]}
                  numberOfLines={1}
                >
                  {item.statusLabel}
                </Text>
              </View>
              <View style={styles.historyRight}>
                <Text style={styles.historyTime}>{item.timeLabel}</Text>
                <Ionicons name="chevron-forward" size={18} color="#8FA3C7" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </>
  );
}
