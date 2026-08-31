"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";
import NotificationBell from "@/components/NotificationBell";

type ServiceRequest = {
  id: string;
  customer_id: string;
  electrician_id: string;
  service_title: string;
  description: string | null;
  location: string | null;
  preferred_date: string | null;
  budget: number | null;
  status: string | null;
  created_at: string;
  updated_at: string;
};

type CustomerProfile = {
  full_name: string | null;
};

type ElectricianProfile = {
  id: string;
  full_name: string | null;
  business_name: string | null;
  professional_title: string | null;
  avatar_url: string | null;
};

type ElectricianProfileRow = {
  id: string;
  full_name: string | null;
  business_name: string | null;
  professional_title: string | null;
  avatar_url: string | null;
};

function getStatusStyle(status: string | null) {
  switch (status?.toLowerCase()) {
    case "pending":
      return "border-yellow-400/20 bg-yellow-400/10 text-yellow-300";

    case "accepted":
      return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";

    case "started":
    case "in_progress":
    case "ongoing":
      return "border-blue-400/20 bg-blue-400/10 text-blue-300";

    case "completed":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";

    case "cancelled":
    case "rejected":
      return "border-red-400/20 bg-red-400/10 text-red-300";

    default:
      return "border-white/10 bg-white/5 text-slate-400";
  }
}

