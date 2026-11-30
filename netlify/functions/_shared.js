import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

// CORS origins must be scheme + host only, so strip any path (e.g. "/checkout") from SITE_URL.
const allowedOrigin = (() => {
  try { return process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : "*"; }
  catch { return "*"; }
})();

export const headers = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};
export const json = (statusCode, body) => ({ statusCode, headers, body: JSON.stringify(body) });
export const db = () => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Server database configuration is missing.");
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
};
export async function adminFromEvent(event) {
  const auth = event.headers.authorization || event.headers.Authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) throw new Error("Authentication required.");
  const client = db();
  const { data: { user }, error } = await client.auth.getUser(token);
  if (error || !user) throw new Error("Invalid or expired session.");
  const { data: admin, error: adminError } = await client.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (adminError || !admin) throw new Error("Administrator access required.");
  return { client, user };
}
export function mailer() {
  const required = ["SMTP_HOST","SMTP_PORT","SMTP_USER","SMTP_PASS","EMAIL_FROM"];
  const missing = required.filter(k => !process.env[k]);
  if (missing.length) throw new Error(`Missing email configuration: ${missing.join(", ")}`);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE ?? "true") === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}
export const naira = value => new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(Number(value||0));
export function emailHtml({title, intro, order, items}) {
  const rows = (items||[]).map(i => `<tr><td style="padding:10px;border-bottom:1px solid #eee">${escapeHtml(i.product_name)} × ${i.quantity}</td><td style="padding:10px;border-bottom:1px solid #eee;text-align:right">${naira(i.line_total)}</td></tr>`).join("");
  return `<div style="background:#fff8f8;padding:32px;font-family:Arial,sans-serif;color:#211a1c"><div style="max-width:620px;margin:auto;background:white;padding:34px;border:1px solid #eadde0"><div style="color:#51112c;font-family:Georgia,serif;font-size:25px;font-weight:bold">sweetbites <span style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:3px">PATISSERIE</span></div><p style="color:#8c4f10;letter-spacing:2px;font-size:11px;margin-top:30px">A NOTE FROM OUR STUDIO</p><h1 style="color:#51112c;font-family:Georgia,serif;font-weight:normal">${title}</h1><p>${intro}</p><p>Hello ${escapeHtml(order.customer_name)},</p><p>Your order reference is <strong>${escapeHtml(order.order_reference)}</strong>.</p><table style="width:100%;border-collapse:collapse;margin:22px 0">${rows}<tr><td style="padding:12px 10px;font-weight:bold">Total</td><td style="padding:12px 10px;text-align:right;font-weight:bold">${naira(order.total)}</td></tr></table><p><strong>Delivery date:</strong> ${escapeHtml(order.delivery_date||"—")}<br><strong>Preferred time:</strong> ${escapeHtml(order.delivery_time||"—")}<br><strong>Method:</strong> ${escapeHtml(order.delivery_method||"—")}<br><strong>Address:</strong> ${escapeHtml(order.delivery_address||"Store pickup")}</p><p style="margin-top:28px">With sweetness,<br><strong>Sweetbites Patisserie</strong></p></div></div>`;
}
function escapeHtml(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
export async function logEmail(client, values) {
  const { error } = await client.from("email_logs").insert(values);
  if(error) console.error("Email log failed:",error.message);
}
