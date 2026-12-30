import { z } from "zod";

export const COMMUNITY_ROLES = ["Student", "Working professional", "Developer", "Educator", "Entrepreneur", "Other"] as const;

export const EXPERIENCE_LEVELS = [
  { value: "new", label: "I'm new to AI" },
  { value: "tried", label: "I use AI tools like ChatGPT" },
  { value: "tinker", label: "I've built small AI projects" },
  { value: "build", label: "I build or train AI models" },
  { value: "pro", label: "I work with AI professionally" },
] as const;

/** Community joins — essential fields only. Routed to the community list, never the sales CRM. */
export const communityJoinSchema = z.object({
  name: z.string().trim().min(1, "Tell us what to call you.").max(120),
  email: z.string().trim().email("Enter a valid email, like you@example.com.").max(200),
  city: z.string().trim().min(1, "Enter your city.").max(120),
  role: z.enum(COMMUNITY_ROLES, { errorMap: () => ({ message: "Choose the role closest to yours." }) }),
  level: z.enum(EXPERIENCE_LEVELS.map((l) => l.value) as [string, ...string[]], { errorMap: () => ({ message: "Pick the option that sounds most like you." }) }),
  why: z.string().trim().max(1000).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  consent: z.literal(true, { errorMap: () => ({ message: "Please accept the Privacy Policy so we can send you updates." }) }),
});

export type CommunityJoin = z.infer<typeof communityJoinSchema>;
