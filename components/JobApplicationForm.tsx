"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { submitJobApplication, type JobState } from "@/app/actions/jobs";
import { collectErrors } from "@/lib/forms";
import { applicationInput, CV_ACCEPT, cvFileProblem, jobApplicationSchema } from "@/lib/jobs";
import { LOCATIONS, type LocationId } from "@/lib/roles/schema";
import { Honeypot } from "./Honeypot";
import { Turnstile } from "./Turnstile";

const input = "min-h-12 w-full rounded-control border border-ink/50 bg-field px-3 text-base text-ink hover:border-ink focus-visible:border-accent-700 aria-[invalid=true]:border-accent-700";
const err = "mt-1 block min-h-[18px] text-[13px] font-semibold text-accent-800";
const label = "mb-1.5 block text-sm font-semibold";
const hint = "mt-1 block text-[13px] text-muted";

/** Field order, for moving focus to the first error. */
const ORDER = ["name", "email", "phone", "city", "workLocations", "experience", "employer", "jobTitle", "noticePeriod", "currentCtc", "expectedCtc", "linkedin", "coverNote", "cv", "consent"];

/** Applies for one role, or (role null) sends a general application. The CV is emailed, never stored. */
export function JobApplicationForm({ role }: { role: { id: string; title: string; locations: LocationId[] } | null }) {
  const [state, action, pending] = useActionState<JobState, FormData>(submitJobApplication, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...(state && !state.ok ? state.errors : {}), ...clientErrors };
  const places = role ? LOCATIONS.filter((l) => role.locations.includes(l.id)) : LOCATIONS;
  const a = (k: string, help?: boolean) => ({ id: `job-${k}`, name: k, "aria-invalid": errors[k] ? true : undefined, "aria-describedby": `${help ? `job-${k}-hint ` : ""}job-${k}-error` });

  if (state?.ok) {
    return (
      <div role="status" className="mt-8 flex flex-col gap-4 card-white p-8">
        <span className="grid size-14 place-items-center rounded-full bg-accent"><Check aria-hidden className="size-7" /></span>
        <h3 className="m-0 text-3xl">Thank you, {state.firstName}.</h3>
        <p className="m-0 max-w-[56ch] text-muted">
          Your application{state.role ? <> for <strong className="text-ink">{state.role}</strong></> : null} and CV are with our team. {state.ackSent ? <>We&apos;ve sent a confirmation to {state.email}. </> : null}We&apos;ll get back to you if your profile matches what we&apos;re looking for.
        </p>
        <Link href="/careers/#roles" className="inline-flex min-h-12 items-center rounded-control self-start bg-accent px-5 font-extrabold text-ink no-underline hover:bg-accent-600">See all open roles</Link>
      </div>
    );
  }

  // Submitting through onSubmit (not <form action>) stops React 19 resetting the fields when the server returns errors.
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const r = jobApplicationSchema.safeParse(applicationInput(fd));
    const next = r.success ? {} : collectErrors(r.error.issues);
    const file = fd.get("cv");
    const cvProblem = cvFileProblem(file instanceof File ? file : null);
    if (cvProblem) next.cv = cvProblem;
    if (Object.keys(next).length) {
      setClientErrors(next);
      const first = ORDER.find((k) => next[k]);
      (document.getElementById(`job-${first}`) ?? document.querySelector<HTMLInputElement>(`input[name="${first}"]`))?.focus();
      return;
    }
    setClientErrors({});
    window.dataLayer?.push({ event: "job_apply_submit", role: role?.title ?? "General application" });
    startTransition(() => action(fd));
  }

  return (
    <form onSubmit={onSubmit} noValidate encType="multipart/form-data" aria-label={role ? `Apply for ${role.title}` : "General application"} className="card-white mt-8 grid gap-x-5 gap-y-3 p-[clamp(1.25rem,3vw,2.5rem)] sm:grid-cols-2">
      <Honeypot />
      {role && <input type="hidden" name="roleId" value={role.id} />}
      <div><label htmlFor="job-name" className={label}>Full name *</label><input {...a("name")} autoComplete="name" className={input} /><span id="job-name-error" className={err}>{errors.name}</span></div>
      <div><label htmlFor="job-email" className={label}>Email *</label><input {...a("email")} type="email" autoComplete="email" className={input} /><span id="job-email-error" className={err}>{errors.email}</span></div>
      <div><label htmlFor="job-phone" className={label}>Phone *</label><input {...a("phone")} type="tel" autoComplete="tel" className={input} /><span id="job-phone-error" className={err}>{errors.phone}</span></div>
      <div><label htmlFor="job-city" className={label}>Current city *</label><input {...a("city")} autoComplete="address-level2" className={input} /><span id="job-city-error" className={err}>{errors.city}</span></div>

      <fieldset className="m-0 border-0 p-0 sm:col-span-2" aria-invalid={errors.workLocations ? true : undefined} aria-describedby="job-workLocations-error">
        <legend className="mb-2 p-0 text-sm font-semibold">Where can you work from? *</legend>
        <div className="flex flex-wrap gap-2">
          {places.map((l, i) => (
            <label key={l.id} className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-control border border-ink/50 bg-field px-4 text-[15px] font-semibold has-[:checked]:border-ink">
              <input id={i === 0 ? "job-workLocations" : undefined} type="checkbox" name="workLocations" value={l.id} defaultChecked={places.length === 1} className="m-0 size-4.5 accent-accent-700" />{l.label}
            </label>
          ))}
        </div>
        <span id="job-workLocations-error" className={err}>{errors.workLocations}</span>
      </fieldset>

      <div><label htmlFor="job-experience" className={label}>Total experience, in years *</label><input {...a("experience", true)} type="number" inputMode="decimal" min={0} max={60} step={0.5} className={input} /><span id="job-experience-hint" className={hint}>Enter 0 if this is your first job.</span><span id="job-experience-error" className={err}>{errors.experience}</span></div>
      <div><label htmlFor="job-noticePeriod" className={label}>Notice period *</label><input {...a("noticePeriod", true)} className={input} /><span id="job-noticePeriod-hint" className={hint}>For example: 30 days, or Immediate.</span><span id="job-noticePeriod-error" className={err}>{errors.noticePeriod}</span></div>
      <div><label htmlFor="job-employer" className={label}>Current employer *</label><input {...a("employer", true)} autoComplete="organization" className={input} /><span id="job-employer-hint" className={hint}>Write &quot;Fresher&quot; if this is your first job.</span><span id="job-employer-error" className={err}>{errors.employer}</span></div>
      <div><label htmlFor="job-jobTitle" className={label}>Current job title *</label><input {...a("jobTitle", true)} autoComplete="organization-title" className={input} /><span id="job-jobTitle-hint" className={hint}>Write &quot;Fresher&quot; if this is your first job.</span><span id="job-jobTitle-error" className={err}>{errors.jobTitle}</span></div>
      <div><label htmlFor="job-currentCtc" className={label}>Current CTC *</label><input {...a("currentCtc", true)} className={input} /><span id="job-currentCtc-hint" className={hint}>For example: ₹6 LPA. Enter 0 if this is your first job.</span><span id="job-currentCtc-error" className={err}>{errors.currentCtc}</span></div>
      <div><label htmlFor="job-expectedCtc" className={label}>Expected CTC *</label><input {...a("expectedCtc", true)} className={input} /><span id="job-expectedCtc-hint" className={hint}>For example: ₹8 LPA.</span><span id="job-expectedCtc-error" className={err}>{errors.expectedCtc}</span></div>
      <div className="sm:col-span-2"><label htmlFor="job-linkedin" className={label}>LinkedIn profile <span className="font-normal text-muted">(optional)</span></label><input {...a("linkedin")} type="url" inputMode="url" placeholder="https://www.linkedin.com/in/…" className={input} /><span id="job-linkedin-error" className={err}>{errors.linkedin}</span></div>
      <div className="sm:col-span-2"><label htmlFor="job-coverNote" className={label}>{role ? "Why this role?" : "What kind of role are you looking for?"} <span className="font-normal text-muted">(optional)</span></label><textarea {...a("coverNote")} rows={4} maxLength={2000} className={`${input} py-2`} /><span id="job-coverNote-error" className={err}>{errors.coverNote}</span></div>

      <div className="sm:col-span-2">
        <label htmlFor="job-cv" className={label}>Your CV *</label>
        <input {...a("cv", true)} type="file" accept={CV_ACCEPT} className="block w-full rounded-control border border-dashed border-ink/50 bg-field p-3 text-[15px] file:mr-4 file:min-h-11 file:cursor-pointer file:rounded-control file:border file:border-ink file:bg-ground file:px-4 file:font-bold" />
        <span id="job-cv-hint" className={hint}>PDF or Word (.pdf, .doc, .docx), up to 4 MB.</span>
        <span id="job-cv-error" className={err}>{errors.cv}</span>
      </div>

      <div className="sm:col-span-2">
        <label className="grid cursor-pointer grid-cols-[24px_1fr] items-start gap-2.5 text-sm">
          <input {...a("consent")} type="checkbox" className="m-0 size-5.5 accent-accent-700" />
          <span>I agree that Texiri Solutions may use these details and my CV to assess my application and contact me about it, as described in the <Link href="/legal/privacy/" className="font-bold underline">Privacy Policy</Link>. *</span>
        </label>
        <span id="job-consent-error" className={err}>{errors.consent}</span>
      </div>

      <Turnstile resetKey={state} className="sm:col-span-2" />
      {state && !state.ok && state.message && <p role="alert" className="m-0 font-semibold text-accent-800 sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="inline-flex min-h-13 items-center rounded-control gap-2.5 bg-accent px-5 font-extrabold text-ink hover:bg-accent-600 disabled:opacity-45">
          {pending ? "Sending…" : "Send application"}<ArrowRight aria-hidden className="size-4.5" />
        </button>
      </div>
    </form>
  );
}
