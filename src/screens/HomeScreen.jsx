import { useEffect, useRef, useState } from "react";
import { Alert, Platform, ScrollView, TouchableOpacity } from "react-native";

import Text from "@/components/AppText";

// Home components
import HomeHeader from "./home/HomeHeader";
import LinkCheckerCard from "./home/LinkCheckerCard";
import ProtectionBanner from "./home/ProtectionBanner";
import RecentChecks from "./home/RecentChecks";

// Services
import { handleScanAlert } from "../services/alerts";
import { analyzeLink } from "../services/linkAnalysisService";

import styles from "./home/homeStyles";

const MAX_RECENT = 3;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const pad = (n) => String(n).padStart(2, "0");

export function getHostname(raw) {
  const text = String(raw).trim();

  const match = text.match(/^https?:\/\/(\[[^\]]+\]|[^:/?#]+)/i);

  return match ? match[1].toLowerCase() : text;
}

export function createScanRecord(rawUrl, result, source = "manual") {
  const url = String(rawUrl).trim();

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,

    url,
    hostname: getHostname(url),
    source,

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

  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function isToday(timestamp) {
  return new Date(timestamp).toDateString() === new Date().toDateString();
}

export function notify(title, message) {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.alert(`${title}\n\n${message}`);
    }
  } else {
    Alert.alert(title, message);
  }
}

function getCheckErrorDialog(error) {
  const message = String(error?.message ?? "");
  const normalized = message.toLowerCase();

  // Security service configuration error
  if (normalized.includes("not configured") || normalized.includes("configuration")) {
    return {
      tone: "error",
      title: "Security service unavailable",
      message: "The security service is not ready right now. Please try again later.",
    };
  }

  // Request timeout
  if (error?.kind === "timeout" || normalized.includes("too long") || normalized.includes("timed out") || normalized.includes("timeout")) {
    return {
      tone: "warning",
      title: "Check timed out",
      message: "We couldn’t complete the security check in time. Please try again in a moment.",
    };
  }

  // Network connection error
  if (error?.kind === "network" || normalized.includes("network") || normalized.includes("connection") || normalized.includes("cannot be reached") || normalized.includes("could not reach") || normalized.includes("unable to reach")) {
    return {
      tone: "warning",
      title: "Connection unavailable",
      message: "Secura couldn’t connect to the security service. Check your internet connection and try again.",
    };
  }

  // Invalid URL
  if (normalized.includes("invalid") || normalized.includes("valid url") || normalized.includes("valid link") || normalized.includes("http://") || normalized.includes("https://")) {
    return {
      tone: "info",
      title: "Invalid link",
      message: "Please enter a valid website link that starts with http:// or https://.",
    };
  }

  // Server busy
  if (normalized.includes("busy") || normalized.includes("too many requests")) {
    return {
      tone: "warning",
      title: "Security service is busy",
      message: "The security service is handling many requests. Please wait a moment and try again.",
    };
  }

  // Default error
  return {
    tone: "error",
    title: "Security check unavailable",
    message: "Secura couldn’t complete your security check right now. Please try again shortly.",
  };
}

export default function HomeScreen({ history = [], onAddScan, onViewAll, onOpenScan, onOpenQRScanner, qrScanCompleted = false, onConsumeQRCompletion, onShowDialog }) {
  // Application state
  const [linkInput, setLinkInput] = useState("");

  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [scanState, setScanState] = useState(qrScanCompleted ? "completed" : "idle");

  const requestRef = useRef(null);

  const showMessage = ({ tone = "info", title, message, buttonText = "Got it" }) => {
    if (typeof onShowDialog === "function") {
      onShowDialog({
        tone,
        title,
        message,
        buttonText,
      });

      return;
    }

    notify(title, message);
  };

  useEffect(() => {
    if (qrScanCompleted) {
      setScanState("completed");

      onConsumeQRCompletion?.();
    }
  }, [qrScanCompleted, onConsumeQRCompletion]);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, []);

  const handleCheckLink = async () => {
    // Prevent duplicate requests.
    if (requestRef.current) return;

    if (!linkInput.trim()) {
      showMessage({
        tone: "info",
        title: "Enter a link",
        message: "Paste or type the website link you want to check before continuing.",
        buttonText: "Got it",
      });

      return;
    }

    const url = linkInput;
    const controller = new AbortController();

    requestRef.current = controller;

    setIsAnalyzing(true);
    setScanState("scanning");

    try {
      // Analyze URL using Hybrid Detection Backend.
      const result = await analyzeLink(url, {
        signal: controller.signal,

        onSlow: () => {
          if (!controller.signal.aborted) {
            setScanState("slow");
          }
        },
      });

      // Ignore cancelled requests.
      if (controller.signal.aborted) {
        return;
      }

      if (result === null) {
        setScanState("idle");
        return;
      }

      // Create standardized scan record.
      const record = createScanRecord(url, result, "manual");

      // Save record to shared History.
      onAddScan?.(record);

      // Update Protection Banner.
      setScanState("completed");

      // Clear input after successful analysis.
      setLinkInput("");

      // Trigger scan notification without affecting
      // the completed security check.
      try {
        await handleScanAlert(record);
      } catch {
        // Notification failure must not invalidate
        // a successful security check.
      }

      // Stay on Home Screen.
      // Scan Detail is opened through Recent Checks.
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      setScanState("error");

      showMessage(getCheckErrorDialog(error));
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;

        if (!controller.signal.aborted) {
          setIsAnalyzing(false);
        }
      }
    }
  };

  const handleShareHelp = () => {
    showMessage({
      tone: "info",
      title: "How to share a link",
      message: "1. Copy a link from another app.\n\n" + "2. Open Secura and paste the link.\n\n" + "3. Tap Check Link to get started.",
      buttonText: "Got it",
    });
  };

  const handleOpenItem = (id) => {
    const record = history.find((item) => item.id === id);

    if (record) {
      onOpenScan?.(record);
    }
  };

  // ======================================
  // QR SCANNER NAVIGATION
  // ======================================

  const handleOpenQRScanner = () => {
    if (requestRef.current) return;

    onOpenQRScanner?.();
  };

  // ======================================
  // RECENT CHECKS
  // ======================================

  const recentItems = history.slice(0, MAX_RECENT).map((record) => ({
    ...record,
    timeLabel: formatRelativeTime(record.checkedAt),
  }));

  // ======================================
  // SCREEN RENDERING
  // ======================================

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {/* Home header */}

      <HomeHeader />

      {/* Manual URL checker */}

      <LinkCheckerCard linkInput={linkInput} setLinkInput={setLinkInput} handleCheckLink={handleCheckLink} handleShareHelp={handleShareHelp} isAnalyzing={isAnalyzing} />

      {/* QR Code Scanner */}

      <TouchableOpacity
        onPress={handleOpenQRScanner}
        disabled={isAnalyzing}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Scan QR Code"
        accessibilityState={{
          disabled: isAnalyzing,
        }}
        style={{
          backgroundColor: "#5B8DEF",
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: "center",
          marginBottom: 12,
          opacity: isAnalyzing ? 0.6 : 1,
        }}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontWeight: "600",
            fontSize: 15,
          }}
        >
          Scan QR Code
        </Text>
      </TouchableOpacity>

      {/* Dynamic protection status */}

      <ProtectionBanner scanState={scanState} />

      {/* Latest three security checks */}

      <RecentChecks recentItems={recentItems} onViewAll={onViewAll} onOpenItem={handleOpenItem} />
    </ScrollView>
  );
}
