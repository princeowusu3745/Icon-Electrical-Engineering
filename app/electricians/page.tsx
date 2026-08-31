
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: "customer" | "electrician" | "seller";
  is_active: boolean | null;
  avatar_url: string | null;
  city: string | null;
  area: string | null;
  bio: string | null;
};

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

type Electrician = Profile & ElectricianProfile;

function getDisplayName(electrician: Electrician) {
  return (
    electrician.business_name ||
    electrician.full_name ||
    "ICON Electrician"
  );
}

function getLocation(electrician: Electrician) {
  if (electrician.area && electrician.city) {
    return `${electrician.area}, ${electrician.city}`;
  }

  if (electrician.city) {
    return electrician.city;
  }

  if (electrician.area) {
    return electrician.area;
  }

  if (
    electrician.service_areas &&
    electrician.service_areas.length > 0
  ) {
    return electrician.service_areas[0];
  }

  return "Ghana";
}

function getSpecialty(electrician: Electrician) {
  if (electrician.professional_title) {
    return electrician.professional_title;
  }

  if (
    electrician.specialties &&
    electrician.specialties.length > 0
  ) {
    return electrician.specialties[0];
  }

  return "Electrical Services";
}

function getInitials(electrician: Electrician) {
  const name = getDisplayName(electrician);

  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return name.slice(0, 2).toUpperCase();
}

function isAvailable(electrician: Electrician) {
  const status =
    electrician.availability_status?.toLowerCase();

  return status === "available" || status === "online";
}

