import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createLeadAndNotify, quoteSchema, requirePost } from "../_lib/leads.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return;
  const parsed = quoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const { name, email, phone, company, industry, product, quantity, message } = parsed.data;
  const fullMessage = [message, quantity ? `Quantity: ${quantity}` : null].filter(Boolean).join(" | ");
  const { id } = await createLeadAndNotify({
    type: "quote",
    name,
    email,
    phone,
    company,
    industry,
    product,
    message: fullMessage || null,
  });
  res.status(201).json({
    success: true,
    message: "Your quote request has been received. Our team will contact you within 24 hours.",
    id,
  });
}
