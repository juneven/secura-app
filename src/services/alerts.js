import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Notifications from "expo-notifications";
import { AndroidImportance, AndroidNotificationVisibility } from "expo-notifications";
import { Platform, Vibration } from "react-native";

import { getSettings } from "./settings";

// Channel Android tidak bisa diubah setelah dibuat, jadi ada satu channel per
// kombinasi suara x getar, dan versi (v3) dinaikkan supaya channel lama diganti.
const CHANNEL_VERSION = "v3";
const OLD_CHANNELS = ["dangerous-links", "dangerous-links-loud-v2", "dangerous-links-quiet-v2"];

// File suara kustom (didaftarkan lewat plugin expo-notifications di app.json).
// Hanya ada di development build / APK, tidak ada di Expo Go.
const CUSTOM_SOUND = "danger_alert.wav";
const VIBRATION_PATTERN = [0, 400, 200, 400, 200, 600];

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

let configured = false;
let customSoundWorks = !isExpoGo;

function channelId(sound, vibrate) {
  return `alerts-${sound ? "sound" : "mute"}-${vibrate ? "vib" : "novib"}-${CHANNEL_VERSION}`;
}

async function createChannel(sound, vibrate) {
  const base = {
    name: `Link alerts (${sound ? "sound" : "no sound"}, ${vibrate ? "vibrate" : "no vibration"})`,
    importance: AndroidImportance.HIGH,
    enableVibrate: vibrate,
    lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
    ...(vibrate ? { vibrationPattern: VIBRATION_PATTERN } : {}),
  };
  const id = channelId(sound, vibrate);

  if (!sound) {
    await Notifications.setNotificationChannelAsync(id, { ...base, sound: null });
    return;
  }

  if (customSoundWorks) {
    try {
      await Notifications.setNotificationChannelAsync(id, { ...base, sound: CUSTOM_SOUND });
      return;
    } catch {
      // File suara tidak ada di build ini, pakai suara bawaan sistem
      customSoundWorks = false;
    }
  }

  await Notifications.setNotificationChannelAsync(id, { ...base, sound: "default" });
}

async function configureNative() {
  if (configured) return;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === "android") {
    for (const id of OLD_CHANNELS) {
      try {
        await Notifications.deleteNotificationChannelAsync(id);
      } catch {
        // Channel lama mungkin tidak ada
      }
    }

    for (const sound of [true, false]) {
      for (const vibrate of [true, false]) {
        await createChannel(sound, vibrate);
      }
    }
  }

  configured = true;
}

export async function requestNotificationPermission() {
  try {
    if (Platform.OS === "web") {
      if (typeof Notification === "undefined") return false;
      if (Notification.permission === "granted") return true;
      if (Notification.permission === "denied") return false;

      return (await Notification.requestPermission()) === "granted";
    }

    // Channel harus ada sebelum izin diminta (Android 13+)
    await configureNative();

    const current = await Notifications.getPermissionsAsync();

    if (current.granted) return true;
    if (!current.canAskAgain) return false;

    const next = await Notifications.requestPermissionsAsync();

    return next.granted;
  } catch (error) {
    console.warn("[alerts] permission request failed:", error);
    return false;
  }
}

export async function hasNotificationPermission() {
  try {
    if (Platform.OS === "web") {
      return typeof Notification !== "undefined" && Notification.permission === "granted";
    }

    const current = await Notifications.getPermissionsAsync();

    return current.granted;
  } catch {
    return false;
  }
}

// Bunyi beep singkat di web (tidak butuh file audio).
// Browser bisa menolaknya jika belum ada interaksi pengguna.
function playWebBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;

    if (!Ctx) return;

    const ctx = new Ctx();
    const gain = ctx.createGain();

    gain.connect(ctx.destination);
    gain.gain.value = 0.2;

    [880, 660, 880, 660].forEach((freq, i) => {
      const osc = ctx.createOscillator();

      osc.type = "square";
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start(ctx.currentTime + i * 0.25);
      osc.stop(ctx.currentTime + i * 0.25 + 0.2);
    });

    setTimeout(() => ctx.close(), 1500);
  } catch {
    // Diabaikan: suara hanyalah tambahan
  }
}

function vibrateInApp() {
  try {
    if (Platform.OS === "web") {
      if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(VIBRATION_PATTERN);
      return;
    }

    Vibration.vibrate(Platform.OS === "android" ? VIBRATION_PATTERN : 500);
  } catch {
    // Diabaikan
  }
}

// Getar (via API app) dan beep web untuk tautan berbahaya.
// Di Android, getar dari notifikasi dikendalikan channel, jadi API app hanya
// dipakai kalau tidak ada notifikasi yang dikirim.
function playInAppFeedback({ notificationWillSend }) {
  const { alertVibrate, alertSound } = getSettings();

  if (alertVibrate && !(Platform.OS === "android" && notificationWillSend)) {
    vibrateInApp();
  }

  if (alertSound && Platform.OS === "web") {
    playWebBeep();
  }
}

// Satu pintu untuk semua hasil scan (tombol Check Link dan auto-scan).
// Membaca pengaturan saat dipanggil, jadi tidak bergantung pada nilai lama.
export function handleScanAlert(record) {
  const { alertNotif, alertType } = getSettings();
  const isDanger = record.status === "avoid";
  const willNotify = alertNotif && (isDanger || alertType === "all");

  console.log("[alerts] scan result", { status: record.status, alertNotif, alertType, willNotify });

  if (isDanger) {
    playInAppFeedback({ notificationWillSend: willNotify });
  }

  if (willNotify) {
    sendDangerNotification(record);
  }
}

// Untuk tombol "Send test alert" di pengaturan notifikasi
export async function sendTestAlert() {
  const granted = await requestNotificationPermission();

  if (!granted) return { granted: false, sent: false };

  playInAppFeedback({ notificationWillSend: true });

  const sent = await sendDangerNotification({
    status: "avoid",
    hostname: "test.example",
    url: "https://test.example",
  });

  return { granted: true, sent };
}

export async function sendDangerNotification(record) {
  const isDanger = record.status === "avoid";
  const title = isDanger ? "Dangerous link detected" : "Link checked";
  const body = isDanger
    ? `${record.hostname} contains words often used in dangerous links. Do not open it.`
    : `No suspicious words were found in ${record.hostname}. This is only a basic check.`;

  // Suara dan getar hanya untuk tautan berbahaya; hasil aman dikirim senyap
  const { alertSound, alertVibrate } = getSettings();
  const withSound = isDanger && alertSound;
  const withVibrate = isDanger && alertVibrate;

  try {
    if (Platform.OS === "web") {
      if (typeof Notification === "undefined" || Notification.permission !== "granted") return false;

      new Notification(title, { body, silent: !withSound });
      return true;
    }

    await configureNative();

    const current = await Notifications.getPermissionsAsync();

    if (!current.granted) {
      if (!current.canAskAgain) return false;

      const next = await Notifications.requestPermissionsAsync();

      if (!next.granted) return false;
    }

    let sound = false;

    if (withSound) {
      sound = Platform.OS === "ios" && customSoundWorks ? CUSTOM_SOUND : "default";
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound,
        data: { status: record.status, url: record.url },
        ...(Platform.OS === "android" ? { channelId: channelId(withSound, withVibrate) } : {}),
      },
      trigger: null,
    });

    console.log("[alerts] notification scheduled", { status: record.status });

    return true;
  } catch (error) {
    console.warn("[alerts] failed to send notification:", error);
    return false;
  }
}
