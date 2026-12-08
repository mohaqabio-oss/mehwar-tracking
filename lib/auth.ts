export const SESSION_COOKIE_NAME = "mehwar_staff_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface StaffSession {
  name: string;
  email: string;
  iat: number;
  exp: number;
}

export interface StaffAccount {
  name: string;
  email: string;
  password: string;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(base64url: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padded = base64url
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(base64url.length + ((4 - (base64url.length % 4)) % 4), "=");
    const binary = atob(padded);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function getAuthSecret(): string | null {
  const secret = process.env.AUTH_SECRET?.trim();
  return secret && secret.length > 0 ? secret : null;
}

async function importHmacKey(
  secret: string,
  usage: KeyUsage[]
): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usage
  );
}

async function constantTimeEqual(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", textEncoder.encode(a)),
    crypto.subtle.digest("SHA-256", textEncoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);

  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

export async function createSessionToken(staff: {
  name: string;
  email: string;
}): Promise<string> {
  const secret = getAuthSecret();
  if (!secret) {
    throw new Error("AUTH_SECRET environment variable is not configured.");
  }

  const now = Math.floor(Date.now() / 1000);
  const payload: StaffSession = {
    name: staff.name,
    email: staff.email,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };

  const payloadB64 = bytesToBase64Url(
    textEncoder.encode(JSON.stringify(payload))
  );
  const key = await importHmacKey(secret, ["sign"]);
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(payloadB64)
  );
  const signatureB64 = bytesToBase64Url(new Uint8Array(signatureBuffer));

  return `${payloadB64}.${signatureB64}`;
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<StaffSession | null> {
  if (!token) {
    return null;
  }

  const secret = getAuthSecret();
  if (!secret) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [payloadB64, signatureB64] = parts;
  if (!payloadB64 || !signatureB64) {
    return null;
  }

  const signatureBytes = base64UrlToBytes(signatureB64);
  const payloadBytes = base64UrlToBytes(payloadB64);
  if (!signatureBytes || !payloadBytes) {
    return null;
  }

  try {
    const key = await importHmacKey(secret, ["verify"]);
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes,
      textEncoder.encode(payloadB64)
    );

    if (!isValid) {
      return null;
    }

    const parsed = JSON.parse(textDecoder.decode(payloadBytes)) as Partial<StaffSession>;
    if (
      typeof parsed.name !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.iat !== "number" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (parsed.exp <= now) {
      return null;
    }

    return {
      name: parsed.name,
      email: parsed.email,
      iat: parsed.iat,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function getConfiguredStaffAccounts(): StaffAccount[] {
  const accounts: StaffAccount[] = [];
  const slots = [
    {
      name: process.env.STAFF_1_NAME,
      email: process.env.STAFF_1_EMAIL,
      password: process.env.STAFF_1_PASSWORD,
      fallbackName: "Staff Member 1",
    },
    {
      name: process.env.STAFF_2_NAME,
      email: process.env.STAFF_2_EMAIL,
      password: process.env.STAFF_2_PASSWORD,
      fallbackName: "Staff Member 2",
    },
  ];

  for (const slot of slots) {
    const email = slot.email?.trim();
    const password = slot.password;
    if (email && password && password.length > 0) {
      accounts.push({
        name: slot.name?.trim() || slot.fallbackName,
        email,
        password,
      });
    }
  }

  return accounts;
}

export function isStaffAuthConfigured(): boolean {
  return getAuthSecret() !== null && getConfiguredStaffAccounts().length > 0;
}

export async function authenticateStaff(
  email: string,
  password: string
): Promise<{ name: string; email: string } | null> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    return null;
  }

  const accounts = getConfiguredStaffAccounts();
  for (const account of accounts) {
    if (account.email.toLowerCase() === normalizedEmail) {
      const passwordMatches = await constantTimeEqual(password, account.password);
      if (passwordMatches) {
        return {
          name: account.name,
          email: account.email,
        };
      }
    }
  }

  return null;
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