function formatStatus(status: string | null) {
  if (!status) {
    return "Unknown";
  }

  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(date: string | null) {
  if (!date) {
    return "Not specified";
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-GH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatMoney(amount: number | null) {
  if (amount === null || amount === undefined) {
    return "Not specified";
  }

  return `₵${Number(amount).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function DashboardPage() {
  const supabase = createSupabaseBrowserClient();

  const [requests, setRequests] = useState<ServiceRequest[]>([]);

  const [electricians, setElectricians] = useState<
    Record<string, ElectricianProfile>
  >({});

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [userName, setUserName] = useState("Customer");
  const [filter, setFilter] = useState("all");

  async function loadRequests(showRefresh = false) {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      /*
       * =========================================
       * CHECK AUTHENTICATED USER
       * =========================================
       */

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        console.error(
          "CUSTOMER AUTH ERROR:",
          userError
        );

        setError(
          "Unable to verify your account."
        );

        setRequests([]);

        return;
      }

      if (!user) {
        setError(
          "Please log in to view your service requests."
        );

        setRequests([]);

        return;
      }

      /*
       * =========================================
       * CUSTOMER PROFILE
       * =========================================
       */

      const {
        data: profileData,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        console.error(
          "CUSTOMER PROFILE ERROR:",
          profileError
        );
      }

      const profile =
        profileData as CustomerProfile | null;

      if (profile?.full_name) {
        setUserName(profile.full_name);
      }

      /*
       * =========================================
       * SERVICE REQUESTS
       * =========================================
       */

      const {
        data: requestData,
        error: requestError,
      } = await supabase
        .from("service_requests")
        .select(`
          id,
          customer_id,
          electrician_id,
          service_title,
          description,
          location,
          preferred_date,
          budget,
          status,
          created_at,
          updated_at
        `)
        .eq("customer_id", user.id)
        .order("created_at", {
          ascending: false,
        });

      if (requestError) {
        console.error(
          "CUSTOMER REQUESTS ERROR:",
          requestError
        );

        console.error(
          "MESSAGE:",
          requestError.message
        );

        console.error(
          "CODE:",
          requestError.code
        );

        setError(
          requestError.message ||
            "Unable to load your service requests."
        );

        setRequests([]);

        return;
      }

      const loadedRequests =
        (requestData || []) as ServiceRequest[];

      setRequests(loadedRequests);

      /*
       * =========================================
       * LOAD ELECTRICIAN PROFILES
       * =========================================
       */

      const electricianIds = Array.from(
        new Set(
          loadedRequests
            .map(
              (request) =>
                request.electrician_id
            )
            .filter(Boolean)
        )
      );

      if (electricianIds.length > 0) {
        const {
          data: electricianData,
          error: electricianError,
        } = await supabase
          .from("profiles")
          .select(`
            id,
            full_name,
            business_name,
            professional_title,
            avatar_url
          `)
          .in("id", electricianIds);

        if (electricianError) {
          console.error(
            "ELECTRICIAN PROFILE LOOKUP ERROR:",
            electricianError
          );
        } else {
          const profileMap: Record<
            string,
            ElectricianProfile
          > = {};

          /*
           * IMPORTANT:
           * Explicit type added here.
           * This fixes:
           *
           * Parameter 'profile' implicitly
           * has an 'any' type.
           */

          const typedElectricianData =
            (electricianData || []) as ElectricianProfileRow[];

          typedElectricianData.forEach(
            (profile: ElectricianProfileRow) => {
              profileMap[profile.id] = {
                id: profile.id,

                full_name:
                  profile.full_name ?? null,

                business_name:
                  profile.business_name ?? null,

                professional_title:
                  profile.professional_title ??
                  null,

                avatar_url:
                  profile.avatar_url ?? null,
              };
            }
          );

          setElectricians(profileMap);
        }
      } else {
        setElectricians({});
      }
    } catch (err) {
      console.error(
        "CUSTOMER DASHBOARD ERROR:",
        err
      );

      setError(
        "Something went wrong while loading your requests."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  /*
   * =========================================
   * INITIAL LOAD
   * =========================================
   */

  useEffect(() => {
    loadRequests();
  }, []);

  /*
   * =========================================
   * FILTER REQUESTS
   * =========================================
   */

  const filteredRequests = useMemo(() => {
    if (filter === "all") {
      return requests;
    }

    if (filter === "active") {
      return requests.filter((request) =>
        [
          "accepted",
          "started",
          "in_progress",
          "ongoing",
        ].includes(
          request.status?.toLowerCase() || ""
        )
      );
    }

    return requests.filter(
      (request) =>
        request.status?.toLowerCase() ===
        filter.toLowerCase()
    );
  }, [requests, filter]);

  /*
   * =========================================
   * COUNTERS
   * =========================================
   */

  const pendingCount = requests.filter(
    (request) =>
      request.status?.toLowerCase() ===
      "pending"
  ).length;

  const activeCount = requests.filter((request) =>
    [
      "accepted",
      "started",
      "in_progress",
      "ongoing",
    ].includes(
      request.status?.toLowerCase() || ""
    )
  ).length;

  const completedCount = requests.filter(
    (request) =>
      request.status?.toLowerCase() ===
      "completed"
  ).length;

  /*
   * =========================================
   * PAGE
   * =========================================
   */

  return (
    <main className="min-h-screen bg-[#050708] px-4 pb-20 pt-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-400">
              Customer Dashboard
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
              Welcome back, {userName}
            </h1>

            <p className="mt-3 text-slate-500">
              Manage your electrical service requests
              and track your jobs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            {/* NOTIFICATION */}

            <NotificationBell />

            {/* REFRESH */}

            <button
              type="button"
              onClick={() =>
                loadRequests(true)
              }
              disabled={refreshing}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-400/30 hover:bg-cyan-400/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {refreshing
                ? "Refreshing..."
                : "↻ Refresh"}
            </button>

            {/* FIND ELECTRICIAN */}

            <Link
              href="/electricians"
              className="rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-3 text-sm font-black text-black transition hover:-translate-y-0.5"
            >
              Find Electrician
            </Link>

          </div>
        </div>

        {/* STATS */}

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {/* TOTAL */}

          <div className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6">
            <p className="text-sm font-bold text-slate-500">
              Total Requests
            </p>

            <p className="mt-3 text-4xl font-black">
              {requests.length}
            </p>
          </div>

          {/* PENDING */}

          <div className="rounded-3xl border border-yellow-400/10 bg-yellow-400/[0.025] p-6">
            <p className="text-sm font-bold text-slate-500">
              Pending
            </p>

            <p className="mt-3 text-4xl font-black text-yellow-300">
              {pendingCount}
            </p>
          </div>

          {/* ACTIVE */}

          <div className="rounded-3xl border border-cyan-400/10 bg-cyan-400/[0.025] p-6">
            <p className="text-sm font-bold text-slate-500">
              Active Jobs
            </p>

            <p className="mt-3 text-4xl font-black text-cyan-300">
              {activeCount}
            </p>
          </div>

          {/* COMPLETED */}

          <div className="rounded-3xl border border-emerald-400/10 bg-emerald-400/[0.025] p-6">
            <p className="text-sm font-bold text-slate-500">
              Completed
            </p>

            <p className="mt-3 text-4xl font-black text-emerald-300">
              {completedCount}
            </p>
          </div>

        </div>

        {/* REQUESTS */}

        <section className="mt-12">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <h2 className="text-2xl font-black">
                My Service Requests
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track every electrical job you have requested.
              </p>
            </div>

            {/* FILTERS */}

            <div className="flex flex-wrap gap-2">

              {[
                ["all", "All"],
                ["pending", "Pending"],
                ["accepted", "Accepted"],
                ["active", "Active"],
                ["completed", "Completed"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() =>
                    setFilter(value)
                  }
                  className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    filter === value
                      ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-300"
                      : "border-white/[0.07] bg-white/[0.02] text-slate-500 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}

            </div>
          </div>

          {/* LOADING */}

          {loading && (
            <div className="mt-6 space-y-4">

              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6"
                >
                  <div className="h-6 w-56 rounded bg-white/10" />

                  <div className="mt-4 h-4 w-80 rounded bg-white/10" />

                  <div className="mt-6 grid gap-3 sm:grid-cols-4">
                    <div className="h-20 rounded-2xl bg-white/10" />
                    <div className="h-20 rounded-2xl bg-white/10" />
                    <div className="h-20 rounded-2xl bg-white/10" />
                    <div className="h-20 rounded-2xl bg-white/10" />
                  </div>
                </div>
              ))}

            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="mt-6 rounded-3xl border border-red-400/20 bg-red-400/[0.05] px-6 py-16 text-center">

              <div className="text-5xl">
                ⚠️
              </div>

              <h3 className="mt-5 text-2xl font-black">
                Unable to load requests
              </h3>

              <p className="mx-auto mt-3 max-w-xl text-sm text-slate-500">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  loadRequests()
                }
                className="mt-7 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
              >
                Try Again
              </button>

            </div>
          )}

          {/* EMPTY */}

          {!loading &&
            !error &&
            filteredRequests.length === 0 && (
              <div className="mt-6 rounded-3xl border border-white/[0.07] bg-white/[0.025] px-6 py-20 text-center">

                <div className="text-5xl">
                  ⚡
                </div>

                <h3 className="mt-5 text-2xl font-black">
                  No service requests
                </h3>

                <p className="mt-2 text-slate-500">
                  {requests.length === 0
                    ? "You have not submitted a service request yet."
                    : "You have no requests matching this filter."}
                </p>

                <Link
                  href="/electricians"
                  className="mt-7 inline-flex rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
                >
                  Find an Electrician
                </Link>

              </div>
            )}

          {/* REQUEST CARDS */}

          {!loading &&
            !error &&
            filteredRequests.length > 0 && (
              <div className="mt-6 space-y-4">

                {filteredRequests.map(
                  (request) => {

                    const electrician =
                      electricians[
                        request.electrician_id
                      ];

                    const electricianName =
                      electrician?.business_name ||
                      electrician?.full_name ||
                      "ICON Electrician";

                    const isActive = [
                      "accepted",
                      "started",
                      "in_progress",
                      "ongoing",
                    ].includes(
                      request.status?.toLowerCase() || ""
                    );

                    const isCompleted =
                      request.status?.toLowerCase() ===
                      "completed";

                    return (
                      <article
                        key={request.id}
                        className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 transition hover:border-cyan-400/20 sm:p-6"
                      >

                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                          {/* REQUEST INFORMATION */}

                          <div className="min-w-0 flex-1">

                            <div className="flex flex-wrap items-center gap-3">

                              <h3 className="text-xl font-black">
                                {request.service_title}
                              </h3>

                              <span
                                className={`rounded-full border px-3 py-1 text-xs font-black ${getStatusStyle(
                                  request.status
                                )}`}
                              >
                                {formatStatus(
                                  request.status
                                )}
                              </span>

                            </div>

                            <p className="mt-2 text-xs text-slate-600">
                              Request ID: {request.id}
                            </p>

                            {request.description && (
                              <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-400">
                                {request.description}
                              </p>
                            )}

                            {/* DETAILS */}

                            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

                              {/* ELECTRICIAN */}

                              <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">

                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                                  Electrician
                                </p>

                                <p className="mt-1 truncate text-sm font-bold text-white">
                                  {electricianName}
                                </p>

                                {electrician?.professional_title && (
                                  <p className="mt-1 truncate text-xs text-slate-600">
                                    {electrician.professional_title}
                                  </p>
                                )}

                              </div>

                              {/* LOCATION */}

                              <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">

                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                                  Location
                                </p>

                                <p className="mt-1 truncate text-sm font-bold text-white">
                                  {request.location ||
                                    "Not specified"}
                                </p>

                              </div>

                              {/* DATE */}

                              <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">

                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                                  Preferred Date
                                </p>

                                <p className="mt-1 text-sm font-bold text-white">
                                  {formatDate(
                                    request.preferred_date
                                  )}
                                </p>

                              </div>

                              {/* BUDGET */}

                              <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">

                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                                  Budget
                                </p>

                                <p className="mt-1 text-sm font-black text-emerald-300">
                                  {formatMoney(
                                    request.budget
                                  )}
                                </p>

                              </div>

                            </div>

                            <p className="mt-4 text-xs text-slate-600">
                              Requested{" "}
                              {formatDate(
                                request.created_at
                              )}
                            </p>

                          </div>

                          {/* ACTIONS */}

                          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">

                            {/* VIEW ELECTRICIAN */}

                            {request.electrician_id && (
                              <Link
                                href={`/electricians/${request.electrician_id}`}
                                className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-center text-sm font-bold text-white transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
                              >
                                View Electrician
                              </Link>
                            )}

                            {/* ACTIVE JOB */}

                            {isActive && (
                              <Link
                                href={`/job/${request.id}`}
                                className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-3 text-center text-sm font-black text-black transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-400/10"
                              >
                                View Active Job
                              </Link>
                            )}

                            {/* COMPLETED JOB */}

                            {isCompleted && (
                              <Link
                                href={`/job/${request.id}`}
                                className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-5 py-3 text-center text-sm font-bold text-emerald-300 transition hover:bg-emerald-400/15"
                              >
                                ✓ View Completed Job
                              </Link>
                            )}

                          </div>

                        </div>

                      </article>
                    );
                  }
                )}

              </div>
            )}

        </section>

      </div>
    </main>
  );
}