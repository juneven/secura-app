import { View } from "react-native";

import Text from "@/components/AppText";

import HistoryCard from "./HistoryCard";
import styles from "./historyStyles";

export default function HistoryGroup({
  title,
  items = [],
  onOpenItem,
}) {
  if (items.length === 0) return null;

  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle}>
        {title}
      </Text>

      {items.map((item) => (
        <HistoryCard
          key={item.id}
          item={item}
          onPress={() => onOpenItem?.(item.id)}
        />
      ))}
    </View>
  );
}