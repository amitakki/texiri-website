import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Icon-only controls for the actions repeated on every photo card and job-opening row.
 * The action is named three ways: the icon, a tooltip shown on hover and on keyboard focus,
 * and the aria-label (the full name with context, e.g. "Delete Senior Engineer") for screen readers.
 */
export const iconControl = (danger?: boolean) =>
  `group relative inline-flex size-10 flex-none items-center justify-center rounded-control border bg-field no-underline hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 ${danger ? "border-accent-700 text-accent-800" : "border-ink/50 text-ink"}`;

/** The visible name of an icon control: above it, on hover or keyboard focus. */
export function Tip({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true"
      className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-chip bg-navy-900 px-2 py-1 text-xs font-bold text-on-navy opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-focus-within:opacity-100">
      {children}
    </span>
  );
}

type Props = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  icon: LucideIcon;
  /** Short visible name, e.g. "Delete". */
  tip: string;
  /** Full name for screen readers, e.g. "Delete Senior Engineer". */
  label: string;
  danger?: boolean;
};

export function IconButton({ icon: Icon, tip, label, danger, className = "", type = "button", ...rest }: Props) {
  return (
    <button type={type} aria-label={label} className={`${iconControl(danger)} ${className}`} {...rest}>
      <Icon className="size-[18px]" aria-hidden="true" strokeWidth={2.25} />
      <Tip>{tip}</Tip>
    </button>
  );
}
