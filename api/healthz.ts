import type { VercelRequest, VercelResponse } from "@vercel/node";
import { checkDatabaseHealth } from "./_lib/leads.js";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  const db = await checkDatabaseHealth();
  res.status(200).json({ status: "ok", db });
}
