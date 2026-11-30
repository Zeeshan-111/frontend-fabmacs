import type { VercelRequest, VercelResponse } from "@vercel/node";
import pg, { type Pool as PgPool } from "pg";
import nodemailer from "nodemailer";
import { z } from "zod";

const { Pool } = pg;

export type LeadType = "contact" | "quote" | "brochure" | "callback" | "oem";

export interface LeadRecord {
  id: number;
  type: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  industry: string | null;
  product: string | null;
  message: string | null;
  preferredTime: string | null;
  createdAt: string;
}

const DEFAULT_NOTIFY_TO = "zeeshan@fabmacs.com, info@fabmacs.com";

let pool: PgPool | null = null;
let tableReady = false;

function getPool(): PgPool | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  if (!pool) {
    pool = new Pool({
      connectionString,
      ssl: connectionString.includes("localhost") || connectionString.includes("127.0.0.1")
        ? false
        : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pool;
}

async function ensureLeadsTable(db: PgPool): Promise<void> {
  if (tableReady) return;
  await db.query(`
    CREATE TABLE IF NOT EXISTS leads (
      id SERIAL PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      company TEXT,
      industry TEXT,
      product TEXT,
      message TEXT,
      preferred_time TEXT,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )
  `);
  tableReady = true;
}

export function escapeHtml(value: string | null | undefined): string {
  if (!value) return "—";
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendEmail({
  to,
  replyTo,
  subject,
  text,
  html,
}: {
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const from = process.env.RESEND_FROM || "FABMACS INNOVATION <onboarding@resend.dev>";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: replyTo || undefined,
        subject,
        text,
        html,
      }),
    });
    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Resend API error ${res.status}: ${errBody}`);
    }
    return;
  }

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return;

  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || "587");

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"FABMACS Website" <${user}>`,
    to: to.join(", "),
    replyTo: replyTo || undefined,
    subject,
    text,
    html,
  });
}

