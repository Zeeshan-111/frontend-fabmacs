import type { VercelRequest, VercelResponse } from "@vercel/node";
import { callbackSchema, createLeadAndNotify, requirePost } from "../_lib/leads.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return;
  const parsed = callbackSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const { name, phone, email, preferredTime } = parsed.data;
  const { id } = await createLeadAndNotify({
    type: "callback",
    name,
    email: email ?? "",
    phone,
    preferredTime,
  });
  res.status(201).json({
    success: true,
    message: "Callback request received. We will call you at your preferred time.",
    id,
  });
}
