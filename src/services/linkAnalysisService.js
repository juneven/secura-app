import {
  ANALYSIS_BASE_URL,
  ANALYSIS_DEV_KEY,
  ANALYSIS_TIMEOUT_MS,
  ANALYSIS_ENDPOINTS,
  ANALYSIS_CONFIGURED,
} from "../config/api";

import {
  runRequest,
  HttpError,
  NetworkError,
} from "../utils/request";

const VALID_STATUSES = new Set([
  "safe",
  "careful",
  "avoid",
]);

const STATUS_LABELS = {
  safe: "Looks Safe",
  careful: "Be Careful",
  avoid: "Avoid This Link",
};

const GOOGLE_ADVISORY_URL =
  "https://www.google.com/safebrowsing/";

function validateInput(value) {
  if (typeof value !== "string") {
    throw new Error("Please enter a valid link.");
  }

  if (/[\x00-\x1F\x7F]/u.test(value)) {
    throw new Error("The link contains invalid characters.");
  }

  const url = value.trim();

  if (!url) {
    throw new Error("Please enter or paste a link first.");
  }

  if (url.length > 8192) {
    throw new Error("The link is too long.");
  }

  if (!/^https?:\/\//i.test(url)) {
    throw new Error(
      "Please enter a link starting with http:// or https://."
    );
  }

  if (/[\s\\]/u.test(url)) {
    throw new Error("The link contains invalid characters.");
  }

  return url;
}

function validateResponse(data) {
  if (
    !data ||
    typeof data !== "object" ||
    data.success !== true ||
    !VALID_STATUSES.has(data.status) ||
    data.label !== STATUS_LABELS[data.status] ||
    typeof data.message !== "string" ||
    typeof data.reason_code !== "string" ||
    typeof data.checks_complete !== "boolean" ||
    !Array.isArray(data.threat_types) ||
    !data.threat_types.every(
      (item) => typeof item === "string"
    ) ||
    !Array.isArray(data.indicators)
  ) {
    return false;
  }

  if (
    data.status === "safe" &&
    !data.checks_complete
  ) {
    return false;
  }

  if (
    data.status === "avoid" &&
    data.threat_types.length === 0
  ) {
    return false;
  }

  if (
    data.heuristic_score !== null &&
    (
      !Number.isInteger(data.heuristic_score) ||
      data.heuristic_score < 0 ||
      data.heuristic_score > 100
    )
  ) {
    return false;
  }

  const validIndicators = data.indicators.every(
    (indicator) =>
      indicator &&
      typeof indicator.code === "string" &&
      typeof indicator.description === "string" &&
      Number.isInteger(indicator.weight) &&
      indicator.weight >= 0 &&
      indicator.weight <= 100
  );

  if (!validIndicators) {
    return false;
  }

  if (
    data.status === "avoid" &&
    (
      data.attribution?.text !==
        "Advisory provided by Google" ||
      data.attribution?.url !== GOOGLE_ADVISORY_URL
    )
  ) {
    return false;
  }

  return true;
}

function getErrorMessage(error) {
  if (!error) {
    return "Unable to complete the security check.";
  }

  if (error.kind === "timeout") {
    return "The security check took too long. Please try again.";
  }

  if (error.kind === "network") {
    return "Unable to connect to the security service.";
  }

  if (error.kind === "http") {
    switch (error.status) {
      case 401:
        return "Security service authorization failed.";

      case 422:
        return "Please enter a valid HTTP or HTTPS link.";

      case 429:
        return "The service is busy. Please try again.";

      case 503:
        return "The security service is currently unavailable.";

      default:
        return "Unable to complete the security check.";
    }
  }

  return "An unexpected error occurred.";
}

export async function analyzeLink(
  value,
  { signal, onSlow } = {}
) {
  const url = validateInput(value);

  if (!ANALYSIS_CONFIGURED) {
    throw new Error(
      "The security service is not configured."
    );
  }

  const result = await runRequest(
    async (requestSignal) => {
      let response;

      try {
        response = await fetch(
          `${ANALYSIS_BASE_URL}${ANALYSIS_ENDPOINTS.analyze}`,
          {
            method: "POST",

            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              "X-Secura-Key": ANALYSIS_DEV_KEY,
            },

            body: JSON.stringify({ url }),

            signal: requestSignal,
          }
        );
      } catch (error) {
        if (requestSignal.aborted) {
          throw error;
        }

        throw new NetworkError();
      }

      if (!response.ok) {
        throw new HttpError(response.status);
      }

      try {
        return await response.json();
      } catch (error) {
        if (requestSignal.aborted) {
          throw error;
        }

        return null;
      }
    },

    {
      timeoutMs: ANALYSIS_TIMEOUT_MS,
      slowAfterMs: 3000,
      signal,
      onSlow,
    }
  );

  if (result.cancelled) {
    return null;
  }

  if (!result.ok) {
    throw new Error(
      getErrorMessage(result.error)
    );
  }

  if (!validateResponse(result.data)) {
    throw new Error(
      "The security service returned an invalid result."
    );
  }

  return result.data;
}