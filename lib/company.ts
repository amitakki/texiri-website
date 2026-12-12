// Company, leadership and careers content. Move to the CMS once Sanity/Payload is chosen.

/** `verify` marks a claim still awaiting confirmation (rendered with a placeholder badge). */
/** `icon` is a key into the icon map in components/sections.tsx. The home proof bar (founder brief, Dec 2026). */
export const credentials: { t: string; d?: string; icon: "experience" | "countries" | "clients" | "tools"; verify?: string }[] = [
  { t: "17,000+ lease contracts", d: "In RE-FX solutions architected by our founder.", icon: "clients" },
  { t: "Ex-SAP Labs founder", d: "22+ years in SAP.", icon: "experience" },
  // Content decision X10: speed is an "up to" figure.
  { t: "Up to 10× faster", d: "RE-FX, PS and FI/CO data loads with 2Klicks.", icon: "tools" },
  { t: "Clients in the USA, Europe, Australia, the Middle East and Singapore", icon: "countries" },
];

/** Where clients are (content decision D5). Used by the proof bar, About and the delivery map. */
export const clientRegions = ["USA", "Europe", "Australia", "Middle East", "Singapore"];

/** Verbatim from the old site's homepage (content decision P7: approved for publishing, Nov 2026). */
export const testimonials = {
  utility: { quote: "Texiri has been an invaluable partner, demonstrating exceptional commitment and relentless hard work. Consistently exceeding our expectations, their dedication is evident in every aspect of their work. Texiri is a trusted and indispensable asset to our team, and we're grateful for the positive impact they've had on our success.", who: "Utility client, Australia" },
  retail: { quote: "We engaged Texiri for their technical expertise, and the results surpassed our expectations. Their remarkable understanding of our industry's challenges translates into tailored, efficient, and forward-thinking solutions – a testament to their profound technical acumen.", who: "Director, Real Estate Systems, leading US retailer" },
};

/** `icon` is a key into the icon map in app/about/page.tsx. */
export const principles: { title: string; body: string; icon: "people" | "tools" | "verify" | "support" }[] = [
  { title: "Specialists on the work", body: "The consultants who scope your RE-FX, PS or FICO project are the ones who deliver it.", icon: "people" },
  { title: "Tools over manual effort", body: "Where a task repeats, we automate it, which is how 2Klicks began.", icon: "tools" },
  { title: "Data you can verify", body: "Every load and change is recorded in SAP change documents your auditors can read.", icon: "verify" },
  { title: "We stay after go-live", body: "Support from the team that knows how your system was built.", icon: "support" },
];

export type Leader = {
  name: string;
  role: string;
  /** Key into `images` in lib/images.ts. */
  image: "founder" | "santosh";
  bio: string[];
  facts: [string, string][];
  linkedin?: string;
};

// Muttu's title is "Founder & CEO" (content decision L4), with "RE-FX Practice Lead" added by the founder brief (Dec 2026). Patents are not mentioned in his bio (L6).
export const leaders: Leader[] = [
  {
    name: "Muttu Sarashetti",
    role: "Founder & CEO, RE-FX Practice Lead",
    image: "founder",
    bio: [
      "Muttu has architected enterprise-scale SAP RE-FX solutions managing more than 17,000 lease contracts. He began his career at SAP Labs India and has more than 22 years of global SAP consulting and digital transformation experience across India, the USA, Europe, Australia and Singapore.",
      "He has led global SAP transformation programmes. His expertise spans SAP RE-FX, IFRS 16, S/4HANA, lease accounting, ERP integration, custom SAP development, data migration and enterprise solution architecture.",
      "He founded Texiri in 2021 and leads the design of the 2Klicks tools. He is also a co-founder of 10 Gravity Partners and an advocate for sustainable development.",
    ],
    facts: [["Started at", "SAP Labs India"], ["Experience", "22+ years in SAP"], ["Focus", "RE-FX, IFRS 16, S/4HANA migration, 2Klicks"], ["Also", "Co-founder, 10 Gravity Partners"]],
    linkedin: "https://www.linkedin.com/in/muttannasarashetti/",
  },
  {
    name: "Santosh S Angadi",
    role: "Chief Revenue Officer",
    image: "santosh",
    bio: [
      "Santosh has more than 20 years in programme and project management across ERP, CRM, digital transformation and enterprise automation, with expertise in SAP/ERP functional analysis, CRM implementations, data migration and process automation.",
      "He has led more than 48 enterprise projects for power utilities and global clients using Agile and SDLC methods, and has managed and mentored cross-functional teams of 200 to 440 people. His automation, CRM integration and process work has delivered operational efficiency gains of more than 50%.",
    ],
    facts: [["Experience", "20+ years, ERP and CRM programmes"], ["Delivery", "48+ enterprise projects"], ["Teams", "200–440 professionals"], ["Previously", "L&T Technology Services, Easun Reyrolle, Aditi Technologies, CG Parivar IT Solutions"]],
    linkedin: "https://www.linkedin.com/in/santosh-s-angadi/",
  },
];

