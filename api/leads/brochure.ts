import type { VercelRequest, VercelResponse } from "@vercel/node";
import { brochureSchema, createLeadAndNotify, requirePost } from "../_lib/leads.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return;
  const parsed = brochureSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const { name, email, phone, company } = parsed.data;
  const { id } = await createLeadAndNotify({
    type: "brochure",
    name,
    email,
    phone,
    company,
  });
  res.status(201).json({
    success: true,
    message: "Your brochure is ready. Check your email for the download link.",
    id,
  });
}
