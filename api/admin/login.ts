import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  clearFailedAttempts,
  getClientKey,
  getLockoutRemainingSeconds,
  recordFailedAttempt,
  safeCompareText,
  signAdminToken,
} from "../_lib/auth.js";

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass) {
    res.status(500).json({ error: "Server misconfiguration: admin credentials not set" });
    return;
  }

  const clientKey = getClientKey(req);
  const lockoutRemaining = getLockoutRemainingSeconds(clientKey);
  if (lockoutRemaining > 0) {
    res.status(429).json({
      error: "Too many attempts. Try again in 15 minutes.",
      retryAfterSeconds: lockoutRemaining,
    });
    return;
  }

  const body = (req.body ?? {}) as { username?: unknown; password?: unknown };
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  const validUser = safeCompareText(username, expectedUser);
  const validPass = safeCompareText(password, expectedPass);

  if (!validUser || !validPass) {
    const attempt = recordFailedAttempt(clientKey);
    if (attempt.locked) {
      res.status(429).json({
        error: "Too many attempts. Try again in 15 minutes.",
        retryAfterSeconds: attempt.remainingSeconds,
      });
      return;
    }
    res.status(401).json({ error: "Invalid credentials. Please try again." });
    return;
  }

  clearFailedAttempts(clientKey);
  try {
    const token = signAdminToken(username);
    res.status(200).json({ token });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Failed to generate token",
    });
  }
}
