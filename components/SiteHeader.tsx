"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { primaryNav, verticalCta, verticalFor } from "@/lib/site";

const accentBar = { sap: "border-accent", ai: "border-ai", community: "border-com" } as const;

export function SiteHeader({ hidden = [] }: { hidden?: string[] }) {
  const pathname = usePathname();
  const vertical = verticalFor(pathname);
  const cta = verticalCta[vertical];
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const drawerNav = useRef<HTMLElement>(null);
  const drawerOpen = useRef(false);
  drawerOpen.current = drawer;

  useEffect(() => { setOpen(null); setDrawer(false); }, [pathname]);
  // Links to a section of the current page don't change the pathname, so menu links close the menus themselves.
  const close = () => { setOpen(null); setDrawer(false); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      if (drawerOpen.current) { setDrawer(false); toggle.current?.focus(); }
    };
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile drawer: move focus into it on open and stop the page scrolling behind it.
  useEffect(() => {
    if (!drawer) return;
    drawerNav.current?.querySelector<HTMLElement>("summary, a")?.focus();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { html.style.overflow = prev; };
  }, [drawer]);

  // Pages that are not ready (see lib/pages.ts) are dropped from the menus.
  const nav = primaryNav
    .map((item) => (item.menu ? { ...item, menu: { ...item.menu, links: item.menu.links.filter((l) => !hidden.includes(l.href)) } } : item))
    .filter((item) => (item.menu ? item.menu.links.length > 0 : !hidden.includes(item.href)));
  const active = (item: (typeof primaryNav)[number]) => (item.match ?? [item.href]).some((m) => pathname.startsWith(m));
  const menuId = (label: string) => `menu-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  const bar = (item: (typeof primaryNav)[number]) => (active(item) ? accentBar[item.vertical ?? "sap"] : "border-transparent");

  return (
    <header ref={ref} className={`sticky top-0 z-50 border-b border-hairline backdrop-blur-md transition-shadow duration-300 ${scrolled ? "shadow-[0_8px_24px_-12px_rgba(15,26,46,0.35)]" : ""} ${vertical === "community" ? "bg-com-bg/92" : "bg-ground/92"}`}>
      <a href="#main" className="absolute -left-[9999px] top-2 z-[60] bg-ink px-4 py-3 font-semibold text-ground focus:left-4">Skip to content</a>
      <div className="container-content flex h-18 items-center gap-3 sm:gap-6">
        <Link href="/" aria-label="Texiri Solutions — home" className="flex min-h-11 flex-none items-center">
          {/* Source is 500×185 */}
          <Image src="/texiri-logo.png" alt="Texiri Solutions" width={120} height={44} priority className="h-auto w-[100px] sm:w-[120px]" />
        </Link>

        <nav aria-label="Primary" className="ml-auto hidden h-18 items-stretch xl:flex">
          {nav.map((item) =>
            item.menu ? (
              <button key={item.label} type="button" aria-expanded={open === item.label} aria-controls={open === item.label ? menuId(item.label) : undefined}
                onClick={() => setOpen(open === item.label ? null : item.label)}
                className={`-mb-px flex items-center gap-1 whitespace-nowrap border-b-3 px-2.5 text-sm font-semibold hover:text-accent-700 ${bar(item)}`}>
                {item.label}<ChevronDown aria-hidden className={`size-4 transition-transform duration-200 ${open === item.label ? "rotate-180" : ""}`} />
              </button>
            ) : (
              <Link key={item.label} href={item.href} aria-current={active(item) ? "page" : undefined}
                className={`-mb-px flex items-center whitespace-nowrap border-b-3 px-2.5 text-sm font-semibold no-underline ${bar(item)}`}>
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <Link href={cta.href} data-track="cta_click" data-vertical={vertical}
          className={`ml-auto inline-flex min-h-11 items-center whitespace-nowrap px-3 text-[15px] font-extrabold text-navy-900 no-underline hover:text-navy-900 sm:px-4 sm:text-base xl:ml-0 ${cta.className}`}>
          <span className="xl:hidden">{cta.short}</span><span className="hidden xl:inline">{cta.label}</span>
        </Link>
        <button ref={toggle} type="button" className="grid size-11 flex-none place-items-center rounded-control border border-rule xl:hidden"
          aria-expanded={drawer} aria-controls="mobile-nav" aria-label={drawer ? "Close menu" : "Open menu"} onClick={() => setDrawer(!drawer)}>
          {drawer ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
        </button>
      </div>

      {nav.filter((i) => i.menu && open === i.label).map((item) => {
        const { links, feature } = item.menu!;
        return (
          <div key={item.label} id={menuId(item.label)} role="region" aria-label={item.label} className="animate-drop absolute inset-x-0 top-full hidden border-b border-hairline bg-ground shadow-xl xl:block">
            <div className={`container-content grid gap-6 py-8 ${feature ? "grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.2fr)]" : "grid-cols-4"}`}>
              {links.map((l) => (
                <Link key={l.href} href={l.href} onClick={close} aria-current={pathname.startsWith(l.href) ? "page" : undefined}
                  className={`flex flex-col gap-1.5 rounded-control p-4 no-underline hover:bg-surface ${pathname.startsWith(l.href) ? "bg-surface" : ""}`}>
                  <span className="text-base font-extrabold">{l.label}</span>
                  <span className="text-sm text-muted">{l.description}</span>
                </Link>
              ))}
              {feature && (
                <Link href={feature.href} onClick={close} className="row-span-2 flex flex-col gap-2 rounded-control bg-navy-900 p-4 text-on-navy no-underline hover:bg-navy-800 hover:text-on-navy">
                  <span className={`text-xs font-semibold uppercase tracking-[0.1em] ${item.vertical === "ai" ? "text-ai" : "text-accent"}`}>{feature.kicker}</span>
                  <span className="text-lg font-extrabold">{feature.label}</span>
                  <span className="text-sm text-on-navy-muted">{feature.description}</span>
                </Link>
              )}
            </div>
          </div>
        );
      })}

      {drawer && (
        <nav ref={drawerNav} id="mobile-nav" aria-label="Primary" className="animate-drop absolute inset-x-0 top-full max-h-[calc(100dvh-72px)] overflow-auto overscroll-contain border-b border-hairline bg-ground shadow-xl xl:hidden">
          <div className="container-content flex flex-col pb-6 pt-2">
            {nav.map((item) => item.menu ? (
              <details key={item.label} className="group border-b border-hairline">
                <summary className="flex min-h-13 items-center justify-between font-bold">{item.label}<ChevronDown aria-hidden className="size-4.5 transition-transform duration-200 group-open:rotate-180" /></summary>
                <div className="flex flex-col pb-3 pl-4">
                  {item.menu.links.map((l) => <Link key={l.href} href={l.href} onClick={close} className="flex min-h-11 items-center no-underline">{l.label}</Link>)}
                  {item.menu.feature && <Link href={item.menu.feature.href} onClick={close} className="flex min-h-11 items-center font-bold no-underline">{item.menu.feature.label}</Link>}
                </div>
              </details>
            ) : (
              <Link key={item.label} href={item.href} onClick={close} className="flex min-h-13 items-center border-b border-hairline font-bold no-underline">{item.label}</Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
