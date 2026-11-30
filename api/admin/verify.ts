import type { VercelRequest, VercelResponse } from "@vercel/node";
import { requireAdminJwt } from "../_lib/auth.js";

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const admin = requireAdminJwt(req, res);
  if (!admin) return;

  res.status(200).json({ valid: true, username: admin.sub });
}
