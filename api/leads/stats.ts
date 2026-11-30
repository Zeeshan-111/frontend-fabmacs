import type { VercelRequest, VercelResponse } from "@vercel/node";
import { checkAdminAuth, getLeadStatsData } from "../_lib/leads.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  if (!checkAdminAuth(req, res)) return;
  const stats = await getLeadStatsData();
  res.status(200).json(stats);
}
