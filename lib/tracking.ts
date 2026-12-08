export const TRACKING_CODE_PREFIX = "SHP";
export const TRACKING_CODE_LENGTH = 6;

// 32-character unambiguous uppercase alphanumeric alphabet (excludes 0, O, 1, I)
const TRACKING_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const TRACKING_CODE_REGEX = /^SHP-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/;

/**
 * Generates an uppercase tracking code in the format SHP-XXXXXX,
 * avoiding ambiguous characters (0, O, 1, I).
 */
export function generateTrackingCode(): string {
  const bytes = new Uint8Array(TRACKING_CODE_LENGTH);
  crypto.getRandomValues(bytes);

  let suffix = "";
  for (let i = 0; i < TRACKING_CODE_LENGTH; i++) {
    suffix += TRACKING_ALPHABET[bytes[i] & 31];
  }

  return `${TRACKING_CODE_PREFIX}-${suffix}`;
}

export function normalizeTrackingCode(value: string): string {
  return value.trim().toUpperCase();
}

export function isValidTrackingCodeFormat(code: string): boolean {
  return TRACKING_CODE_REGEX.test(normalizeTrackingCode(code));
}
