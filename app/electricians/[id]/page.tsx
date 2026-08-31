"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type ElectricianProfile = {
id: string;
business_name: string | null;
professional_title: string | null;
years_experience: number | null;
specialties: string[] | null;
service_areas: string[] | null;
hourly_rate: number | null;
availability_status: string | null;
rating: number | null;
review_count: number | null;
completed_jobs: number | null;
is_verified: boolean | null;
};

export default function ElectricianProfilePage() {
const params = useParams();
const id = params?.id as string;

const supabase = createSupabaseBrowserClient();

const [profile, setProfile] =
useState<ElectricianProfile | null>(null);

const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
if (!id) return;


let mounted = true;

async function loadProfile() {
  setLoading(true);
  setError("");

  const { data, error } = await supabase
    .from("electrician_profiles")
    .select(`
      id,
      business_name,
      professional_title,
      years_experience,
      specialties,
      service_areas,
      hourly_rate,
      availability_status,
      rating,
      review_count,
      completed_jobs,
      is_verified
    `)
    .eq("id", id)
    .maybeSingle();

  if (!mounted) return;

  if (error) {
    console.error(
      "ELECTRICIAN PROFILE ERROR:",
      JSON.stringify(error, null, 2)
    );

    setError("Unable to load this electrician profile.");
    setProfile(null);
  } else if (!data) {
    setError("Electrician profile not found.");
    setProfile(null);
  } else {
    setProfile(data as ElectricianProfile);
  }

  setLoading(false);
}

loadProfile();

return () => {
  mounted = false;
};


}, [id]);

const isAvailable =
profile?.availability_status?.toLowerCase() === "available";

if (loading) {
return ( <main className="min-h-screen bg-[#050708] px-4 py-16 text-white"> <div className="mx-auto max-w-5xl animate-pulse">


      <div className="h-10 w-56 rounded-xl bg-white/10" />

      <div className="mt-8 rounded-3xl border border-white/[0.07] bg-white/[0.025] p-8">
        <div className="h-8 w-72 rounded bg-white/10" />
        <div className="mt-4 h-5 w-48 rounded bg-white/10" />

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="h-24 rounded-2xl bg-white/10" />
          <div className="h-24 rounded-2xl bg-white/10" />
          <div className="h-24 rounded-2xl bg-white/10" />
        </div>
      </div>

    </div>
  </main>
);


}

if (error || !profile) {
return ( <main className="min-h-screen bg-[#050708] px-4 py-20 text-white">


    <div className="mx-auto max-w-2xl rounded-3xl border border-red-400/20 bg-red-400/[0.05] px-6 py-16 text-center">

      <div className="text-5xl">
        ⚠️
      </div>

      <h1 className="mt-5 text-3xl font-black">
        Unable to load profile
      </h1>

      <p className="mt-3 text-slate-500">
        {error || "This electrician profile does not exist."}
      </p>

      <Link
        href="/electricians"
        className="mt-7 inline-flex rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
      >
        ← Back to Electricians
      </Link>

    </div>

  </main>
);


}

const businessName =
profile.business_name || "ICON Electrician";

const professionalTitle =
profile.professional_title || "Electrical Professional";

const years =
profile.years_experience ?? 0;

const specialties =
profile.specialties || [];

const serviceAreas =
profile.service_areas || [];

const rating =
profile.rating ?? 0;

const reviews =
profile.review_count ?? 0;

const completedJobs =
profile.completed_jobs ?? 0;

const hourlyRate =
profile.hourly_rate ?? 0;

