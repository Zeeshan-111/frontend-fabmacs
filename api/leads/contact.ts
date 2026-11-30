import type { VercelRequest, VercelResponse } from "@vercel/node";
import { contactSchema, createLeadAndNotify, requirePost } from "../_lib/leads.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return;
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const { name, email, phone, company, industry, message } = parsed.data;
  const { id } = await createLeadAndNotify({
    type: "contact",
    name,
    email,
    phone,
    company,
    industry,
    message,
  });
  res.status(201).json({
    success: true,
    message: "Thank you for contacting us. We will get back to you shortly.",
    id,
  });
}