export const founder = leaders[0];

/** Content decision H2. The mailbox must exist before launch, or CVs bounce. */
export const CAREERS_EMAIL = "careers@texiri.com";

export type RoleTeam = "SAP" | "Migration" | "Development" | "AI";
export type Role = { team: RoleTeam; title: string; where: string; exp: string; skills: string; body: string };
/**
 * Evergreen roles, always listed (founder brief, Dec 2026). Experience, skills and summaries are drafts awaiting the
 * founder's review (content decision D13).
 */
const where = "Vijayapura or Navi Mumbai";
export const roles: Role[] = [
  { team: "SAP", title: "RE-FX Consultant", where, exp: "3+ years in SAP RE-FX", skills: "RE-FX master data and contracts, conditions, IFRS 16 / ASC 842 lease accounting, integration with FI-AA", body: "Implement, migrate and support SAP RE-FX for lease portfolios on ECC, S/4HANA and C4RE, and run mass changes with 2Klicks." },
  { team: "SAP", title: "PS Consultant", where, exp: "3+ years in SAP Project Systems", skills: "WBS and network design, budgets and availability control, results analysis, settlement to assets", body: "Design and support capital projects in SAP Project Systems, and move open projects to S/4HANA with their budgets and settlement rules." },
  { team: "SAP", title: "FICO Consultant", where, exp: "3+ years in SAP FI/CO", skills: "General ledger, AP/AR, controlling, new asset accounting, RE-FX and PS integration with Finance", body: "Configure and support SAP Finance where it meets RE-FX and PS, and reconcile balances through S/4HANA migrations." },
  { team: "Migration", title: "Data Migration Consultant (Syniti ADM / SAP BODS)", where, exp: "2+ years in SAP data migration", skills: "Syniti ADM / ADMM or SAP Data Services, mapping, cleansing, loading and reconciliation, SQL", body: "Plan, build and run data migrations to S/4HANA across SAP modules, from mapping to signed reconciliation." },
  { team: "Development", title: "ABAP Developer (RE-FX / PS / FI)", where, exp: "3+ years in ABAP", skills: "ABAP, RAP, Fiori/UI5, SAP BTP, clean-core extensions", body: "Build clean-core extensions for RE-FX, PS and FICO, and help develop 2Klicks." },
  { team: "AI", title: "AI Engineer (SAP data)", where, exp: "2+ years building with LLMs or machine learning", skills: "Python, LLM applications, document extraction; SAP data structures an advantage", body: "Build the AI agents we use with RE-FX: keeping lease documents and RE-FX in sync, and answering RE-FX users' questions." },
];

/** Texiri Academy (founder brief, Dec 2026): one learning path per practice. Level names await confirmation (D14). */
export const academy = {
  tracks: ["RE-FX", "Project Systems", "FICO", "Data Migration", "AI for SAP"],
  levels: [
    { t: "Trainee", d: "Learn the module on training systems, then shadow live client work." },
    { t: "Consultant", d: "Own configuration, data and support tasks on client projects, with a senior reviewer." },
    { t: "Senior Consultant", d: "Lead a workstream: design, migration cycles and client sign-off." },
    { t: "Lead", d: "Run the practice's projects, mentor the team and shape our tools." },
  ],
};