return ( <main className="min-h-screen bg-[#050708] px-4 pb-24 pt-10 text-white sm:px-6 lg:px-8">


  <div className="mx-auto max-w-6xl">

    {/* BACK */}

    <Link
      href="/electricians"
      className="inline-flex items-center text-sm font-bold text-slate-500 transition hover:text-cyan-400"
    >
      ← Back to Electricians
    </Link>

    {/* HERO CARD */}

    <section className="relative mt-8 overflow-hidden rounded-[2rem] border border-white/[0.07] bg-white/[0.025] p-6 sm:p-10">

      <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-cyan-400/[0.06] blur-[100px]" />

      <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-emerald-400/[0.05] blur-[100px]" />

      <div className="relative">

        <div className="flex flex-col gap-7 sm:flex-row sm:items-center">

          {/* AVATAR */}

          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-3xl font-black text-black shadow-xl shadow-cyan-500/10">
            {businessName
              .slice(0, 2)
              .toUpperCase()}
          </div>

          {/* NAME */}

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-center gap-3">

              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                {businessName}
              </h1>

              {profile.is_verified && (
                <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-black text-cyan-300">
                  ✓ Verified
                </span>
              )}

            </div>

            <p className="mt-2 text-lg font-bold text-slate-400">
              {professionalTitle}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">

              <span
                className={
                  isAvailable
                    ? "font-bold text-emerald-400"
                    : "font-bold text-slate-500"
                }
              >
                ●{" "}
                {isAvailable
                  ? "Available now"
                  : profile.availability_status ||
                    "Currently offline"}
              </span>

              <span className="text-slate-600">
                •
              </span>

              <span className="text-slate-400">
                {years}+ years experience
              </span>

            </div>

          </div>

        </div>

        {/* STATS */}

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">

            <div className="text-2xl font-black text-white">
              {years}+
            </div>

            <div className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-600">
              Years Experience
            </div>

          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">

            <div className="text-2xl font-black text-white">
              {rating > 0
                ? rating.toFixed(1)
                : "New"}
            </div>

            <div className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-600">
              Rating ({reviews})
            </div>

          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">

            <div className="text-2xl font-black text-white">
              {completedJobs}
            </div>

            <div className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-600">
              Completed Jobs
            </div>

          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">

            <div className="text-2xl font-black text-cyan-300">
              ₵{hourlyRate}
            </div>

            <div className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-600">
              Hourly Rate
            </div>

          </div>

        </div>

      </div>

    </section>

    {/* CONTENT */}

    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">

      {/* LEFT */}

      <div className="space-y-6">

        {/* SPECIALTIES */}

        <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 sm:p-8">

          <h2 className="text-xl font-black">
            Specialties
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Electrical services this professional provides.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">

            {specialties.length > 0 ? (
              specialties.map((specialty) => (
                <span
                  key={specialty}
                  className="rounded-xl border border-cyan-400/10 bg-cyan-400/[0.06] px-4 py-2 text-sm font-bold text-cyan-300"
                >
                  {specialty}
                </span>
              ))
            ) : (
              <span className="text-sm text-slate-600">
                No specialties listed.
              </span>
            )}

          </div>

        </section>

        {/* SERVICE AREAS */}

        <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 sm:p-8">

          <h2 className="text-xl font-black">
            Service Areas
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Areas where this electrician provides services.
          </p>

          <div className="mt-6 grid gap-2 sm:grid-cols-2">

            {serviceAreas.length > 0 ? (
              serviceAreas.map((area) => (
                <div
                  key={area}
                  className="rounded-xl border border-white/[0.06] bg-black/20 px-4 py-3 text-sm font-bold text-slate-300"
                >
                  📍 {area}
                </div>
              ))
            ) : (
              <span className="text-sm text-slate-600">
                No service areas listed.
              </span>
            )}

          </div>

        </section>

      </div>

      {/* RIGHT */}

      <aside className="h-fit rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6">

        <div className="text-sm font-black uppercase tracking-[0.18em] text-emerald-400">
          Hire this electrician
        </div>

        <h2 className="mt-3 text-2xl font-black">
          Need electrical work?
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Contact {businessName} to discuss your electrical project,
          service requirements and pricing.
        </p>

        <Link
          href={`/contact?electrician=${profile.id}`}
          className="mt-7 block rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 py-4 text-center font-black text-black shadow-lg shadow-cyan-500/10 transition hover:-translate-y-0.5"
        >
          Request Service →
        </Link>

        <div className="mt-4 rounded-2xl border border-white/[0.06] bg-black/20 p-4">

          <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Hourly Rate
          </div>

          <div className="mt-1 text-2xl font-black">
            ₵{hourlyRate}
            <span className="ml-1 text-sm font-bold text-slate-600">
              / hour
            </span>
          </div>

        </div>

      </aside>

    </div>

  </div>

</main>


);
}
