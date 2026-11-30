import type { VercelRequest, VercelResponse } from "@vercel/node";
import { checkAdminAuth, listLeads } from "../_lib/leads.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  if (!checkAdminAuth(req, res)) return;
  const leads = await listLeads(100);
  res.status(200).json(leads);
}
