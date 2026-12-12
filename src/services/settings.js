import { useSyncExternalStore } from "react";

export const TEXT_SCALE = 1.3;

let settings = {
  autoScan: false,
  alertNotif: false,
  largeText: false,
  saveHistory: true,
  alertType: "dangerous",
  alertSound: true,
  alertVibrate: true,
};

const listeners = new Set();

export function getSettings() {
  return settings;
}

export function setSetting(key, value) {
  if (settings[key] === value) return;

  settings = { ...settings, [key]: value };

  listeners.forEach((listener) => {
    listener();
  });
}

export function useSettings() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);

      return () => {
        listeners.delete(cb);
      };
    },
    () => settings,
    () => settings,
  );
}
