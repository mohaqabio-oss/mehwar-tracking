export interface WhatsAppShareParams {
  trackingCode: string;
  customerName: string;
  customerPhone: string | null | undefined;
  stageLabel: string;
  publicNote?: string | null;
  trackingUrl: string;
}

/**
 * Builds a tracking URL for a given tracking code.
 * Uses the provided origin, then window.location.origin on the client,
 * then NEXT_PUBLIC_APP_URL if configured.
 */
export function buildTrackingUrl(
  trackingCode: string,
  origin?: string
): string {
  const resolvedOrigin =
    origin?.trim() ||
    (typeof window !== "undefined" ? window.location.origin : "") ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "";

  const cleanOrigin = resolvedOrigin.replace(/\/+$/, "");
  const encodedCode = encodeURIComponent(trackingCode.trim());

  return cleanOrigin
    ? `${cleanOrigin}/track/${encodedCode}`
    : `/track/${encodedCode}`;
}

/**
 * Normalizes a phone number for https://wa.me/<digits>.
 * Strips formatting characters, converts 11-digit local Iraqi mobile numbers
 * starting with 07 to 9647..., and rejects numbers with fewer than 8 digits.
 */
export function normalizeWhatsAppPhone(
  phone: string | null | undefined
): string | null {
  if (!phone) {
    return null;
  }

  let digits = phone.replace(/\D/g, "");
  if (!digits) {
    return null;
  }

  // Convert local 11-digit Iraqi mobile (07XXXXXXXXX) to 9647XXXXXXXXX
  if (digits.startsWith("07") && digits.length === 11) {
    digits = `964${digits.slice(1)}`;
  }

  if (digits.length < 8) {
    return null;
  }

  return digits;
}

/**
 * Builds a pre-filled WhatsApp wa.me share URL for a shipment milestone update.
 * Returns null if the customer phone is missing or invalid.
 */
export function buildWhatsAppShareUrl(
  params: WhatsAppShareParams
): string | null {
  const normalizedPhone = normalizeWhatsAppPhone(params.customerPhone);
  if (!normalizedPhone) {
    return null;
  }

  const trimmedNote = params.publicNote?.trim();
  const statusLines = [`Status: ${params.stageLabel}`];
  if (trimmedNote) {
    statusLines.push(`Note: ${trimmedNote}`);
  }

  const message = [
    `Hello ${params.customerName},`,
    "",
    `Your shipment (${params.trackingCode}) with Mehwar Al-Imdad has been updated to:`,
    ...statusLines,
    "",
    "Track your shipment live here:",
    params.trackingUrl,
  ].join("\n");

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
