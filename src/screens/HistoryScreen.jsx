import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import HistoryFilters from "./history/HistoryFilters";
import HistoryGroup from "./history/HistoryGroup";
import styles from "./history/historyStyles";
import { formatRelativeTime, isToday } from "./HomeScreen";

export default function HistoryScreen({ history = [] }) {
  const [filter, setFilter] = useState("all");

  // Bentuk data sesuai yang dipakai HistoryCard
  const items = history.map((record) => ({
    id: record.id,
    url: record.hostname,
    status: record.status,
    statusLabel: record.statusLabel,
    time: formatRelativeTime(record.checkedAt),
    dateGroup: isToday(record.checkedAt) ? "today" : "past",
  }));

  const filteredItems = items.filter((item) => {
    if (filter === "safe") return item.status === "safe";
    if (filter === "risky")
      return item.status === "avoid" || item.status === "careful";
    return true;
  });

  const todayList = filteredItems.filter((i) => i.dateGroup === "today");
  const pastList = filteredItems.filter((i) => i.dateGroup === "past");

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>History</Text>
      <Text style={local.note}>
        Basic local checks only. History clears when the app restarts.
      </Text>
      <HistoryFilters filter={filter} setFilter={setFilter} />

      {filteredItems.length === 0 ? (
        <View style={local.empty}>
          <Text style={local.emptyTitle}>
            {history.length === 0 ? "No checks yet" : "No matching checks"}
          </Text>
          <Text style={local.emptyText}>
            {history.length === 0
              ? "Links you check on the Home screen will appear here."
              : "Try a different filter."}
          </Text>
        </View>
      ) : (
        <>
          <HistoryGroup title="Today" items={todayList} />
          <HistoryGroup title="Earlier" items={pastList} />
        </>
      )}
    </ScrollView>
  );
}

const local = StyleSheet.create({
  note: {
    fontSize: 12,
    color: "#5B6B86",
    marginTop: -8,
    marginBottom: 14,
  },
  empty: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F1B33",
    marginBottom: 2,
  },
  emptyText: {
    fontSize: 12,
    color: "#5B6B86",
    textAlign: "center",
  },
});
