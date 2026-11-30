import type { VercelRequest, VercelResponse } from "@vercel/node";
import { requireAdminJwt } from "../_lib/auth.js";
import { getLeadStatsData } from "../_lib/leads.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!requireAdminJwt(req, res)) return;

  try {
    const stats = await getLeadStatsData();
    res.status(200).json(stats);
  } catch (err) {
    console.error("Failed to fetch lead stats:", err);
    res.status(500).json({ error: "Failed to load lead stats" });
  }
}
