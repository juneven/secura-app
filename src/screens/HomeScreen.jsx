import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Platform,
  ScrollView,
} from "react-native";

import HomeHeader from "./home/HomeHeader";
import LinkCheckerCard from "./home/LinkCheckerCard";
import ProtectionBanner from "./home/ProtectionBanner";
import RecentChecks from "./home/RecentChecks";

import {
  analyzeLink,
} from "../services/linkAnalysisService";

import styles from "./home/homeStyles";


const MAX_RECENT = 3;

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr",
  "May", "Jun", "Jul", "Aug",
  "Sep", "Oct", "Nov", "Dec",
];

const pad = (n) =>
  String(n).padStart(2, "0");


// ======================================
// HOSTNAME HELPER
// ======================================

export function getHostname(raw) {
  const text = String(raw).trim();

  const match = text.match(
    /^https?:\/\/(\[[^\]]+\]|[^:/?#]+)/i
  );

  return match
    ? match[1].toLowerCase()
    : text;
}


// ======================================
// CREATE SCAN RECORD
// ======================================

export function createScanRecord(rawUrl, result) {
  const url = String(rawUrl).trim();

  return {
    id: `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 10)}`,

    url,

    hostname: getHostname(url),

    status: result.status,

    statusLabel: result.label,

    message: result.message,

    reasonCode: result.reason_code,

    decisionSource: result.decision_source,

    decisionVersion: result.decision_version,

    checksComplete: result.checks_complete,

    threatTypes: result.threat_types,

    heuristicScore: result.heuristic_score,

    indicators: result.indicators,

    attribution: result.attribution ?? null,

    responseTimeMs: result.response_time_ms,

    checkedAt: Date.now(),
  };
}


// ======================================
// TIME HELPERS
// ======================================

export function formatRelativeTime(timestamp) {
  const seconds = Math.max(
    0,
    Math.floor((Date.now() - timestamp) / 1000)
  );

  if (seconds < 60) {
    return "Just now";
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  return `${Math.floor(hours / 24)}d ago`;
}

export function formatTimestamp(timestamp) {
  const d = new Date(timestamp);

  return `${pad(d.getDate())} ${
    MONTHS[d.getMonth()]
  } ${d.getFullYear()}, ${
    pad(d.getHours())
  }:${pad(d.getMinutes())}`;
}

export function isToday(timestamp) {
  return (
    new Date(timestamp).toDateString() ===
    new Date().toDateString()
  );
}


// ======================================
// NOTIFICATION
// ======================================

function notify(title, message) {
  if (Platform.OS === "web") {
    alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}


// ======================================
// HOME SCREEN
// ======================================

export default function HomeScreen({
  history = [],
  onAddScan,
  onViewAll,
  onOpenScan,
}) {
  const [linkInput, setLinkInput] =
    useState("");

  const [isAnalyzing, setIsAnalyzing] =
    useState(false);

  const [scanState, setScanState] =
    useState("idle");

  const requestRef = useRef(null);


  // Cancel active request when leaving Home.

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, []);


  // ====================================
  // CHECK LINK
  // ====================================

  const handleCheckLink = async () => {
    // Prevent duplicate requests.

    if (requestRef.current) {
      return;
    }

    if (!linkInput.trim()) {
      notify(
        "Link Required",
        "Please enter or paste a link first."
      );

      return;
    }

    const url = linkInput;

    const controller = new AbortController();

    requestRef.current = controller;

    setIsAnalyzing(true);

    setScanState("scanning");

    try {
      const result = await analyzeLink(url, {
        signal: controller.signal,

        onSlow: () => {
          if (!controller.signal.aborted) {
            setScanState("slow");
          }
        },
      });

      // Do not process cancelled requests.

      if (
        controller.signal.aborted ||
        result === null
      ) {
        return;
      }

      // Convert backend response into the
      // existing History record format.

      const record = createScanRecord(
        url,
        result
      );

      // Add the record to shared History.

      onAddScan?.(record);

      setScanState("completed");

      // Clear input after successful analysis.

      setLinkInput("");

      // Open actual result screen.

      onOpenScan?.(record);

    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      setScanState("error");

      notify(
        "Check Failed",
        error.message ||
          "Unable to complete the security check."
      );

    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;

        if (!controller.signal.aborted) {
          setIsAnalyzing(false);
        }
      }
    }
  };


  // ====================================
  // SHARE LINK HELP
  // ====================================

  const handleShareHelp = () => {
    notify(
      "Cara membagikan tautan",

      '1. Di aplikasi lain, tekan lama tautan lalu pilih Salin.\n' +
      '2. Buka Secura dan tempel tautan di kolom "Paste a link here".\n' +
      "3. Ketuk Check Link."
    );
  };


  // ====================================
  // OPEN RECENT CHECK
  // ====================================

  const handleOpenItem = (id) => {
    const record = history.find(
      (item) => item.id === id
    );

    if (record) {
      onOpenScan?.(record);
    }
  };


  // ====================================
  // MAXIMUM 3 RECENT CHECKS
  // ====================================

  const recentItems = history
    .slice(0, MAX_RECENT)
    .map((record) => ({
      ...record,
      timeLabel: formatRelativeTime(
        record.checkedAt
      ),
    }));


  // ====================================
  // RENDER
  // ====================================

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <HomeHeader />

      <LinkCheckerCard
        linkInput={linkInput}
        setLinkInput={setLinkInput}
        handleCheckLink={handleCheckLink}
        handleShareHelp={handleShareHelp}
        isAnalyzing={isAnalyzing}
      />

      <ProtectionBanner
        scanState={scanState}
      />

      <RecentChecks
        recentItems={recentItems}
        onViewAll={onViewAll}
        onOpenItem={handleOpenItem}
      />
    </ScrollView>
  );
}