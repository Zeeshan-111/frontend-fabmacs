import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { createLeadAndNotify, escapeHtml, requirePost } from "../_lib/leads.js";

const oemSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().min(1),
  company: z.string().trim().min(1),
  product: z.string().trim().min(1),
  material: z.string().nullable().optional(),
  quantity: z.string().nullable().optional(),
  industry: z.string().nullable().optional(),
  nda_required: z.string().nullable().optional(),
  requirements: z.string().nullable().optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return;

  const parsed = oemSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const {
    name,
    email,
    phone,
    company,
    product,
    material,
    quantity,
    industry,
    nda_required,
    requirements,
  } = parsed.data;

  const formattedMessage = [
    material ? `Material: ${material}` : null,
    quantity ? `Quantity: ${quantity}` : null,
    nda_required ? `NDA: ${nda_required}` : null,
    requirements ? `Requirements: ${requirements}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  const createdAtDisplay = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const rows: Array<[string, string]> = [
    ["Name", name],
    ["Company", company],
    ["Phone", phone],
    ["Email", email],
    ["Product", product],
    ["Material", material || "—"],
    ["Quantity", quantity || "—"],
    ["Industry", industry || "—"],
    ["NDA", nda_required || "—"],
    ["Message", requirements || "—"],
    ["Time", createdAtDisplay],
  ];

  const htmlRows = rows
    .map(
      ([label, val]) =>
        `<tr>
          <td style="padding:8px 14px;font-weight:600;color:#0D1B2A;border-bottom:1px solid #e5e7eb;width:120px;">${escapeHtml(label)}</td>
          <td style="padding:8px 14px;color:#334155;border-bottom:1px solid #e5e7eb;">${escapeHtml(val)}</td>
        </tr>`,
    )
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;">
      <div style="background:#0F3D8F;color:#ffffff;padding:16px 20px;">
        <h2 style="margin:0;font-size:17px;letter-spacing:0.3px;">OEM ENQUIRY — FABMACS INNOVATION</h2>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;background:#ffffff;">
        ${htmlRows}
      </table>
      <div style="background:#f8fafc;padding:12px 20px;font-size:13px;color:#475569;border-top:1px solid #e5e7eb;">
        View all leads: <a href="https://www.fabmacs.com/admin" style="color:#0F3D8F;font-weight:600;">fabmacs.com/admin</a>
      </div>
    </div>
  `;

  const text = [
    "OEM ENQUIRY — FABMACS INNOVATION",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "View: https://www.fabmacs.com/admin",
  ].join("\n");

  try {
    const { id } = await createLeadAndNotify({
      type: "oem",
      name,
      email,
      phone,
      company,
      industry: industry ?? null,
      product,
      message: formattedMessage || null,
      customEmail: {
        subject: `🏭 New OEM Enquiry — ${name} | ${company}`,
        html,
        text,
      },
    });

    res.status(201).json({
      success: true,
      message: "OEM enquiry received",
      id,
    });
  } catch (err) {
    console.error("OEM lead error:", err);
    res.status(500).json({
      error: err instanceof Error ? err.message : "Internal server error",
    });
  }
}
