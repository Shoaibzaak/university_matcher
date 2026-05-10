/**
 * Pakistani mobile numbers for WhatsApp: country code +92 and a 10-digit mobile
 * national number starting with 3 (e.g. 3XX-XXXXXXX).
 */

const PK_MOBILE_NATIONAL = /^3\d{9}$/;

export type PakWhatsAppResult =
  | { ok: true; normalized: string }
  | { ok: false; error: string };

/** Accepts common local/international styles; returns E.164-style +923XXXXXXXXX. */
export function validatePakistaniWhatsApp(raw: string): PakWhatsAppResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "WhatsApp number is required." };
  }

  let digits = trimmed.replace(/[\s\-().]/g, "").replace(/^\+/, "");
  digits = digits.replace(/\D/g, "");

  if (digits.startsWith("0092")) {
    digits = digits.slice(2);
  }

  let national: string | null = null;

  if (digits.startsWith("92")) {
    if (digits.length !== 12) {
      return {
        ok: false,
        error:
          "After country code +92, a Pakistani mobile must have exactly 10 digits (e.g. +92 300 1234567).",
      };
    }
    national = digits.slice(2, 12);
  } else if (digits.startsWith("0") && digits.length === 11) {
    if (digits[1] !== "3") {
      return {
        ok: false,
        error:
          "Pakistani mobile numbers usually start with 03… (e.g. 0300 1234567).",
      };
    }
    national = digits.slice(1);
  } else if (digits.length === 10) {
    national = digits;
  } else {
    return {
      ok: false,
      error:
        "Use a Pakistani mobile: 03XX XXXXXXX, or +92 3XX XXXXXXX (with country code).",
    };
  }

  if (!national || !PK_MOBILE_NATIONAL.test(national)) {
    return {
      ok: false,
      error:
        "That does not look like a valid Pakistani mobile (must be 3XX-XXXXXXX after +92).",
    };
  }

  const normalized = `+92${national}`;
  if (normalized.length > 16) {
    return { ok: false, error: "WhatsApp number is too long." };
  }

  return { ok: true, normalized };
}
