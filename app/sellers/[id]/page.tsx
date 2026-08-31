"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type SellerProfile = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: "seller";
  is_active: boolean | null;
  avatar_url: string | null;
  business_name: string | null;
  professional_title: string | null;
  years_experience: number | null;
  hourly_rate: number | null;
  skills: string[] | null;
  service_areas: string[] | null;
  availability_status: string | null;
  city: string | null;
  area: string | null;
  bio: string | null;
};

function getDisplayName(profile: SellerProfile) {
  return (
    profile.business_name ||
    profile.full_name ||
    "ICON Electrical Business"
  );
}

function getLocation(profile: SellerProfile) {
  if (profile.area && profile.city) {
    return `${profile.area}, ${profile.city}`;
  }

  if (profile.city) return profile.city;
  if (profile.area) return profile.area;

  return "Ghana";
}

export default function SellerProfilePage() {
  const params = useParams();
  const id = String(params.id);

  const supabase = createSupabaseBrowserClient();

  const [seller, setSeller] = useState<SellerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadSeller() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("profiles")
        .select(`
          id,
          full_name,
          email,
          role,
          is_active,
          avatar_url,
          business_name,
          professional_title,
          years_experience,
          hourly_rate,
          skills,
          service_areas,
          availability_status,
          city,
          area,
          bio
        `)
        .eq("id", id)
        .eq("role", "seller")
        .eq("is_active", true)
        .single();

      if (!mounted) return;

      if (error) {
        console.error("SELLER PROFILE ERROR:", error);
        setError("Seller profile not found.");
        setSeller(null);
      } else {
        setSeller(data as SellerProfile);
      }

      setLoading(false);
    }

    loadSeller();

    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#050708] text-white">
        <div className="text-center">
          <div className="text-5xl">🏪</div>
          <p className="mt-5 text-sm font-bold text-gray-500">
            Loading seller profile...
          </p>
        </div>
      </main>
    );
  }

  if (error || !seller) {
    return (
      <main className="min-h-screen bg-[#050708] text-white">
        <header className="border-b border-white/5 bg-black/80">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-cyan-400/20 bg-black/30">
                <img
                  src="/logo.png"
                  alt="ICON"
                  className="h-full w-full object-contain"
                />
              </div>

              <div>
                <div className="text-sm font-black tracking-[0.2em]">
                  ICON
                </div>
                <div className="text-[8px] tracking-[0.2em] text-cyan-300">
                  ELECTRICAL ENGINEERING
                </div>
              </div>
            </Link>

            <Link
              href="/"
              className="rounded-xl border border-white/10 px-5 py-3 text-xs font-black text-gray-400 transition hover:border-cyan-400/30 hover:text-cyan-300"
            >
              ← Home
            </Link>
          </div>
        </header>

        <section className="flex min-h-[70vh] items-center justify-center px-5">
          <div className="text-center">
            <div className="text-6xl">🏪</div>

            <h1 className="mt-6 text-4xl font-black">
              Seller not found
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              This seller profile may no longer be active.
            </p>

            <Link
              href="/"
              className="mt-8 inline-flex rounded-2xl bg-gradient-to-r from-yellow-300 to-cyan-400 px-7 py-4 text-sm font-black text-black transition hover:-translate-y-1"
            >
              ← Back to ICON
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const displayName = getDisplayName(seller);
  const location = getLocation(seller);

  return (
    <main className="min-h-screen bg-[#050708] text-white">

      {/* HEADER */}

      <header className="sticky top-0 z-50 border-b border-white/5 bg-black/80 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">

          <Link href="/" className="group flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-cyan-400/20 bg-black/30">
              <img
                src="/logo.png"
                alt="ICON"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <div className="text-sm font-black tracking-[0.2em]">
                ICON
              </div>

              <div className="text-[8px] tracking-[0.2em] text-cyan-300">
                ELECTRICAL ENGINEERING
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <Link
              href="/"
              className="text-sm text-gray-500 transition hover:text-white"
            >
              Home
            </Link>

            <Link
              href="/services"
              className="text-sm text-gray-500 transition hover:text-white"
            >
              Services
            </Link>

            <Link
              href="/electricians"
              className="text-sm text-gray-500 transition hover:text-white"
            >
              Electricians
            </Link>

            <Link
              href="/shop"
              className="text-sm font-bold text-cyan-300"
            >
              Shop
            </Link>

            <Link
              href="/about"
              className="text-sm text-gray-500 transition hover:text-white"
            >
              About
            </Link>

            <Link
              href="/contact"
              className="text-sm text-gray-500 transition hover:text-white"
            >
              Contact
            </Link>
          </nav>

          <Link
            href="/login"
            className="rounded-xl border border-white/10 px-5 py-3 text-xs font-black text-gray-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
          >
            Login
          </Link>
        </div>
      </header>

      {/* BACKGROUND */}

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[-10%] top-[-5%] h-[500px] w-[500px] rounded-full bg-cyan-400/10 blur-[150px]" />
        <div className="absolute right-[-10%] top-[30%] h-[550px] w-[550px] rounded-full bg-yellow-400/10 blur-[160px]" />
      </div>

      {/* PROFILE */}

      <section className="px-5 pb-16 pt-14 sm:px-8 lg:pt-20">
        <div className="mx-auto max-w-7xl">

          <Link
            href="/"
            className="text-sm font-bold text-gray-500 transition hover:text-cyan-300"
          >
            ← Back to ICON
          </Link>

          <div className="mt-8 overflow-hidden rounded-[2rem] border border-white/[0.08] bg-white/[0.025]">

            <div className="p-7 sm:p-10 lg:p-12">

              <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

                {/* SELLER INFO */}

                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">

                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[2rem] border border-cyan-400/20 bg-gradient-to-br from-cyan-400/10 to-yellow-400/10">

                    {seller.avatar_url ? (
                      <img
                        src={seller.avatar_url}
                        alt={displayName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-cyan-400/15 to-yellow-400/15 text-4xl">
                        🏪
                      </div>
                    )}

                  </div>

                  <div>

                    <div className="flex flex-wrap items-center gap-3">

                      <h1 className="text-3xl font-black sm:text-4xl lg:text-5xl">
                        {displayName}
                      </h1>

                      <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-black text-cyan-300">
                        ✓ Seller
                      </span>

                    </div>

                    <p className="mt-3 text-gray-500">
                      📍 {location}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">

                      <span className="rounded-xl border border-yellow-400/10 bg-yellow-400/[0.06] px-4 py-2 text-sm font-bold text-yellow-300">
                        {seller.professional_title || "Electrical Business"}
                      </span>

                      <span className="rounded-xl border border-cyan-400/10 bg-cyan-400/[0.06] px-4 py-2 text-sm font-bold text-cyan-300">
                        🏪 Marketplace Seller
                      </span>

                    </div>

                  </div>

                </div>

                {/* ACTIONS */}

                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">

                  <Link
                    href="/shop"
                    className="rounded-2xl border border-white/10 bg-white/[0.03] px-7 py-4 text-center text-sm font-bold transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
                  >
                    🛒 Visit Shop
                  </Link>

                  <Link
                    href="/contact"
                    className="rounded-2xl bg-gradient-to-r from-yellow-300 to-cyan-400 px-7 py-4 text-center text-sm font-black text-black transition hover:-translate-y-1"
                  >
                    Contact Seller →
                  </Link>

                </div>

              </div>

            </div>

          </div>
        </div>
      </section>

      {/* CONTENT */}

      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.35fr_0.65fr]">

          <div className="space-y-6">

            {/* ABOUT */}

            <div className="rounded-[2rem] border border-white/[0.07] bg-white/[0.025] p-7 sm:p-9">

              <span className="text-xs font-black uppercase tracking-[0.25em] text-cyan-400">
                About business
              </span>

              <h2 className="mt-4 text-2xl font-black sm:text-3xl">
                About {displayName}
              </h2>

              <p className="mt-5 max-w-3xl text-base leading-8 text-gray-500">
                {seller.bio ||
                  "This electrical business is part of the ICON marketplace and provides electrical products and services to customers."}
              </p>

            </div>

            {/* SKILLS */}

            <div className="rounded-[2rem] border border-white/[0.07] bg-white/[0.025] p-7 sm:p-9">

              <span className="text-xs font-black uppercase tracking-[0.25em] text-yellow-300">
                Business categories
              </span>

              <h2 className="mt-4 text-2xl font-black sm:text-3xl">
                Products & expertise
              </h2>

              {seller.skills && seller.skills.length > 0 ? (
                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {seller.skills.map((skill) => (
                    <div
                      key={skill}
                      className="rounded-2xl border border-white/[0.06] bg-black/20 px-5 py-4 text-sm font-bold text-gray-300"
                    >
                      ⚡ {skill}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-sm leading-7 text-gray-500">
                  This seller has not added product categories or skills yet.
                </p>
              )}

            </div>

            {/* SERVICE AREAS */}

            <div className="rounded-[2rem] border border-white/[0.07] bg-white/[0.025] p-7 sm:p-9">

              <span className="text-xs font-black uppercase tracking-[0.25em] text-cyan-400">
                Coverage
              </span>

              <h2 className="mt-4 text-2xl font-black sm:text-3xl">
                Service areas
              </h2>

              {seller.service_areas &&
              seller.service_areas.length > 0 ? (
                <div className="mt-7 flex flex-wrap gap-3">
                  {seller.service_areas.map((area) => (
                    <span
                      key={area}
                      className="rounded-xl border border-cyan-400/10 bg-cyan-400/[0.05] px-4 py-3 text-sm font-bold text-cyan-300"
                    >
                      📍 {area}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-sm text-gray-500">
                  {location}
                </p>
              )}

            </div>

          </div>

          {/* SIDEBAR */}

          <aside className="space-y-6">

            <div className="rounded-[2rem] border border-white/[0.07] bg-white/[0.025] p-7">

              <span className="text-xs font-black uppercase tracking-[0.25em] text-gray-600">
                Business Information
              </span>

              <div className="mt-6 space-y-5">

                <div className="flex items-center justify-between border-b border-white/[0.06] pb-5">
                  <span className="text-sm text-gray-500">
                    Business
                  </span>

                  <span className="max-w-[170px] text-right text-sm font-bold">
                    {displayName}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-white/[0.06] pb-5">
                  <span className="text-sm text-gray-500">
                    Location
                  </span>

                  <span className="max-w-[170px] text-right text-sm font-bold">
                    {location}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-white/[0.06] pb-5">
                  <span className="text-sm text-gray-500">
                    Status
                  </span>

                  <span className="font-bold text-cyan-300">
                    ● Active
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    Experience
                  </span>

                  <span className="font-bold">
                    {seller.years_experience
                      ? `${seller.years_experience} years`
                      : "Not specified"}
                  </span>
                </div>

              </div>

            </div>

            <div className="rounded-[2rem] border border-yellow-400/10 bg-yellow-400/[0.04] p-7">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10 text-xl">
                🛒
              </div>

              <h3 className="mt-5 text-xl font-black">
                Looking for electrical products?
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-500">
                Browse the ICON marketplace and discover electrical
                products from sellers on the platform.
              </p>

              <Link
                href="/shop"
                className="mt-6 block rounded-2xl bg-gradient-to-r from-yellow-300 to-cyan-400 px-5 py-4 text-center text-sm font-black text-black transition hover:-translate-y-1"
              >
                Browse Electrical Shop
              </Link>

            </div>

          </aside>

        </div>
      </section>

      {/* FOOTER */}

      <footer className="border-t border-white/5 px-5 py-10 sm:px-8">

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 text-xs text-gray-600 sm:flex-row">

          <span>
            © {new Date().getFullYear()} ICON Electrical Engineering
          </span>

          <div className="flex flex-wrap gap-5">

            <Link href="/" className="hover:text-cyan-400">
              Home
            </Link>

            <Link href="/electricians" className="hover:text-cyan-400">
              Electricians
            </Link>

            <Link href="/shop" className="hover:text-cyan-400">
              Shop
            </Link>

            <Link href="/about" className="hover:text-cyan-400">
              About
            </Link>

            <Link href="/contact" className="hover:text-cyan-400">
              Contact
            </Link>

          </div>

        </div>

      </footer>

    </main>
  );
}