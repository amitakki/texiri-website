"use server";

import { headers } from "next/headers";
import { clientIp, collectErrors, firstName, isBot } from "@/lib/forms";
import { applicationInput, cvAttachmentName, cvContentMatches, cvExtension, cvFileProblem, jobApplicationSchema } from "@/lib/jobs";
import { deliverLead, signOff } from "@/lib/leads";
import { isRateLimited } from "@/lib/rate-limit";
import { publishedRoles, teamName } from "@/lib/roles/ops";
import { employmentLabel, formatLocations, LOCATIONS, roleHref } from "@/lib/roles/schema";
import { getRoles } from "@/lib/roles/store";
import { CAREERS_EMAIL } from "@/lib/company";
import { SITE_URL } from "@/lib/site";
import { verifyTurnstile } from "@/lib/turnstile";

export type JobState = { ok: true; firstName: string; email: string; role: string | null; ackSent: boolean } | { ok: false; errors: Record<string, string>; message?: string } | null;

/** Applications for a role (`roleId`) or general ones. Emailed to the jobs inbox with the CV attached. */
export async function submitJobApplication(_: JobState, form: FormData): Promise<JobState> {
  if (isBot(form)) return { ok: true, firstName: "there", email: "", role: null, ackSent: false };

  const parsed = jobApplicationSchema.safeParse(applicationInput(form));
  const errors = parsed.success ? {} : collectErrors(parsed.error.issues);
  const file = form.get("cv");
  const cv = file instanceof File ? file : null;
  const cvProblem = cvFileProblem(cv);
  if (cvProblem) errors.cv = cvProblem;
  if (!parsed.success || cvProblem) return { ok: false, errors };

  // A role that was hidden or deleted after the page was opened no longer takes applications.
  const roleId = String(form.get("roleId") ?? "");
  const doc = await getRoles();
  const role = roleId ? publishedRoles(doc).find((r) => r.id === roleId) : undefined;
  if (roleId && !role) {
    return { ok: false, errors: {}, message: `Sorry, this role is no longer open. You can still send a general application from the Careers page, or email ${CAREERS_EMAIL}.` };
  }
  const allowed = role ? role.locations : LOCATIONS.map((l) => l.id);
  const a = parsed.data;
  if (a.workLocations.some((l) => !allowed.includes(l))) return { ok: false, errors: { workLocations: "Tick where you can work from." } };

  const ext = cvExtension(cv!.name)!;
  const bytes = new Uint8Array(await cv!.arrayBuffer());
  if (!cvContentMatches(ext, bytes)) {
    return { ok: false, errors: { cv: "This file doesn't look like a real PDF or Word document. Please export your CV again and attach it." } };
  }

  const ip = clientIp(await headers());
  if (await isRateLimited("job-application", ip)) {
    return { ok: false, errors: {}, message: `You've applied several times in a short time. Please wait a few minutes, or email your CV to ${CAREERS_EMAIL}.` };
  }
  if (!(await verifyTurnstile(String(form.get("cf-turnstile-response") ?? ""), ip))) {
    return { ok: false, errors: {}, message: "We couldn't verify the submission. Please try again." };
  }

  const name = firstName(a.name);
  const attachment = cvAttachmentName(a.name, ext);
  const roleLabel = role ? role.title : "General application";
  const result = await deliverLead({
    form: "job",
    subject: role ? `Job application: ${role.title} — ${a.name}` : `General application — ${a.name}`,
    replyTo: a.email,
    requireEmail: true,
    attachments: [{ filename: attachment, content: Buffer.from(bytes).toString("base64") }],
    fields: {
      Role: roleLabel,
      ...(role ? { "Role details": `${teamName(doc, role.teamId)} · ${employmentLabel(role.employmentType)} · ${formatLocations(role.locations)}`, "Role page": `${SITE_URL}${roleHref(role)}` } : {}),
      Name: a.name,
      Email: a.email,
      Phone: a.phone,
      "Current city": a.city,
      "Can work from": formatLocations(a.workLocations),
      "Total experience (years)": a.experience,
      "Current employer": a.employer,
      "Current job title": a.jobTitle,
      "Notice period": a.noticePeriod,
      "Current CTC": a.currentCtc,
      "Expected CTC": a.expectedCtc,
      LinkedIn: a.linkedin,
      "Why this role": a.coverNote,
      CV: `Attached to the email: ${attachment}`,
      "Consent given at": new Date().toISOString(),
    },
    ack: {
      subject: role ? `Your application for ${role.title} — Texiri Solutions` : "Your application — Texiri Solutions",
      // The role title comes from the admin, not the applicant; only the applicant's first name is used.
      text: `Hi ${name},\n\nThank you for applying${role ? ` for the ${role.title} role` : ""} at Texiri Solutions. We have your application and CV, and our team will review them and get back to you if your profile matches what we're looking for.\n\nIf you have questions in the meantime, reply to this email.${signOff}`,
    },
  });

  if (!result.delivered) {
    return { ok: false, errors: {}, message: `Sorry, we couldn't send your application just now. Please try again in a few minutes, or email your CV to ${CAREERS_EMAIL}.` };
  }
  return { ok: true, firstName: name, email: a.email, role: role?.title ?? null, ackSent: result.ackSent };
}
