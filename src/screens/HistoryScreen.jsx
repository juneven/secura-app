import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import Text from "@/components/AppText";

import HistoryFilters from "./history/HistoryFilters";
import HistoryGroup from "./history/HistoryGroup";
import styles from "./history/historyStyles";

import { formatRelativeTime, isToday } from "./HomeScreen";

export default function HistoryScreen({
  history = [],
  onOpenScan,
}) {
  const [filter, setFilter] = useState("all");

  // Convert history records into display items.
  const items = history.map((record) => ({
    id: record.id,
    url: record.hostname,
    status: record.status,
    statusLabel: record.statusLabel,
    time: formatRelativeTime(record.checkedAt),
    dateGroup: isToday(record.checkedAt) ? "today" : "past",
  }));

  // Filter history according to selected status.
  const filteredItems = items.filter((item) => {
    if (filter === "safe") {
      return item.status === "safe";
    }

    if (filter === "risky") {
      return (
        item.status === "avoid" ||
        item.status === "careful"
      );
    }

    return true;
  });

  // Group history by date.
  const todayList = filteredItems.filter(
    (item) => item.dateGroup === "today"
  );

  const pastList = filteredItems.filter(
    (item) => item.dateGroup === "past"
  );

  // Open the complete scan record.
  const handleOpenItem = (id) => {
    const record = history.find(
      (item) => item.id === id
    );

    if (record) {
      onOpenScan?.(record);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Screen title */}

      <Text style={styles.title}>History</Text>

      {/* History filters */}

      <HistoryFilters
        filter={filter}
        setFilter={setFilter}
      />

      {/* Empty state or history list */}

      {filteredItems.length === 0 ? (
        <View style={local.empty}>
          <Text style={local.emptyTitle}>
            {history.length === 0
              ? "No checks yet"
              : "No matching checks"}
          </Text>

          <Text style={local.emptyText}>
            {history.length === 0
              ? "Your saved link checks will appear here."
              : "Try a different filter."}
          </Text>
        </View>
      ) : (
        <>
          <HistoryGroup
            title="Today"
            items={todayList}
            onOpenItem={handleOpenItem}
          />

          <HistoryGroup
            title="Earlier"
            items={pastList}
            onOpenItem={handleOpenItem}
          />
        </>
      )}
    </ScrollView>
  );
}

const local = StyleSheet.create({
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