function ProfileImage({
  electrician,
}: {
  electrician: Electrician;
}) {
  return (
    <div className="relative h-16 w-16 shrink-0">
      <div className="h-16 w-16 overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400">
        {electrician.avatar_url ? (
          <img
            src={electrician.avatar_url}
            alt={getDisplayName(electrician)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-lg font-black text-black">
            {getInitials(electrician)}
          </div>
        )}
      </div>

      <span
        className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-[#050708] ${
          isAvailable(electrician)
            ? "bg-emerald-400"
            : "bg-slate-600"
        }`}
      />
    </div>
  );
}

export default function ElectriciansPage() {
  const supabase = createSupabaseBrowserClient();

  const [electricians, setElectricians] = useState<Electrician[]>(
    []
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadElectricians() {
      setLoading(true);
      setError("");

      try {
        /*
         * ======================================================
         * STEP 1
         * Load active electrician accounts.
         * ======================================================
         */

        const {
          data: profiles,
          error: profilesError,
        } = await supabase
          .from("profiles")
          .select(`
            id,
            full_name,
            email,
            role,
            is_active,
            avatar_url,
            city,
            area,
            bio
          `)
          .eq("role", "electrician")
          .eq("is_active", true);

        if (profilesError) {
          console.error(
            "PROFILES ERROR:",
            profilesError
          );

          if (mounted) {
            setError(
              "Unable to load electrician accounts."
            );
          }

          return;
        }

        /*
         * Explicitly tell TypeScript what a profile row looks like.
         * This prevents implicit-any errors when mapping profiles.
         */

        const profileRows =
          (profiles || []) as Profile[];

        /*
         * ======================================================
         * STEP 2
         * Load professional electrician information.
         * ======================================================
         */

        const {
          data: professionalProfiles,
          error: professionalError,
        } = await supabase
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
          `);

        if (professionalError) {
          console.error(
            "ELECTRICIAN PROFILES ERROR:",
            professionalError
          );

          if (mounted) {
            setError(
              "Unable to load electrician professional profiles."
            );
          }

          return;
        }

        /*
         * Explicit professional profile type.
         */

        const professionalRows =
          (professionalProfiles || []) as ElectricianProfile[];

        /*
         * ======================================================
         * STEP 3
         * Create a lookup map for professional profiles.
         * ======================================================
         */

        const professionalMap = new Map<
          string,
          ElectricianProfile
        >(
          professionalRows.map(
            (
              profile: ElectricianProfile
            ): [string, ElectricianProfile] => [
              profile.id,
              profile,
            ]
          )
        );

        /*
         * ======================================================
         * STEP 4
         * Merge profiles + electrician_profiles.
         * ======================================================
         */

        const merged: Electrician[] = profileRows
          .map(
            (
              profile: Profile
            ): Electrician | null => {
              const professional =
                professionalMap.get(profile.id);

              if (!professional) {
                return null;
              }

              return {
                ...profile,
                ...professional,
              };
            }
          )
          .filter(
            (
              profile: Electrician | null
            ): profile is Electrician =>
              profile !== null
          );

        if (mounted) {
          setElectricians(merged);
        }
      } catch (err) {
        console.error(
          "UNEXPECTED ELECTRICIANS ERROR:",
          err
        );

        if (mounted) {
          setError(
            "Something went wrong while loading electricians."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadElectricians();

    return () => {
      mounted = false;
    };
  }, [supabase]);

  /*
   * ==========================================================
   * FILTER ELECTRICIANS
   * ==========================================================
   */

  const filteredElectricians = useMemo(() => {
    const query = search.toLowerCase().trim();

    return electricians.filter(
      (electrician: Electrician) => {
        const name =
          getDisplayName(electrician).toLowerCase();

        const location =
          getLocation(electrician).toLowerCase();

        const specialty =
          getSpecialty(electrician).toLowerCase();

        const specialties =
          electrician.specialties
            ?.join(" ")
            .toLowerCase() || "";

        const serviceAreas =
          electrician.service_areas
            ?.join(" ")
            .toLowerCase() || "";

        const matchesSearch =
          !query ||
          name.includes(query) ||
          location.includes(query) ||
          specialty.includes(query) ||
          specialties.includes(query) ||
          serviceAreas.includes(query);

        const matchesAvailability =
          !availableOnly ||
          isAvailable(electrician);

        return (
          matchesSearch &&
          matchesAvailability
        );
      }
    );
  }, [
    electricians,
    search,
    availableOnly,
  ]);

  /*
   * ==========================================================
   * PAGE
   * ==========================================================
   */

  return (
    <main className="min-h-screen bg-[#050708] pt-8 text-white">

      {/* HERO */}

      <section className="relative overflow-hidden px-4 pb-10 pt-14 sm:px-6 lg:px-8">

        <div className="pointer-events-none absolute left-[-10%] top-0 h-96 w-96 rounded-full bg-cyan-400/10 blur-[140px]" />

        <div className="pointer-events-none absolute right-[-10%] top-20 h-96 w-96 rounded-full bg-emerald-400/10 blur-[140px]" />

        <div className="relative mx-auto max-w-7xl">

          <div className="max-w-3xl">

            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.05] px-4 py-2 text-sm font-bold text-emerald-300">

              <span className="h-2 w-2 rounded-full bg-emerald-400" />

              Professional Electricians

            </div>

            <h1 className="mt-6 text-5xl font-black leading-[1.05] tracking-[-0.04em] sm:text-6xl">

              Find the right

              <span className="block bg-gradient-to-r from-cyan-300 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                electrician for you.
              </span>

            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-400">
              Search trusted electrical professionals by location,
              specialization and availability.
            </p>

          </div>

          {/* SEARCH */}

          <div className="mt-10 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-3 shadow-2xl shadow-black/20">

            <div className="flex flex-col gap-3 lg:flex-row">

              <div className="relative flex-1">

                <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-xl">
                  🔎
                </span>

                <input
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  placeholder="Search electrician, location or service..."
                  className="h-14 w-full rounded-2xl border border-white/[0.07] bg-black/30 pl-14 pr-5 text-base text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/40"
                />

              </div>

              <button
                type="button"
                onClick={() =>
                  setAvailableOnly(
                    (value) => !value
                  )
                }
                className={`h-14 rounded-2xl border px-6 font-bold transition ${
                  availableOnly
                    ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                    : "border-white/[0.07] bg-black/20 text-slate-400 hover:border-cyan-400/30 hover:bg-cyan-400/5 hover:text-cyan-300"
                }`}
              >
                <span className="mr-2">
                  ●
                </span>

                Available Now
              </button>

            </div>

          </div>

        </div>

      </section>

      {/* RESULTS */}

      <section className="px-4 py-12 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-7xl">

          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

            <div>

              <h2 className="text-2xl font-black">
                Electricians near you
              </h2>

              <p className="mt-1 text-sm text-slate-500">

                {loading
                  ? "Loading electricians..."
                  : `${filteredElectricians.length} professionals found`}

              </p>

            </div>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setAvailableOnly(false);
              }}
              className="text-left text-sm font-bold text-cyan-400 transition hover:text-emerald-400"
            >
              Clear filters
            </button>

          </div>

          {/* LOADING */}

          {loading && (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

              {[1, 2, 3, 4, 5, 6].map(
                (item: number) => (
                  <div
                    key={item}
                    className="animate-pulse rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6"
                  >

                    <div className="flex gap-4">

                      <div className="h-16 w-16 rounded-2xl bg-white/10" />

                      <div className="flex-1 space-y-3">

                        <div className="h-5 w-40 rounded bg-white/10" />

                        <div className="h-4 w-28 rounded bg-white/10" />

                      </div>

                    </div>

                    <div className="mt-6 h-9 w-36 rounded-lg bg-white/10" />

                    <div className="mt-6 h-20 rounded-2xl bg-white/10" />

                    <div className="mt-6 h-12 rounded-xl bg-white/10" />

                  </div>
                )
              )}

            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="rounded-3xl border border-red-400/20 bg-red-400/[0.05] px-6 py-16 text-center">

              <div className="text-5xl">
                ⚠️
              </div>

              <h3 className="mt-5 text-2xl font-black">
                Unable to load electricians
              </h3>

              <p className="mx-auto mt-3 max-w-xl text-slate-500">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  window.location.reload()
                }
                className="mt-7 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
              >
                Try Again
              </button>

            </div>
          )}

          {/* NO RESULTS */}

          {!loading &&
            !error &&
            filteredElectricians.length === 0 && (
              <div className="rounded-3xl border border-white/[0.07] bg-white/[0.025] px-6 py-20 text-center">

                <div className="text-5xl">
                  ⚡
                </div>

                <h3 className="mt-5 text-2xl font-black">
                  No electricians found
                </h3>

                <p className="mt-2 text-slate-500">
                  Try changing your search or availability filter.
                </p>

              </div>
            )}

          {/* ELECTRICIANS */}

          {!loading &&
            !error &&
            filteredElectricians.length > 0 && (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

                {filteredElectricians.map(
                  (
                    electrician: Electrician
                  ) => {

                    const name =
                      getDisplayName(
                        electrician
                      );

                    const location =
                      getLocation(
                        electrician
                      );

                    const specialty =
                      getSpecialty(
                        electrician
                      );

                    const available =
                      isAvailable(
                        electrician
                      );

                    return (
                      <article
                        key={electrician.id}
                        className="group relative overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/20 hover:bg-white/[0.04]"
                      >

                        <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-cyan-400/[0.035] blur-3xl" />

                        <div className="relative">

                          {/* PROFILE */}

                          <div className="flex items-start gap-4">

                            <ProfileImage
                              electrician={
                                electrician
                              }
                            />

                            <div className="min-w-0 flex-1">

                              <div className="flex items-center gap-2">

                                <h3 className="truncate text-lg font-black">
                                  {name}
                                </h3>

                                {electrician.is_verified && (
                                  <span
                                    title="Verified ICON Electrician"
                                    className="shrink-0 text-sm text-cyan-400"
                                  >
                                    ✓
                                  </span>
                                )}

                              </div>

                              <p className="mt-1 text-sm text-slate-500">
                                📍 {location}
                              </p>

                            </div>

                          </div>

                          {/* SPECIALTY */}

                          <div className="mt-6">

                            <span className="inline-flex rounded-lg border border-cyan-400/10 bg-cyan-400/[0.06] px-3 py-1.5 text-xs font-bold text-cyan-300">
                              {specialty}
                            </span>

                          </div>

                          {/* STATS */}

                          <div className="mt-6 grid grid-cols-3 divide-x divide-white/[0.07] rounded-2xl border border-white/[0.05] bg-black/20 py-4">

                            <div className="text-center">

                              <div className="font-black text-white">
                                {electrician.years_experience !== null
                                  ? `${electrician.years_experience}+`
                                  : "—"}
                              </div>

                              <div className="mt-1 text-[11px] text-slate-600">
                                Years
                              </div>

                            </div>

                            <div className="text-center">

                              <div className="font-black text-white">
                                {electrician.specialties?.length || 0}
                              </div>

                              <div className="mt-1 text-[11px] text-slate-600">
                                Skills
                              </div>

                            </div>

                            <div className="text-center">

                              <div className="font-black text-white">
                                {electrician.service_areas?.length || 0}
                              </div>

                              <div className="mt-1 text-[11px] text-slate-600">
                                Areas
                              </div>

                            </div>

                          </div>

                          {/* RATING / PRICE */}

                          <div className="mt-5 flex items-center justify-between">

                            <div className="text-sm">

                              <span className="text-yellow-400">
                                ★
                              </span>{" "}

                              <span className="font-bold text-white">
                                {electrician.rating
                                  ? electrician.rating.toFixed(1)
                                  : "New"}
                              </span>

                              {electrician.review_count !== null &&
                                electrician.review_count > 0 && (
                                  <span className="text-slate-600">
                                    {" "}
                                    ({electrician.review_count})
                                  </span>
                                )}

                            </div>

                            {electrician.hourly_rate !==
                              null && (
                              <div className="text-sm font-black text-emerald-400">
                                ₵{electrician.hourly_rate}
                                /hr
                              </div>
                            )}

                          </div>

                          {/* STATUS */}

                          <div className="mt-4 flex items-center justify-between">

                            <div
                              className={`text-sm font-bold ${
                                available
                                  ? "text-emerald-400"
                                  : "text-slate-600"
                              }`}
                            >
                              ●{" "}
                              {available
                                ? "Available now"
                                : electrician.availability_status ||
                                  "Currently offline"}
                            </div>

                            {electrician.is_verified && (
                              <span className="text-xs font-bold text-cyan-400">
                                ✓ VERIFIED
                              </span>
                            )}

                          </div>

                          {/* ACTIONS */}

                          <div className="mt-6 grid grid-cols-2 gap-3">

                            <Link
                              href={`/electricians/${electrician.id}`}
                              className="rounded-xl border border-white/[0.08] bg-white/[0.03] py-3 text-center text-sm font-bold text-white transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
                            >
                              View Profile
                            </Link>

                            <Link
                              href={`/contact?electrician=${electrician.id}`}
                              className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 py-3 text-center text-sm font-black text-black shadow-lg shadow-cyan-500/10 transition hover:-translate-y-0.5 hover:shadow-cyan-500/20"
                            >
                              Request Service
                            </Link>

                          </div>

                        </div>

                      </article>
                    );
                  }
                )}

              </div>
            )}

        </div>

      </section>

      {/* JOIN CTA */}

      <section className="px-4 pb-24 pt-8 sm:px-6 lg:px-8">

        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-white/[0.07] bg-gradient-to-r from-cyan-400/[0.06] to-emerald-400/[0.05] p-8 sm:p-12">

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">

            <div>

              <span className="text-sm font-black uppercase tracking-[0.2em] text-emerald-400">
                For electricians
              </span>

              <h2 className="mt-3 text-3xl font-black sm:text-4xl">
                Want more electrical jobs?
              </h2>

              <p className="mt-3 max-w-2xl text-slate-500">
                Create your professional profile and connect with customers
                looking for electrical services.
              </p>

            </div>

            <Link
              href="/register"
              className="shrink-0 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 text-center font-black text-black shadow-lg shadow-cyan-500/10 transition hover:-translate-y-1 hover:shadow-cyan-500/20"
            >
              Join as an Electrician →
            </Link>

          </div>

        </div>

      </section>

    </main>
  );
}

