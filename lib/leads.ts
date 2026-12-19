import { getSettings } from "./settings/store";
import type { ResolvedSettings } from "./settings/definitions";
import { CAREERS_EMAIL } from "./company";
import { contact } from "./site";

export type LeadForm = "enquiry" | "community" | "shambhavi" | "job";
type FieldValue = string | number | boolean | null | undefined;

export type Lead = {
  form: LeadForm;
  /** Subject of the internal notification email. */
  subject: string;
  /** Human-readable labels → values. Order is kept in the email and becomes the Sheet's column order. */
  fields: Record<string, FieldValue>;
  /** The submitter's email: the notification's Reply-To and the acknowledgement's recipient. */
  replyTo: string;
  /** Acknowledgement sent to the submitter. Keep it free of user-supplied text other than a first name. */
  ack: { subject: string; text: string };
  /** Files for the internal notification only (never the acknowledgement), e.g. a CV. Content is base64. */
  attachments?: { filename: string; content: string }[];
  /**
   * The submission only counts as received if the notification email is sent (the Sheet is then a log only). For
   * forms whose attachments travel only by email.
   */
  requireEmail?: boolean;
};

export type DeliveryResult = { delivered: boolean; ackSent: boolean };

const RESEND_URL = "https://api.resend.com/emails";

// TODO(step 7): route enquiries to the CRM (HubSpot or Zoho, via the CRM_PROVIDER setting) alongside these channels.
// Every value below comes from the admin settings (/admin/?tab=settings), falling back to the Vercel variables.
const notifyTo = (s: ResolvedSettings): Record<LeadForm, string> => ({
  enquiry: s.LEAD_NOTIFY_TO ?? contact.email,
  community: s.COMMUNITY_NOTIFY_TO ?? s.LEAD_NOTIFY_TO ?? contact.email,
  shambhavi: s.CAREERS_NOTIFY_TO ?? s.LEAD_NOTIFY_TO ?? contact.email,
  job: s.JOBS_NOTIFY_TO ?? CAREERS_EMAIL,
});

const show = (v: FieldValue) => (v === true ? "Yes" : v === false ? "No" : v == null || v === "" ? "—" : String(v));

async function sendEmail(s: ResolvedSettings, body: Record<string, unknown>): Promise<boolean> {
  const key = s.RESEND_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: s.LEAD_FROM ?? `Texiri Solutions <website@texiri.com>`, ...body }),
      cache: "no-store",
    });
    if (!res.ok) console.error("[leads] resend failed", res.status);
    return res.ok;
  } catch (e) {
    console.error("[leads] resend error", (e as Error).message);
    return false;
  }
}

async function appendToSheet(s: ResolvedSettings, lead: Lead): Promise<boolean> {
  const url = s.SHEETS_WEBHOOK_URL;
  const secret = s.SHEETS_WEBHOOK_SECRET;
  if (!url || !secret) return false;
  try {
    const fields = Object.fromEntries(Object.entries(lead.fields).map(([k, v]) => [k, show(v)]));
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, form: lead.form, fields }),
      cache: "no-store",
    });
    // Apps Script answers 200 even on rejection, so the body decides.
    const ok = res.ok && ((await res.json().catch(() => ({}))) as { ok?: boolean }).ok === true;
    if (!ok) console.error("[leads] sheet append failed", res.status);
    return ok;
  } catch (e) {
    console.error("[leads] sheet error", (e as Error).message);
    return false;
  }
}

/**
 * Delivers a form submission by email (Resend) and to the Google Sheet log, in parallel.
 * It counts as delivered when at least one of the two succeeds. With neither configured, local
 * development logs the form name only (never personal data) and succeeds; any other environment fails,
 * so a misconfigured deployment can't silently drop leads.
 */
export async function deliverLead(lead: Lead): Promise<DeliveryResult> {
  const s = await getSettings();
  const to = notifyTo(s);
  const emailOn = Boolean(s.RESEND_API_KEY);
  const sheetOn = Boolean(s.SHEETS_WEBHOOK_URL && s.SHEETS_WEBHOOK_SECRET);
  if (!emailOn && (!sheetOn || lead.requireEmail)) {
    if (process.env.NODE_ENV === "development") {
      console.info(`[leads] ${lead.form} received (no delivery channel configured)`);
      return { delivered: true, ackSent: false };
    }
    console.error(`[leads] ${lead.form} NOT delivered: set the Resend API key${lead.requireEmail ? "" : " and/or the Google Sheet URL + secret"} (admin settings or Vercel variables)`);
    return { delivered: false, ackSent: false };
  }

  const text = Object.entries(lead.fields).map(([k, v]) => `${k}:\n${show(v)}`).join("\n\n");
  const [notified, logged] = await Promise.all([
    emailOn ? sendEmail(s, { to: [to[lead.form]], reply_to: lead.replyTo, subject: lead.subject.replace(/[\r\n]+/g, " ").slice(0, 200), text, ...(lead.attachments?.length ? { attachments: lead.attachments } : {}) }) : false,
    sheetOn ? appendToSheet(s, lead) : false,
  ]);
  const delivered = lead.requireEmail ? notified : notified || logged;

  // Acknowledge only what was actually received.
  const ackSent = delivered && emailOn
    ? await sendEmail(s, { to: [lead.replyTo], reply_to: to[lead.form], subject: lead.ack.subject, text: lead.ack.text })
    : false;

  return { delivered, ackSent };
}

/** Common sign-off for acknowledgement emails. */
export const signOff = `\n\nTexiri Solutions\n${contact.phoneDisplay} · ${contact.email}\nhttps://www.texiri.com\n\nYou're receiving this because this email address was entered on a form at texiri.com. If that wasn't you, please ignore this email.`;
