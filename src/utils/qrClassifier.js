const MAX_URL_LENGTH = 8192;

export function classifyQRPayload(payload) {
  if (typeof payload !== "string") {
    return {
      supported: false,
      type: "invalid",
      message: "Invalid QR code content.",
    };
  }

  if (/[\x00-\x1F\x7F]/u.test(payload)) {
    return {
      supported: false,
      type: "invalid",
      message: "The QR code contains invalid characters.",
    };
  }

  const data = payload.trim();

  if (!data) {
    return {
      supported: false,
      type: "empty",
      message: "The QR code does not contain any data.",
    };
  }

  if (data.length > MAX_URL_LENGTH) {
    return {
      supported: false,
      type: "invalid",
      message: "The QR code content is too long.",
    };
  }

  // HTTP and HTTPS URLs.

  if (/^https?:\/\//i.test(data)) {
    if (
      /[\s\\]/u.test(data) ||
      !/^https?:\/\/[^/?#]+/i.test(data)
    ) {
      return {
        supported: false,
        type: "invalid",
        message: "The QR code contains an invalid link.",
      };
    }

    return {
      supported: true,
      type: "url",
      url: data,
    };
  }

  // Potential payment QR payload.
  // This is not QRIS authentication.

  if (/^000201/.test(data)) {
    return {
      supported: false,
      type: "payment",
      message:
        "Payment QR codes are not supported yet.",
    };
  }

  // Wi-Fi QR codes.

  if (/^WIFI:/i.test(data)) {
    return {
      supported: false,
      type: "wifi",
      message:
        "Wi-Fi QR codes are not supported.",
    };
  }

  // Other protocols and data.

  return {
    supported: false,
    type: "unsupported",
    message:
      "This QR code does not contain a supported website link.",
  };
}