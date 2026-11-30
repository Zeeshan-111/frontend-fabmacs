import type { VercelRequest, VercelResponse } from "@vercel/node";
import { requireAdminJwt } from "../_lib/auth.js";
import { listLeads } from "../_lib/leads.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!requireAdminJwt(req, res)) return;

  try {
    const type = typeof req.query.type === "string" ? req.query.type : undefined;
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const leads = await listLeads({ limit: 500, type, search });
    res.status(200).json(leads);
  } catch (err) {
    console.error("Failed to fetch leads:", err);
    res.status(500).json({ error: "Failed to load leads" });
  }
}
