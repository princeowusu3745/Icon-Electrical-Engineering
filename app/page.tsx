
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: "customer" | "electrician" | "seller";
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

const services = [
  {
    icon: "⚡",
    title: "House Wiring",
    text: "Professional electrical wiring for homes, apartments and new buildings.",
  },
  {
    icon: "🔧",
    title: "Fault Finding",
    text: "Find and fix electrical faults quickly and safely.",
  },
  {
    icon: "☀️",
    title: "Solar Installation",
    text: "Reliable solar power systems designed for homes and businesses.",
  },
  {
    icon: "🛡️",
    title: "Electric Fence",
    text: "Secure your property with professionally installed electric fencing.",
  },
  {
    icon: "💡",
    title: "Lighting Installation",
    text: "Modern indoor and outdoor lighting installation and upgrades.",
  },
  {
    icon: "⚙️",
    title: "Distribution Boards",
    text: "Safe distribution board installation, upgrades and maintenance.",
  },
];

const features = [
  {
    number: "01",
    title: "Find an Electrician",
    text: "Browse real electrician profiles and find the right professional for your electrical work.",
  },
  {
    number: "02",
    title: "Post Your Job",
    text: "Tell qualified electricians what electrical work you need.",
  },
  {
    number: "03",
    title: "Get the Job Done",
    text: "Connect, discuss the work and get your electrical project completed.",
  },
];

function ProfileAvatar({
  profile,
  size = "large",
}: {
  profile: Profile;
  size?: "small" | "large";
}) {
  const sizeClass =
    size === "large"
      ? "h-20 w-20"
      : "h-12 w-12";

  const fallback =
    profile.role === "electrician"
      ? "⚡"
      : profile.role === "seller"
        ? "🏪"
        : "👤";

  return (
    <div
      className={`${sizeClass} shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-400/10 via-white/5 to-yellow-400/10`}
    >
      {profile.avatar_url ? (
        <img
          src={profile.avatar_url}
          alt={profile.full_name || "ICON user"}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-cyan-400/15 to-yellow-400/15 text-2xl">
          {fallback}
        </div>
      )}
    </div>
  );
}

function getDisplayName(profile: Profile) {
  if (profile.role === "seller" && profile.business_name) {
    return profile.business_name;
  }

  if (profile.role === "electrician" && profile.business_name) {
    return profile.business_name;
  }

  return profile.full_name || "ICON Member";
}

function getLocation(profile: Profile) {
  if (profile.area && profile.city) {
    return `${profile.area}, ${profile.city}`;
  }

  if (profile.city) {
    return profile.city;
  }

  if (profile.area) {
    return profile.area;
  }

  return "Ghana";
}

