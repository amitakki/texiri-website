import { LoginForm } from "@/components/admin/LoginForm";

export default function AdminLoginPage() {
  return (
    <div className="card-white mx-auto max-w-[480px] p-[clamp(1.5rem,5vw,2.5rem)]">
      <h1 className="m-0 text-h2">Website admin</h1>
      <p className="mb-0 mt-3 text-muted">Sign in to manage the website&apos;s photos and settings.</p>
      {/* Only the Vercel variable (set at build time): a key saved on the admin page must not be able to lock the admin out. */}
      <LoginForm turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || null} />
    </div>
  );
}
