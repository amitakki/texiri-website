import type { Metadata } from "next";

/** The hidden website admin (photos and settings). Never linked from the site, kept out of search engines and the sitemap. */
export const metadata: Metadata = {
  title: "Website admin",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // data-no-reveal: the scroll-reveal motion adds a transform to blocks below the fold, and a transformed
  // ancestor pins `position: fixed` bars (Publish / Save) to that block instead of the screen.
  return <div data-no-reveal className="container-content py-[clamp(2rem,5vw,4rem)]">{children}</div>;
}
