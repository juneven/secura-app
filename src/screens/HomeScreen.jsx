import { useState } from "react";
import { Alert, Platform, ScrollView } from "react-native";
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

function notify(title, message) {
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
      const msg = "Silakan masukkan atau tempel tautan terlebih dahulu.";
      Platform.OS === "web" ? alert(msg) : Alert.alert("Perhatian", msg);
      return;
    }

    const record = createScanRecord(linkInput);
    onAddScan?.(record);

    const msg =
      record.status === "avoid"
        ? "Tautan ini mengandung kata yang sering dipakai pada tautan berbahaya (apk, hadiah, atau claim). Sebaiknya jangan dibuka. Ini hanya pemeriksaan dasar di perangkat, bukan verifikasi keamanan."
        : "Tidak ditemukan kata mencurigakan pada tautan ini. Ini hanya pemeriksaan dasar di perangkat dan tidak menjamin tautan aman. Tetap berhati-hati sebelum membukanya.";
    notify("Hasil Pengecekan Dasar", msg);
  };

  const handleShareHelp = () => {
    notify(
      "Cara membagikan tautan",
      "1. Di aplikasi lain, tekan lama tautan lalu pilih Salin.\n2. Buka Secura dan tempel tautan di kolom \"Paste a link here\".\n3. Ketuk Check Link.",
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
