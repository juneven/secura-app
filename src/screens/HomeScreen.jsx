import { useState } from "react";
import { Alert, Platform, ScrollView } from "react-native";
import { handleScanAlert } from "../services/alerts";
import HomeHeader from "./home/HomeHeader";
import LinkCheckerCard from "./home/LinkCheckerCard";
import ProtectionBanner from "./home/ProtectionBanner";
import RecentChecks from "./home/RecentChecks";
import styles from "./home/homeStyles";

const MAX_RECENT = 3;

// Kata kunci pemeriksaan dasar (lokal, di perangkat). Bukan layanan keamanan.
const RISKY_KEYWORDS = ["apk", "hadiah", "claim"];

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const pad = (n) => String(n).padStart(2, "0");

// Mengambil hostname dari teks tautan tanpa bergantung pada global URL
export function getHostname(raw) {
  const text = String(raw).trim();
  const match = text.match(/^(?:[a-z][a-z0-9+.-]*:\/\/)?(?:[^@/?#]*@)?([^:/?#]+)/i);
  return match ? match[1].toLowerCase() : text;
}

// Membuat satu catatan hasil pengecekan dasar
export function createScanRecord(rawUrl) {
  const url = String(rawUrl).trim();
  const lower = url.toLowerCase();
  const matchedKeywords = RISKY_KEYWORDS.filter((k) => lower.includes(k));
  const flagged = matchedKeywords.length > 0;

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    url,
    hostname: getHostname(url),
    status: flagged ? "avoid" : "safe",
    statusLabel: flagged ? "Suspicious words found" : "No warning found",
    matchedKeywords,
    checkedAt: Date.now(),
  };
}

export function formatRelativeTime(timestamp) {
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function formatTimestamp(timestamp) {
  const d = new Date(timestamp);
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export function isToday(timestamp) {
  return new Date(timestamp).toDateString() === new Date().toDateString();
}

export function notify(title, message) {
  if (Platform.OS === "web") {
    alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function HomeScreen({
  history = [],
  onAddScan,
  onViewAll,
  onOpenScan,
}) {
  const [linkInput, setLinkInput] = useState("");

  const handleCheckLink = () => {
    if (!linkInput.trim()) {
      const msg = "Please enter or paste a link first.";
      Platform.OS === "web" ? alert(msg) : Alert.alert("Attention", msg);
      return;
    }

    const record = createScanRecord(linkInput);
    onAddScan?.(record);

    const msg =
      record.status === "avoid"
        ? "This link contains words often used in dangerous links (apk, hadiah meaning gift, or claim). You should not open it. This is only a basic check on your device, not a security verification."
        : "No suspicious words were found in this link. This is only a basic check on your device and does not guarantee the link is safe. Stay careful before opening it.";
    handleScanAlert(record);
    notify("Basic Check Result", msg);
  };

  const handleShareHelp = () => {
    notify(
      "How to share a link",
      "1. In another app, long-press the link and choose Copy.\n2. Open Secura and paste the link in the \"Paste a link here\" field.\n3. Tap Check Link.",
    );
  };

  const handleOpenItem = (id) => {
    const record = history.find((r) => r.id === id);
    if (record) onOpenScan?.(record);
  };

  const recentItems = history.slice(0, MAX_RECENT).map((record) => ({
    ...record,
    timeLabel: formatRelativeTime(record.checkedAt),
  }));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <HomeHeader />
      <LinkCheckerCard
        linkInput={linkInput}
        setLinkInput={setLinkInput}
        handleCheckLink={handleCheckLink}
        handleShareHelp={handleShareHelp}
      />
      <ProtectionBanner />
      <RecentChecks
        recentItems={recentItems}
        onViewAll={onViewAll}
        onOpenItem={handleOpenItem}
      />
    </ScrollView>
  );
}
