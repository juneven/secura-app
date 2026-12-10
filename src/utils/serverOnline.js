if (
  typeof window === "undefined" &&
  typeof navigator !== "undefined" &&
  typeof navigator.onLine !== "boolean"
) {
  Object.defineProperty(navigator, "onLine", {
    value: true,
    configurable: true,
  });
}
