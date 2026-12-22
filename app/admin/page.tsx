import { SignInPanel } from "@/components/sign-in-panel";
import { getAdminAccess } from "@/lib/admin-access";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminLoginForm } from "./admin-login-form";

export const metadata: Metadata = {
  title: "Mission Control",
  description: "Daedalus Health operator console.",
};

export default async function AdminHomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const access = await getAdminAccess();
  const { error } = await searchParams;

  if (access.status !== "ok") {
    return (
      <SignInPanel
        eyebrow="ADMIN"
        title="Operator sign in"
        description="Administrator credentials only. For Daedalus Health operators."
      >
        <AdminLoginForm
          initialError={error}
          signedInEmail={
            access.status === "forbidden" ? access.user.email : undefined
          }
        />
        <p className="mt-8 text-center">
          <Link
            href="/"
            className="text-sm font-medium text-[#C4A574] transition hover:text-[#F9F8F3]"
          >
            View the landing page →
          </Link>
        </p>
      </SignInPanel>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C4A574]">
        Operator console
      </span>
      <h1 className="mt-2 font-serif text-3xl font-medium text-[#F9F8F3]">
        Mission Control
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#F9F8F3]/70">
        Signed in as {access.user.email}. Choose a destination below.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/quote"
          className="rounded-sm border border-[#1A2B3C]/15 bg-[#F9F8F3] p-6 shadow-[0_24px_60px_-36px_rgba(26,43,60,0.4)] transition hover:border-[#C4A574]/60 hover:shadow-[0_24px_60px_-28px_rgba(26,43,60,0.45)]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A574]">
            Proposals
          </p>
          <h2 className="mt-2 font-serif text-xl font-medium text-[#1A2B3C]">
            Quote tool
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#1A2B3C]/65">
            Scope a consulting engagement, price it from advisory day rates,
            and attach retainer options. Optional AI draft for the cover letter.
          </p>
        </Link>
        <Link
          href="/admin/proforma"
          className="rounded-sm border border-[#1A2B3C]/15 bg-[#F9F8F3] p-6 shadow-[0_24px_60px_-36px_rgba(26,43,60,0.4)] transition hover:border-[#C4A574]/60 hover:shadow-[0_24px_60px_-28px_rgba(26,43,60,0.45)]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A574]">
            Proforma development
          </p>
          <h2 className="mt-2 font-serif text-xl font-medium text-[#1A2B3C]">
            Program proformas
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#1A2B3C]/65">
            Build an Air Medical Program Proforma from rotor, fixed wing, and
            ground volume, labor, leases, and operating costs.
          </p>
        </Link>
        <Link
          href="/admin/organizations"
          className="rounded-sm border border-[#1A2B3C]/15 bg-[#F9F8F3] p-6 shadow-[0_24px_60px_-36px_rgba(26,43,60,0.4)] transition hover:border-[#C4A574]/60 hover:shadow-[0_24px_60px_-28px_rgba(26,43,60,0.45)]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A574]">
            Customers
          </p>
          <h2 className="mt-2 font-serif text-xl font-medium text-[#1A2B3C]">
            Organizations
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#1A2B3C]/65">
            Create customer organizations and generate their portal invite
            links.
          </p>
        </Link>
        <Link
          href="/admin/demo-users"
          className="rounded-sm border border-[#1A2B3C]/15 bg-[#F9F8F3] p-6 shadow-[0_24px_60px_-36px_rgba(26,43,60,0.4)] transition hover:border-[#C4A574]/60 hover:shadow-[0_24px_60px_-28px_rgba(26,43,60,0.45)]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A574]">
            Demos
          </p>
          <h2 className="mt-2 font-serif text-xl font-medium text-[#1A2B3C]">
            Issue a demo login
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#1A2B3C]/65">
            Manually add a user with a username and password so a guest can
            walk the live site without an invite email.
          </p>
        </Link>
        <Link
          href="/admin/vendors"
          className="rounded-sm border border-[#1A2B3C]/15 bg-[#F9F8F3] p-6 shadow-[0_24px_60px_-36px_rgba(26,43,60,0.4)] transition hover:border-[#C4A574]/60 hover:shadow-[0_24px_60px_-28px_rgba(26,43,60,0.45)]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A574]">
            Toolkit
          </p>
          <h2 className="mt-2 font-serif text-xl font-medium text-[#1A2B3C]">
            AI vendor directory
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#1A2B3C]/65">
            Add or remove companies that appear in the partner-portal AI Tools
            directory. Changes go live after you save.
          </p>
        </Link>
        <Link
          href="/admin/blog"
          className="rounded-sm border border-[#1A2B3C]/15 bg-[#F9F8F3] p-6 shadow-[0_24px_60px_-36px_rgba(26,43,60,0.4)] transition hover:border-[#C4A574]/60 hover:shadow-[0_24px_60px_-28px_rgba(26,43,60,0.45)]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A574]">
            Public journal
          </p>
          <h2 className="mt-2 font-serif text-xl font-medium text-[#1A2B3C]">
            The Daedalus Flight Envelope
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#1A2B3C]/65">
            Write, edit, and publish notes for the public journal linked from
            the home-screen legend.
          </p>
        </Link>
        <Link
          href="/"
          className="rounded-sm border border-[#1A2B3C]/15 bg-[#F9F8F3] p-6 shadow-[0_24px_60px_-36px_rgba(26,43,60,0.4)] transition hover:border-[#C4A574]/60 hover:shadow-[0_24px_60px_-28px_rgba(26,43,60,0.45)]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A574]">
            Public site
          </p>
          <h2 className="mt-2 font-serif text-xl font-medium text-[#1A2B3C]">
            Landing page
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#1A2B3C]/65">
            Open the Daedalus Health website.
          </p>
        </Link>
      </div>
    </div>
  );
}
