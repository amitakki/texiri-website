import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Hero } from "@/components/sections";
import { Button, H2, Kicker } from "@/components/ui";
import { JobApplicationForm } from "@/components/JobApplicationForm";
import { CAREERS_EMAIL } from "@/lib/company";
import { jsonLd } from "@/lib/json-ld";
import { descriptionText, parseDescription } from "@/lib/roles/description";
import { publishedRoles, teamName } from "@/lib/roles/ops";
import { EMPLOYMENT_TYPES, employmentLabel, formatDate, formatLocations, roleHref, type LocationId, type Role } from "@/lib/roles/schema";
import { getRoles } from "@/lib/roles/store";
import { roleMetadata } from "@/lib/seo";
import { contact, offices, SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

async function findRole(slug: string) {
  const doc = await getRoles();
  return { doc, role: publishedRoles(doc).find((r) => r.slug === slug) };
}

/** Roles added later are built on their first visit, then cached until the next save on /admin/?tab=jobs. */
export async function generateStaticParams() {
  return publishedRoles(await getRoles()).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { doc, role } = await findRole((await params).slug);
  if (!role) return {};
  return { ...roleMetadata(publishedRoles(doc)).get(role.slug), alternates: { canonical: roleHref(role) } };
}

const officeFor: Partial<Record<LocationId, (typeof offices)[number] | undefined>> = {
  vijayapura: offices.find((o) => o.locality === "Vijayapura"),
  "navi-mumbai": offices.find((o) => o.locality === "Navi Mumbai"),
};

/** Google Jobs structured data (schema.org JobPosting). */
function jobPosting(role: Role, description: string) {
  const places = role.locations.map((l) => officeFor[l]).filter((o) => o !== undefined);
  const remote = role.locations.includes("remote");
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: role.title,
    description,
    datePosted: role.postedAt,
    ...(role.closingDate ? { validThrough: `${role.closingDate}T23:59:59+05:30` } : {}),
    employmentType: EMPLOYMENT_TYPES.find((t) => t.id === role.employmentType)?.schema,
    ...(role.openings ? { totalJobOpenings: role.openings } : {}),
    experienceRequirements: role.exp,
    skills: role.skills,
    directApply: true,
    url: `${SITE_URL}${roleHref(role)}`,
    identifier: { "@type": "PropertyValue", name: "Texiri Solutions", value: role.id },
    hiringOrganization: { "@type": "Organization", name: "Texiri Solutions", sameAs: SITE_URL, logo: `${SITE_URL}/texiri-logo.png` },
    ...(places.length ? {
      jobLocation: places.map((o) => ({
        "@type": "Place",
        address: { "@type": "PostalAddress", streetAddress: o.street.join(", "), addressLocality: o.locality, addressRegion: o.region, postalCode: o.postalCode, addressCountry: "IN" },
      })),
    } : {}),
    ...(remote ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "India" } } : {}),
  };
}

export default async function RolePage({ params }: Props) {
  const { doc, role } = await findRole((await params).slug);
  // Hidden, deleted and renamed roles (the slug follows the title) send old links to the list of open roles.
  if (!role) redirect("/careers/");
  const blocks = parseDescription(role.description.trim() || role.summary);
  const facts: [string, string][] = [
    ["Team", teamName(doc, role.teamId)],
    ["Location", formatLocations(role.locations)],
    ["Employment type", employmentLabel(role.employmentType)],
    ["Experience", role.exp],
    ...(role.openings ? [["Openings", String(role.openings)] as [string, string]] : []),
    ["Posted", formatDate(role.postedAt)],
    ...(role.closingDate ? [["Apply by", formatDate(role.closingDate)] as [string, string]] : []),
  ];

  return (
    <>
      <Hero
        tone="navy"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Careers", href: "/careers/" }, { label: role.title, href: roleHref(role) }]}
        kicker="Open role"
        title={role.title}
        lead={role.summary}
        actions={<Button href="#apply">Apply for this role</Button>}
        aside={
          <dl className="card-navy m-0 grid gap-x-8 px-6 py-3 sm:grid-cols-2">
            {facts.map(([k, v]) => (
              <div key={k} className="border-b border-on-navy/15 py-4 last:border-b-0">
                <dt className="text-sm text-on-navy-muted">{k}</dt>
                <dd className="m-0 mt-1 font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <section aria-labelledby="about-role-h" className="py-[clamp(3rem,6vw,5rem)]">
        <div className="container-content grid gap-[clamp(2rem,4vw,4rem)] lg:grid-cols-[2fr_1fr]">
          <div className="max-w-[68ch]">
            <H2 id="about-role-h">About the role</H2>
            <div className="mt-6 flex flex-col gap-4 text-lg text-muted">
              {blocks.map((b, i) => b.kind === "p"
                ? <p key={i} className="m-0">{b.text}</p>
                : <ul key={i} className="m-0 flex flex-col gap-2 pl-6">{b.items.map((item, j) => <li key={j}>{item}</li>)}</ul>)}
            </div>
          </div>
          <aside aria-labelledby="skills-h" className="self-start card p-6">
            <h3 id="skills-h" className="m-0 text-xl">Skills</h3>
            <p className="mb-0 mt-3 text-muted">{role.skills}</p>
          </aside>
        </div>
      </section>

      <section id="apply" aria-labelledby="apply-h" className="scroll-mt-20 border-t border-hairline bg-surface py-section">
        <div className="mx-auto max-w-[880px] px-[clamp(1.25rem,4vw,3rem)]">
          <Kicker>Apply</Kicker>
          <H2 id="apply-h">Apply for {role.title}</H2>
          <p className="mb-0 mt-4 max-w-[56ch] text-muted">About five minutes. Have your CV ready as a PDF or Word file (up to 4 MB).</p>
          <JobApplicationForm role={{ id: role.id, title: role.title, locations: role.locations }} />
          <p className="mb-0 mt-8 text-[15px] text-muted">Trouble with the form? Email your CV to <a href={`mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent(`Application: ${role.title}`)}`} className="font-bold text-ink">{CAREERS_EMAIL}</a> or call <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="font-bold text-ink">{contact.phoneDisplay}</a>.</p>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(jobPosting(role, descriptionText(blocks))) }} />
    </>
  );
}
