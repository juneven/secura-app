import { useSyncExternalStore } from "react";

const DEFAULT_PROFILE = {
  name: "Secura User",
  email: "",
  photoUri: null,
};

let profile = DEFAULT_PROFILE;

const listeners = new Set();

function emit() {
  listeners.forEach((listener) => {
    listener();
  });
}

export function getProfile() {
  return profile;
}

export function setProfile(changes) {
  profile = { ...profile, ...changes };

  emit();
}

export function resetProfile() {
  profile = DEFAULT_PROFILE;

  emit();
}

export function useProfile() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);

      return () => {
        listeners.delete(cb);
      };
    },
    () => profile,
    () => profile,
  );
}