export default function HomePage() {
  const supabase = createSupabaseBrowserClient();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [electricians, setElectricians] = useState<Profile[]>([]);
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [sellers, setSellers] = useState<Profile[]>([]);

  const [profilesLoading, setProfilesLoading] = useState(true);
  const [profilesError, setProfilesError] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadProfiles() {
      setProfilesLoading(true);
      setProfilesError("");

      try {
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
          .eq("is_active", true)
          .in("role", ["electrician", "customer", "seller"])
          .order("full_name", {
            ascending: true,
          });

        if (error) {
          console.error(
            "PROFILE LOAD ERROR:",
            error
          );

          if (mounted) {
            setProfilesError(
              "Unable to load ICON members right now."
            );
          }

          return;
        }

        if (!mounted) return;

        const profiles =
          (data || []) as Profile[];

        setElectricians(
          profiles.filter(
            (profile) =>
              profile.role === "electrician"
          )
        );

        setCustomers(
          profiles.filter(
            (profile) =>
              profile.role === "customer"
          )
        );

        setSellers(
          profiles.filter(
            (profile) =>
              profile.role === "seller"
          )
        );
      } catch (error) {
        console.error(
          "UNEXPECTED PROFILE ERROR:",
          error
        );

        if (mounted) {
          setProfilesError(
            "Something went wrong while loading profiles."
          );
        }
      } finally {
        if (mounted) {
          setProfilesLoading(false);
        }
      }
    }

    loadProfiles();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#071014] text-white">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header
        className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-yellow-400/10 bg-[#071014]/90 shadow-2xl backdrop-blur-2xl"
            : "bg-black/20 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">

          <Link
            href="/"
            className="group flex items-center gap-3"
          >
            <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-cyan-400/20 bg-black/30 transition group-hover:border-yellow-400/40">
              <img
                src="/logo.png"
                alt="ICON Electrical Engineering"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <div className="text-sm font-black tracking-[0.18em]">
                ICON
              </div>

              <div className="text-[8px] font-bold tracking-[0.18em] text-cyan-300">
                ELECTRICAL ENGINEERING
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">

            <Link
              href="/"
              className="text-sm font-bold text-white transition duration-300 hover:text-yellow-300"
            >
              Home
            </Link>

            <Link
              href="/services"
              className="text-sm font-bold text-gray-400 transition duration-300 hover:-translate-y-0.5 hover:text-cyan-300"
            >
              Services
            </Link>

            <Link
              href="/electricians"
              className="text-sm font-bold text-gray-400 transition duration-300 hover:-translate-y-0.5 hover:text-yellow-300"
            >
              Find Electricians
            </Link>

            <Link
              href="/shop"
              className="text-sm font-bold text-gray-400 transition duration-300 hover:-translate-y-0.5 hover:text-cyan-300"
            >
              Shop
            </Link>

            <Link
              href="/about"
              className="text-sm font-bold text-gray-400 transition duration-300 hover:-translate-y-0.5 hover:text-yellow-300"
            >
              About
            </Link>

            <Link
              href="/contact"
              className="text-sm font-bold text-gray-400 transition duration-300 hover:-translate-y-0.5 hover:text-cyan-300"
            >
              Contact
            </Link>

          </nav>

          <div className="hidden items-center gap-3 lg:flex">

            <Link
              href="/login"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-black text-gray-300 transition duration-300 hover:-translate-y-0.5 hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-200"
            >
              Sign In
            </Link>

            <Link
              href="/register"
              className="rounded-xl bg-gradient-to-r from-yellow-300 via-yellow-400 to-cyan-400 px-5 py-3 text-xs font-black text-black shadow-lg shadow-yellow-400/10 transition duration-300 hover:-translate-y-1 hover:shadow-cyan-400/20"
            >
              Get Started
            </Link>

          </div>

          <button
            type="button"
            onClick={() =>
              setMenuOpen(!menuOpen)
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xl lg:hidden"
          >
            {menuOpen ? "×" : "☰"}
          </button>

        </div>

        {menuOpen && (
          <div className="border-t border-white/10 bg-[#071014]/95 px-5 py-5 backdrop-blur-2xl lg:hidden">

            <nav className="mx-auto flex max-w-7xl flex-col gap-2">

              {[
                ["Home", "/"],
                ["Services", "/services"],
                ["Find Electricians", "/electricians"],
                ["Shop", "/shop"],
                ["About", "/about"],
                ["Contact", "/contact"],
              ].map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() =>
                    setMenuOpen(false)
                  }
                  className="rounded-xl px-4 py-3 text-sm font-bold text-gray-400 transition hover:bg-white/5 hover:text-cyan-300"
                >
                  {label}
                </Link>
              ))}

              <div className="mt-3 grid grid-cols-2 gap-2">

                <Link
                  href="/login"
                  className="rounded-xl border border-white/10 px-4 py-3 text-center text-xs font-black transition hover:border-cyan-400/30 hover:text-cyan-300"
                >
                  Sign In
                </Link>

                <Link
                  href="/register"
                  className="rounded-xl bg-gradient-to-r from-yellow-300 to-cyan-400 px-4 py-3 text-center text-xs font-black text-black"
                >
                  Register
                </Link>

              </div>

            </nav>

          </div>
        )}
      </header>

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative min-h-screen overflow-hidden">

        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source
            src="/electrician-hero.mp4"
            type="video/mp4"
          />
        </video>

        <div className="absolute inset-0 bg-black/45" />

        <div className="absolute inset-0 bg-gradient-to-r from-[#071014]/80 via-[#071014]/45 to-transparent" />

        <div className="absolute inset-0 bg-gradient-to-t from-[#071014] via-transparent to-black/20" />

        <div className="absolute -left-32 top-32 h-96 w-96 rounded-full bg-cyan-400/15 blur-3xl" />

        <div className="absolute -right-32 bottom-20 h-96 w-96 rounded-full bg-yellow-400/15 blur-3xl" />

        <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-center px-5 pb-20 pt-32 sm:px-8 lg:px-10">

          <div className="max-w-4xl">

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-black/30 px-4 py-2 backdrop-blur-xl">

              <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-lg shadow-cyan-400/50" />

              <span className="text-[10px] font-black uppercase tracking-[0.22em] text-yellow-200">
                Professional Electrical Solutions
              </span>

            </div>

            <h1 className="text-5xl font-black leading-[0.95] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">

              Powering

              <span className="block bg-gradient-to-r from-yellow-300 via-yellow-400 to-cyan-300 bg-clip-text text-transparent">
                Your World.
              </span>

            </h1>

            <p className="mt-7 max-w-2xl text-base leading-7 text-gray-200 sm:text-lg">
              Professional electrical engineering services in Ghana,
              plus a modern marketplace connecting customers,
              electricians and electrical businesses.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">

              <Link
                href="/services"
                className="rounded-2xl bg-gradient-to-r from-yellow-300 to-yellow-500 px-7 py-4 text-center text-sm font-black text-black shadow-xl shadow-yellow-500/10 transition duration-300 hover:-translate-y-1 hover:from-yellow-200 hover:to-cyan-300"
              >
                Explore Our Services
              </Link>

              <Link
                href="/electricians"
                className="rounded-2xl border border-cyan-400/30 bg-black/30 px-7 py-4 text-center text-sm font-black text-cyan-200 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-yellow-400/40 hover:bg-cyan-400/10 hover:text-white"
              >
                Find an Electrician →
              </Link>

            </div>

            <div className="mt-12 grid max-w-2xl grid-cols-3 gap-3">

              <div className="rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-xl transition hover:border-yellow-400/20">
                <div className="text-2xl font-black text-yellow-300">
                  5+
                </div>

                <div className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-400">
                  Years Experience
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-xl transition hover:border-cyan-400/20">
                <div className="text-2xl font-black text-cyan-300">
                  24/7
                </div>

                <div className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-400">
                  Emergency Service
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-xl transition hover:border-yellow-400/20">
                <div className="text-2xl font-black text-yellow-300">
                  Ghana
                </div>

                <div className="mt-1 text-[9px] font-bold uppercase tracking-wider text-gray-400">
                  Service Area
                </div>
              </div>

            </div>

          </div>

        </div>

        <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-gray-400 sm:flex">
          <span className="text-[8px] font-bold uppercase tracking-[0.3em]">
            Explore
          </span>

          <div className="h-8 w-px bg-gradient-to-b from-yellow-400 to-transparent" />
        </div>

      </section>

      {/* =====================================================
          REAL ELECTRICIANS
      ===================================================== */}

      <section
        className="relative overflow-hidden border-y border-white/10 py-24"
        style={{
          backgroundImage:
            "url('/bg1.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      >

        <div className="absolute inset-0 bg-[#071014]/55" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>

              <div className="text-xs font-black uppercase tracking-[0.25em] text-cyan-300">
                Real ICON Professionals
              </div>

              <h2 className="mt-3 text-3xl font-black sm:text-5xl">
                Find an Electrician
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-300">
                Browse real electrician profiles registered on the
                ICON platform.
              </p>

            </div>

            <Link
              href="/electricians"
              className="font-black text-yellow-300 transition hover:-translate-y-0.5 hover:text-cyan-300"
            >
              View all electricians →
            </Link>

          </div>

          {profilesLoading ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse rounded-3xl border border-white/10 bg-black/30 backdrop-blur-xl"
                />
              ))}

            </div>
          ) : profilesError ? (
            <div className="mt-10 rounded-3xl border border-red-400/20 bg-red-400/10 p-6 text-sm text-red-200">
              {profilesError}
            </div>
          ) : electricians.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-white/10 bg-black/35 p-10 text-center backdrop-blur-xl">

              <div className="text-4xl">
                ⚡
              </div>

              <h3 className="mt-4 text-lg font-black">
                No electricians listed yet
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                There are currently no active electrician profiles available.
              </p>

              <Link
                href="/register"
                className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-yellow-300 to-cyan-400 px-5 py-3 text-xs font-black text-black transition hover:-translate-y-1"
              >
                Become an Electrician
              </Link>

            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

              {electricians.slice(0, 6).map((electrician) => (

                <Link
                  href={`/electricians/${electrician.id}`}
                  key={electrician.id}
                  className="group rounded-3xl border border-white/10 bg-black/35 p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-cyan-400/30 hover:bg-black/45 hover:shadow-2xl hover:shadow-cyan-500/10"
                >

                  <div className="flex items-start justify-between gap-4">

                    <ProfileAvatar
                      profile={electrician}
                    />

                    <span
                      className={`rounded-full px-3 py-1 text-[9px] font-black uppercase ${
                        electrician.availability_status ===
                        "available"
                          ? "bg-cyan-400/10 text-cyan-300"
                          : "bg-white/10 text-gray-400"
                      }`}
                    >
                      {electrician.availability_status ===
                      "available"
                        ? "Available"
                        : electrician.availability_status ||
                          "Offline"}
                    </span>

                  </div>

                  <h3 className="mt-5 text-lg font-black transition group-hover:text-yellow-300">
                    {getDisplayName(
                      electrician
                    )}
                  </h3>

                  <p className="mt-1 text-xs font-bold text-cyan-300">
                    {electrician.professional_title ||
                      "Electrician"}
                  </p>

                  <p className="mt-3 text-xs text-gray-400">
                    📍 {getLocation(electrician)}
                  </p>

                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-400">
                    {electrician.bio ||
                      "Professional electrical services available through ICON."}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">

                    <span className="text-[10px] font-bold text-gray-500">
                      {electrician.years_experience
                        ? `${electrician.years_experience} years experience`
                        : "Profile available"}
                    </span>

                    <span className="text-xs font-black text-yellow-300 transition group-hover:text-cyan-300">
                      View Profile →
                    </span>

                  </div>

                </Link>

              ))}

            </div>
          )}

        </div>

      </section>

      {/* =====================================================
          MARKETPLACE
      ===================================================== */}

      <section
        className="relative overflow-hidden py-24"
        style={{
          backgroundImage:
            "url('/bg2.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >

        <div className="absolute inset-0 bg-[#071014]/55" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">

            <div>

              <div className="text-xs font-black uppercase tracking-[0.25em] text-yellow-300">
                ICON Marketplace
              </div>

              <h2 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
                Electrical work,
                <span className="block bg-gradient-to-r from-yellow-300 to-cyan-300 bg-clip-text text-transparent">
                  made easier.
                </span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-gray-300">
                Customers can connect with electricians, electricians
                can discover work, and sellers can build electrical
                businesses through one platform.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">

                <Link
                  href="/electricians"
                  className="rounded-xl bg-gradient-to-r from-yellow-300 to-yellow-400 px-5 py-3 text-xs font-black text-black transition hover:-translate-y-1 hover:to-cyan-300"
                >
                  Browse Electricians
                </Link>

                <Link
                  href="/register"
                  className="rounded-xl border border-cyan-400/20 bg-black/30 px-5 py-3 text-xs font-black text-cyan-300 backdrop-blur-xl transition hover:-translate-y-1 hover:border-yellow-400/30 hover:text-yellow-300"
                >
                  Join ICON
                </Link>

              </div>

            </div>

            <div className="grid gap-4 sm:grid-cols-2">

              <div className="rounded-3xl border border-white/10 bg-black/30 p-7 backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/30">

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10 text-2xl">
                  👷
                </div>

                <h3 className="mt-6 text-lg font-black">
                  For Customers
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Find real electricians, post jobs and manage your electrical needs.
                </p>

              </div>

              <div className="rounded-3xl border border-white/10 bg-black/30 p-7 backdrop-blur-xl transition hover:-translate-y-1 hover:border-yellow-400/30">

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-400/10 text-2xl">
                  ⚡
                </div>

                <h3 className="mt-6 text-lg font-black">
                  For Electricians
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Create a professional profile and discover electrical work.
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          REAL CUSTOMERS + SELLERS
      ===================================================== */}

      <section
        className="relative overflow-hidden border-y border-white/10 py-24"
        style={{
          backgroundImage:
            "url('/signin-bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >

        <div className="absolute inset-0 bg-[#071014]/55" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

          <div className="mx-auto max-w-2xl text-center">

            <div className="text-xs font-black uppercase tracking-[0.25em] text-cyan-300">
              ICON Community
            </div>

            <h2 className="mt-3 text-3xl font-black sm:text-5xl">
              People Behind ICON
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-300">
              Real customers and electrical businesses joining the platform.
            </p>

          </div>

          {/* CUSTOMERS */}

          <div className="mt-12">

            <div className="flex items-center justify-between">

              <div>
                <h3 className="text-xl font-black">
                  Customers
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  Real registered ICON customers.
                </p>
              </div>

              <Link
                href="/register"
                className="text-xs font-black text-cyan-300 transition hover:text-yellow-300"
              >
                Join as Customer →
              </Link>

            </div>

            {customers.length === 0 ? (

              <div className="mt-5 rounded-3xl border border-white/10 bg-black/30 p-6 text-sm text-gray-400 backdrop-blur-xl">
                No public customer profiles yet.
              </div>

            ) : (

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                {customers.slice(0, 4).map(
                  (customer) => (

                    <div
                      key={customer.id}
                      className="group rounded-2xl border border-white/10 bg-black/30 p-5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30"
                    >

                      <ProfileAvatar
                        profile={customer}
                        size="small"
                      />

                      <h4 className="mt-4 truncate text-sm font-black group-hover:text-cyan-300">
                        {customer.full_name ||
                          "ICON Customer"}
                      </h4>

                      <p className="mt-1 text-[10px] text-gray-500">
                        📍 {getLocation(customer)}
                      </p>

                    </div>

                  )
                )}

              </div>

            )}

          </div>

          {/* SELLERS */}

          <div className="mt-14">

            <div className="flex items-center justify-between">

              <div>
                <h3 className="text-xl font-black">
                  Electrical Businesses
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  Real sellers and electrical businesses.
                </p>
              </div>

              <Link
                href="/register"
                className="text-xs font-black text-yellow-300 transition hover:text-cyan-300"
              >
                Become a Seller →
              </Link>

            </div>

            {sellers.length === 0 ? (

              <div className="mt-5 rounded-3xl border border-white/10 bg-black/30 p-6 text-sm text-gray-400 backdrop-blur-xl">
                No public seller profiles yet.
              </div>

            ) : (

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                {sellers.slice(0, 4).map(
                  (seller) => (

                    <Link
                      href={`/sellers/${seller.id}`}
                      key={seller.id}
                      className="group rounded-2xl border border-white/10 bg-black/30 p-5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-yellow-400/30"
                    >

                      <ProfileAvatar
                        profile={seller}
                        size="small"
                      />

                      <h4 className="mt-4 truncate text-sm font-black group-hover:text-yellow-300">
                        {getDisplayName(seller)}
                      </h4>

                      <p className="mt-1 text-[10px] text-gray-500">
                        📍 {getLocation(seller)}
                      </p>

                    </Link>

                  )
                )}

              </div>

            )}

          </div>

        </div>

      </section>

      {/* =====================================================
          SERVICES
      ===================================================== */}

      <section className="relative overflow-hidden bg-[#0a1519] py-24">

        <div className="absolute left-0 top-0 h-80 w-80 rounded-full bg-cyan-400/5 blur-3xl" />

        <div className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-yellow-400/5 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>

              <div className="text-xs font-black uppercase tracking-[0.25em] text-cyan-300">
                What We Do
              </div>

              <h2 className="mt-3 text-3xl font-black sm:text-5xl">
                Professional Services
              </h2>

            </div>

            <Link
              href="/services"
              className="text-xs font-black text-yellow-300 transition hover:text-cyan-300"
            >
              View all services →
            </Link>

          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {services.map((service) => (

              <Link
                href="/services"
                key={service.title}
                className="group rounded-3xl border border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-cyan-400/30 hover:bg-white/[0.06]"
              >

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-400/10 to-cyan-400/10 text-2xl">
                  {service.icon}
                </div>

                <h3 className="mt-6 text-lg font-black transition group-hover:text-yellow-300">
                  {service.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-400">
                  {service.text}
                </p>

                <div className="mt-6 text-xs font-black text-cyan-300 transition group-hover:text-yellow-300">
                  Learn more →
                </div>

              </Link>

            ))}

          </div>

        </div>

      </section>

      {/* =====================================================
          HOW IT WORKS
      ===================================================== */}

      <section className="border-y border-white/10 bg-[#071014] py-24">

        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

          <div className="mx-auto max-w-2xl text-center">

            <div className="text-xs font-black uppercase tracking-[0.25em] text-yellow-300">
              Simple Process
            </div>

            <h2 className="mt-3 text-3xl font-black sm:text-5xl">
              How ICON Works
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-400">
              From finding an electrician to completing your project,
              ICON keeps everything simple.
            </p>

          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">

            {features.map((feature) => (

              <div
                key={feature.number}
                className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-yellow-400/20"
              >

                <div className="text-5xl font-black text-yellow-400/15">
                  {feature.number}
                </div>

                <h3 className="mt-4 text-xl font-black">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-400">
                  {feature.text}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* =====================================================
          CTA
      ===================================================== */}

      <section className="relative overflow-hidden bg-[#071014] py-24">

        <div className="absolute left-1/4 top-0 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="absolute right-1/4 bottom-0 h-80 w-80 rounded-full bg-yellow-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-8">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-300 to-cyan-400 text-3xl shadow-xl shadow-yellow-400/10">
            ⚡
          </div>

          <h2 className="mt-7 text-3xl font-black sm:text-5xl">
            Ready to get started?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-400">
            Whether you need an electrician, want to sell electrical
            products or want to build your professional profile,
            ICON is built to connect you.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

            <Link
              href="/register"
              className="rounded-2xl bg-gradient-to-r from-yellow-300 to-cyan-400 px-7 py-4 text-sm font-black text-black transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-400/20"
            >
              Create Your Account
            </Link>

            <Link
              href="/contact"
              className="rounded-2xl border border-white/10 bg-white/5 px-7 py-4 text-sm font-black text-white transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-cyan-400/10"
            >
              Contact ICON
            </Link>

          </div>

        </div>

      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="border-t border-white/10 bg-[#050c0f]">

        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">

          <div className="grid gap-10 md:grid-cols-4">

            <div className="md:col-span-2">

              <Link
                href="/"
                className="group flex items-center gap-3"
              >

                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white/5">
                  <img
                    src="/logo.png"
                    alt="ICON"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div>

                  <div className="text-sm font-black tracking-[0.18em]">
                    ICON
                  </div>

                  <div className="text-[8px] tracking-[0.18em] text-cyan-300">
                    ELECTRICAL ENGINEERING
                  </div>

                </div>

              </Link>

              <p className="mt-5 max-w-md text-sm leading-7 text-gray-500">
                Professional electrical engineering services and
                a growing marketplace connecting customers,
                electricians and electrical businesses across Ghana.
              </p>

              <div className="mt-5 text-xs font-bold text-gray-500">
                📍 Pokuase, Accra, Ghana
              </div>

            </div>

            <div>

              <h3 className="text-xs font-black uppercase tracking-widest text-white">
                Platform
              </h3>

              <div className="mt-5 space-y-3">

                <Link
                  href="/electricians"
                  className="block text-sm text-gray-500 transition hover:translate-x-1 hover:text-cyan-300"
                >
                  Find Electricians
                </Link>

                <Link
                  href="/register"
                  className="block text-sm text-gray-500 transition hover:translate-x-1 hover:text-yellow-300"
                >
                  Join ICON
                </Link>

                <Link
                  href="/shop"
                  className="block text-sm text-gray-500 transition hover:translate-x-1 hover:text-cyan-300"
                >
                  Electrical Shop
                </Link>

              </div>

            </div>

            <div>

              <h3 className="text-xs font-black uppercase tracking-widest text-white">
                Company
              </h3>

              <div className="mt-5 space-y-3">

                <Link
                  href="/about"
                  className="block text-sm text-gray-500 transition hover:translate-x-1 hover:text-yellow-300"
                >
                  About
                </Link>

                <Link
                  href="/services"
                  className="block text-sm text-gray-500 transition hover:translate-x-1 hover:text-cyan-300"
                >
                  Services
                </Link>

                <Link
                  href="/contact"
                  className="block text-sm text-gray-500 transition hover:translate-x-1 hover:text-yellow-300"
                >
                  Contact
                </Link>

              </div>

            </div>

          </div>

          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/5 pt-6 text-[10px] text-gray-600 sm:flex-row">

            <span>
              © {new Date().getFullYear()} ICON Electrical Engineering.
              All rights reserved.
            </span>

            <span>
              Monday – Saturday · 8:00 AM – 6:00 PM · 24/7 Emergency
            </span>

          </div>

        </div>

      </footer>

    </main>
  );
}