export const lifeAtTexiri = [
  { t: "Client work from the start", d: "You join live projects, not a bench." },
  { t: "Learn from SAP veterans", d: "Pair with consultants who have 22+ years in SAP." },
  { t: "Build the tools", d: "Contribute to 2Klicks and the AI agents we use on every project." },
  { t: "Grow into AI", d: "Learn and build alongside the TEXIRI AI Community, our platform for AI collaboration." },
];

// The four stages from the old site's careers page.
export const hiringSteps = [
  { title: "Submit your resume", body: "Your CV and a few lines on what you want to work on." },
  { title: "Technical discussions", body: "Multiple rounds with our consultants, based on real project work." },
  { title: "HR discussion", body: "Role, expectations, location and joining date." },
  { title: "Onboarding", body: "A mentor, project context and access to 2Klicks from your first week." },
];

export const shambhavi108 = {
  summary: "Took a career break? Restart in software with structured SAP training from Texiri, and a path to a job when you finish.",
  // Content decisions S1–S4: an SAP track, hybrid. Duration and fees are not stated until they are fixed.
  format: "The training is in SAP, mostly online, with some sessions at our Vijayapura office.",
  blocks: [
    ["Who it's for", "Graduates who stepped away from work, for family or any other reason, and want to restart in the software field."],
    ["What it asks of you", "Consistent effort, a set number of hours each week, and a laptop. We ask you to commit to finishing the training."],
    ["What happens after", "Candidates who complete the training may be offered a role, working on real projects with the Texiri team."],
  ],
};

export const S108_STEPS = [
  { label: "About you", fields: [
    { id: "reference", label: "Reference (who referred you, or where you heard about us)", kind: "text" },
    { id: "name", label: "Name", kind: "text", auto: "name" },
    { id: "location", label: "Current location", kind: "text", auto: "address-level2" },
    { id: "qualification", label: "Highest qualification", kind: "text" },
    { id: "gradYear", label: "Graduation year", kind: "number" },
    { id: "mobile", label: "Mobile number", kind: "tel", auto: "tel" },
    { id: "email", label: "Email ID", kind: "email", auto: "email" },
  ] },
  { label: "Background", fields: [
    { id: "occupation", label: "Current occupation (if professional, years of experience)", kind: "text" },
    { id: "laptop", label: "Laptop available?", kind: "choice", opts: ["Yes", "No"] },
    { id: "english", label: "English communication skill: rate yourself 1–5", kind: "choice", opts: ["1", "2", "3", "4", "5"] },
    { id: "intro", label: "Please introduce yourself in a few lines", kind: "area" },
    { id: "education", label: "Tell us about your education and professional background", kind: "area" },
  ] },
  { label: "Career break", fields: [
    { id: "breakReason", label: "What led to your career break?", kind: "area" },
    { id: "breakUse", label: "How did you use your career break, and what helped you stay connected to learning, personal growth or professional development?", kind: "area" },
    { id: "whyRestart", label: "Why do you want to restart your career now in the software field?", kind: "area" },
    { id: "impact", label: "How will this opportunity impact your family and your future?", kind: "area" },
    { id: "strengths", label: "What strengths or qualities make you a committed learner?", kind: "area" },
  ] },
  { label: "Commitment", fields: [
    { id: "commitment", label: "How committed are you to completing the training?", kind: "area" },
    { id: "hours", label: "How many hours per week can you dedicate to training?", kind: "number" },
    { id: "acceptJob", label: "If offered the job after training, are you willing to take it up?", kind: "choice", opts: ["Yes", "No"] },
    { id: "describe", label: "Describe yourself in a few words", kind: "text" },
    { id: "pledge", label: "I understand this programme requires consistent effort, and I commit to completing it sincerely.", kind: "check" },
    { id: "consent", label: "I agree that Texiri Solutions may use the details in this form, including my answers about my career break and family, to assess my application, as described in the Privacy Policy.", kind: "check" },
  ] },
] as const;
