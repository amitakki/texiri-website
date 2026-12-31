import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalTable, type LegalSection } from "@/components/LegalPage";
import { contact } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "The cookies texiri.com uses: spam protection and saved drafts, plus Google Analytics only if you accept. No advertising cookies.",
  alternates: { canonical: "/legal/cookies/" },
};

// Reviewed by legal counsel (content decision G4). Analytics and the consent banner were added in Dec 2026: this page needs legal review again (README step 10).
const sections: LegalSection[] = [
  {
    id: "what", title: "What cookies are",
    body: <p>Cookies are small files a website stores in your browser. Similar technologies, such as your browser&apos;s local storage, work in much the same way. Some are strictly necessary for a site to work; others, such as analytics or advertising cookies, are optional and need your consent.</p>,
  },
  {
    id: "use", title: "What we use today",
    body: (
      <>
        <p>texiri.com uses <strong>no advertising or social-media tracking cookies</strong>. Without your consent we only use what is strictly necessary:</p>
        <LegalTable
          head={["Name", "Provided by", "Purpose", "Kept for"]}
          rows={[
            ["Cloudflare Turnstile (cookies and local storage set when a form loads)", "Cloudflare", "Tells people and bots apart so our forms aren't flooded with spam. Only loaded on pages with a form.", "Session, or as set by Cloudflare"],
            ["texiri-analytics-consent (local storage)", "texiri.com", "Remembers whether you accepted or declined analytics, so we don't ask on every page.", "Until you clear it"],
            ["texiri-s108-draft (local storage)", "texiri.com", "Saves your Shambhavi 108 answers on your device so you can finish later. Never sent to us until you submit.", "Until you submit, clear it, or 30 days"],
          ]}
        />
        <p>Because these are strictly necessary, we don&apos;t ask for consent before using them.</p>
      </>
    ),
  },
  {
    id: "analytics", title: "Analytics (only with your consent)",
    body: (
      <>
        <p>We use Google Analytics 4 to understand which pages are useful. It is off until you choose <strong>Accept analytics</strong> in the banner. Until then nothing is loaded from Google and no analytics cookie is set. You can change your choice at any time with <strong>Cookie settings</strong> in the footer.</p>
        <LegalTable
          head={["Name", "Provided by", "Purpose", "Kept for"]}
          rows={[
            ["_ga, _ga_* (cookies)", "Google", "Tells visits and visitors apart, so we can count how many people use each page. IP addresses are anonymised.", "Up to 2 years"],
          ]}
        />
      </>
    ),
  },
  {
    id: "control", title: "How to control cookies",
    body: <p>You can block or delete cookies and local storage in your browser&apos;s settings. If you block Cloudflare Turnstile, our forms may not be able to verify your submission; you can always email us at <a href={`mailto:${contact.email}`}>{contact.email}</a> instead.</p>,
  },
  {
    id: "more", title: "More information",
    body: <p>For how we handle the personal data you send us, see our <Link href="/legal/privacy/">Privacy Policy</Link>. Questions about this policy: <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>,
  },
];

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      href="/legal/cookies/"
      updated="31 December 2026"
      intro={<p className="m-0">Which cookies and similar technologies texiri.com uses, and how to control them.</p>}
      sections={sections}
    />
  );
}