async function sendLeadNotificationEmail(
  lead: Omit<LeadRecord, "id" | "createdAt"> & { id: number },
  customEmail?: { subject: string; html: string; text: string },
): Promise<void> {
  const hasEmail = Boolean(process.env.RESEND_API_KEY || (process.env.SMTP_USER && process.env.SMTP_PASS));
  if (!hasEmail) return;

  const recipients = (process.env.LEAD_NOTIFY_TO || DEFAULT_NOTIFY_TO)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (customEmail) {
    await sendEmail({
      to: recipients,
      replyTo: lead.email || undefined,
      subject: customEmail.subject,
      text: customEmail.text,
      html: customEmail.html,
    });
    return;
  }

  const label = lead.type.toUpperCase();
  const subject = `[FABMACS ${label}] New enquiry from ${lead.name}${lead.product ? ` — ${lead.product}` : ""}`;

  const rows: Array<[string, string | null | undefined]> = [
    ["Lead ID", `#${lead.id}`],
    ["Type", label],
    ["Name", lead.name],
    ["Email", lead.email],
    ["Phone", lead.phone],
    ["Company", lead.company],
    ["Industry", lead.industry],
    ["Product", lead.product],
    ["Preferred Time", lead.preferredTime],
    ["Message / Details", lead.message],
  ];

  const text = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

  const htmlRows = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px;font-weight:600;color:#0D1B2A;border-bottom:1px solid #eee;">${escapeHtml(k)}</td><td style="padding:6px 12px;color:#333;border-bottom:1px solid #eee;">${escapeHtml(v)}</td></tr>`,
    )
    .join("");

  await sendEmail({
    to: recipients,
    replyTo: lead.email || undefined,
    subject,
    text,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
        <div style="background:#0D1B2A;color:#fff;padding:16px 20px;">
          <h2 style="margin:0;font-size:18px;">New ${escapeHtml(label)} Enquiry — FABMACS INNOVATION</h2>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">${htmlRows}</table>
      </div>
    `,
  });
}

export async function createLeadAndNotify(input: {
  type: LeadType;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  industry?: string | null;
  product?: string | null;
  message?: string | null;
  preferredTime?: string | null;
  customEmail?: { subject: string; html: string; text: string };
}): Promise<{ id: number; createdAt: string }> {
  const db = getPool();
  const hasEmail = Boolean(process.env.RESEND_API_KEY || (process.env.SMTP_USER && process.env.SMTP_PASS));

  if (!db && !hasEmail) {
    throw new Error("Server not configured: set DATABASE_URL and/or RESEND_API_KEY / SMTP_USER + SMTP_PASS");
  }

  let id = Math.floor(Date.now() / 1000);
  let createdAt = new Date().toISOString();

  if (db) {
    await ensureLeadsTable(db);
    const result = await db.query<{ id: number; created_at: Date }>(
      `INSERT INTO leads (type, name, email, phone, company, industry, product, message, preferred_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, created_at`,
      [
        input.type,
        input.name,
        input.email,
        input.phone ?? null,
        input.company ?? null,
        input.industry ?? null,
        input.product ?? null,
        input.message ?? null,
        input.preferredTime ?? null,
      ],
    );
    id = result.rows[0].id;
    createdAt = new Date(result.rows[0].created_at).toISOString();
  }

  if (hasEmail) {
    try {
      await sendLeadNotificationEmail(
        {
          id,
          type: input.type,
          name: input.name,
          email: input.email,
          phone: input.phone ?? null,
          company: input.company ?? null,
          industry: input.industry ?? null,
          product: input.product ?? null,
          message: input.message ?? null,
          preferredTime: input.preferredTime ?? null,
        },
        input.customEmail,
      );
    } catch (err) {
      console.error("Failed to send lead notification email:", err);
      if (!db) throw err;
    }
  }

  return { id, createdAt };
}

export async function checkDatabaseHealth(): Promise<"connected" | "not_configured" | "error"> {
  const db = getPool();
  if (!db) return "not_configured";
  try {
    await db.query("SELECT 1");
    await ensureLeadsTable(db);
    return "connected";
  } catch (err) {
    console.error("Database healthcheck failed:", err);
    return "error";
  }
}

export async function listLeads(options?: {
  limit?: number;
  type?: string;
  search?: string;
}): Promise<LeadRecord[]> {
  const db = getPool();
  if (!db) return [];
  await ensureLeadsTable(db);

  const limit = options?.limit ?? 200;
  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (options?.type && options.type !== "all") {
    params.push(options.type);
    conditions.push(`type = $${params.length}`);
  }

  if (options?.search && options.search.trim()) {
    params.push(`%${options.search.trim()}%`);
    const idx = params.length;
    conditions.push(`(name ILIKE $${idx} OR COALESCE(phone, '') ILIKE $${idx} OR COALESCE(company, '') ILIKE $${idx} OR email ILIKE $${idx})`);
  }

  params.push(limit);
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await db.query<{
    id: number;
    type: string;
    name: string;
    email: string;
    phone: string | null;
    company: string | null;
    industry: string | null;
    product: string | null;
    message: string | null;
    preferred_time: string | null;
    created_at: Date;
  }>(
    `SELECT id, type, name, email, phone, company, industry, product, message, preferred_time, created_at
     FROM leads
     ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${params.length}`,
    params,
  );
  return result.rows.map((r) => ({
    id: r.id,
    type: r.type,
    name: r.name,
    email: r.email,
    phone: r.phone,
    company: r.company,
    industry: r.industry,
    product: r.product,
    message: r.message,
    preferredTime: r.preferred_time,
    createdAt: new Date(r.created_at).toISOString(),
  }));
}

export async function getLeadStatsData() {
  const db = getPool();
  if (!db) {
    return { total: 0, quote: 0, contact: 0, callback: 0, brochure: 0, oem: 0 };
  }
  await ensureLeadsTable(db);
  const countsRes = await db.query<{ type: string; cnt: string }>(
    `SELECT type, COUNT(*)::text AS cnt FROM leads GROUP BY type`,
  );
  const byType: Record<string, number> = {};
  let total = 0;
  for (const row of countsRes.rows) {
    const n = Number(row.cnt);
    byType[row.type] = n;
    total += n;
  }
  return {
    total,
    quote: byType.quote ?? 0,
    contact: byType.contact ?? 0,
    callback: byType.callback ?? 0,
    brochure: byType.brochure ?? 0,
    oem: byType.oem ?? 0,
  };
}

export function requirePost(req: VercelRequest, res: VercelResponse): boolean {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return false;
  }
  return true;
}

export function checkAdminAuth(req: VercelRequest, res: VercelResponse): boolean {
  const secret = process.env.ADMIN_API_KEY || process.env.ADMIN_KEY;
  if (!secret) return true;
  const provided = req.headers["x-api-key"];
  if (!provided || provided !== secret) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

export const contactSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().nullable().optional(),
  company: z.string().nullable().optional(),
  industry: z.string().nullable().optional(),
  message: z.string().trim().min(1),
});

export const quoteSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().nullable().optional(),
  company: z.string().nullable().optional(),
  industry: z.string().nullable().optional(),
  product: z.string().trim().min(1),
  quantity: z.string().nullable().optional(),
  message: z.string().nullable().optional(),
});

export const brochureSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().nullable().optional(),
  company: z.string().nullable().optional(),
});

export const callbackSchema = z.object({
  name: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  email: z.string().nullable().optional(),
  preferredTime: z.string().nullable().optional(),
});
