import { BookOpen, BriefcaseBusiness, Code2, GraduationCap, Lightbulb, Sparkles, type LucideIcon } from "lucide-react";

// Six corners of a hexagon, in percent of the square.
const people: { t: string; icon: LucideIcon; x: number; y: number }[] = [
  { t: "Students", icon: GraduationCap, x: 50, y: 9 },
  { t: "Working professionals", icon: BriefcaseBusiness, x: 84, y: 28 },
  { t: "Developers", icon: Code2, x: 84, y: 66 },
  { t: "Educators", icon: BookOpen, x: 50, y: 85 },
  { t: "Entrepreneurs", icon: Lightbulb, x: 16, y: 66 },
  { t: "The AI-curious", icon: Sparkles, x: 16, y: 28 },
];

/** The community hero drawing: everyone the community is for, linked to each other and to AI in the middle. */
export function CommunityNetwork() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[31rem]">
      <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 size-full fill-none stroke-navy-900">
        {people.map((p, i) => {
          const next = people[(i + 1) % people.length];
          return (
            <g key={p.t} strokeWidth=".45">
              <path d={`M50 47L${p.x} ${p.y}`} pathLength={1} className="com-draw" style={{ animationDelay: `${300 + i * 110}ms` }} />
              <path d={`M${p.x} ${p.y}L${next.x} ${next.y}`} pathLength={1} opacity=".35" className="com-draw" style={{ animationDelay: `${800 + i * 110}ms` }} />
            </g>
          );
        })}
      </svg>
      <span aria-hidden className="absolute left-1/2 top-[47%] grid size-[24%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-navy-900 text-[clamp(1.5rem,7vw,2.75rem)] font-extrabold text-com shadow-[0_0_0_12px_rgb(15_26_46/0.1)]">AI</span>
      <ul aria-label="Who the community is for" className="m-0 list-none p-0">
        {people.map((p, i) => (
          <li key={p.t} style={{ left: `${p.x}%`, top: `${p.y}%` }} className="absolute -translate-x-1/2 -translate-y-1/2">
            <span className="com-pop relative block" style={{ animationDelay: `${450 + i * 110}ms` }}>
              <span className="grid size-12 place-items-center rounded-full bg-com-surface text-navy-900 shadow-md sm:size-15"><p.icon aria-hidden className="size-5.5 sm:size-7" /></span>
              <span className="absolute left-1/2 top-full mt-1 flex w-24 -translate-x-1/2 justify-center text-center sm:w-32"><span className="rounded-chip bg-com px-1 text-[13px] font-bold leading-tight sm:text-[15px]">{p.t}</span></span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
