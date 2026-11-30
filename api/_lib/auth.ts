import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const TOKEN_TTL_SECONDS = 8 * 60 * 60; // 8 hours
const MAX_FAILED_ATTEMPTS = 3;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

interface AttemptEntry {
  count: number;
  lockedUntil: number | null;
}

const failedAttempts = new Map<string, AttemptEntry>();

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET || process.env.ADMIN_KEY;
  if (!secret) {
    throw new Error("Server misconfiguration: JWT_SECRET not set");
  }
  return secret;
}

export function safeCompareText(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export function signAdminToken(username: string): string {
  const secret = getJwtSecret();
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: username,
      role: "admin",
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
    }),
  );
  const signature = base64UrlEncode(
    createHmac("sha256", secret).update(`${header}.${payload}`).digest(),
  );
  return `${header}.${payload}.${signature}`;
}

export function verifyAdminToken(token: string): { sub: string; exp: number } | null {
  try {
    const secret = getJwtSecret();
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const expectedSig = base64UrlEncode(
      createHmac("sha256", secret).update(`${header}.${payload}`).digest(),
    );
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(base64UrlDecode(payload).toString("utf8")) as {
      sub?: string;
      exp?: number;
    };
    if (!decoded.sub || typeof decoded.exp !== "number") return null;
    if (decoded.exp <= Math.floor(Date.now() / 1000)) return null;
    return { sub: decoded.sub, exp: decoded.exp };
  } catch {
    return null;
  }
}

export function requireAdminJwt(req: VercelRequest, res: VercelResponse): { sub: string } | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  const verified = verifyAdminToken(token);
  if (!verified) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }
  return { sub: verified.sub };
}

export function getClientKey(req: VercelRequest): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

export function getLockoutRemainingSeconds(clientKey: string): number {
  const entry = failedAttempts.get(clientKey);
  if (!entry || !entry.lockedUntil) return 0;
  const remaining = entry.lockedUntil - Date.now();
  if (remaining <= 0) {
    failedAttempts.delete(clientKey);
    return 0;
  }
  return Math.ceil(remaining / 1000);
}

export function recordFailedAttempt(clientKey: string): { locked: boolean; remainingSeconds: number } {
  const current = failedAttempts.get(clientKey) ?? { count: 0, lockedUntil: null };
  const nextCount = current.count + 1;
  if (nextCount >= MAX_FAILED_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCKOUT_MS;
    failedAttempts.set(clientKey, { count: nextCount, lockedUntil });
    return { locked: true, remainingSeconds: Math.ceil(LOCKOUT_MS / 1000) };
  }
  failedAttempts.set(clientKey, { count: nextCount, lockedUntil: null });
  return { locked: false, remainingSeconds: 0 };
}

export function clearFailedAttempts(clientKey: string): void {
  failedAttempts.delete(clientKey);
}
