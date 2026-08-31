
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type RequestStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "in_progress"
  | "completed"
  | "cancelled";

type ServiceRequest = {
  id: string;
  electrician_id: string | null;
  service_title: string;
  description: string | null;
  location: string | null;
  preferred_date: string | null;
  budget: number | null;
  status: string;
  created_at: string;
  updated_at: string;
};

type ElectricianProfile = {
  id: string;
  full_name: string | null;
  business_name: string | null;
  professional_title: string | null;
};

function normalizeStatus(status: string): RequestStatus {
  const value = status.toLowerCase().trim();

  if (value === "accepted") return "accepted";
  if (value === "rejected") return "rejected";
  if (value === "in_progress") return "in_progress";
  if (value === "completed") return "completed";
  if (value === "cancelled") return "cancelled";

  return "pending";
}

function getStatusLabel(status: string) {
  switch (normalizeStatus(status)) {
    case "accepted":
      return "Accepted";

    case "rejected":
      return "Rejected";

    case "in_progress":
      return "In Progress";

    case "completed":
      return "Completed";

    case "cancelled":
      return "Cancelled";

    default:
      return "Pending";
  }
}

function getStatusClasses(status: string) {
  switch (normalizeStatus(status)) {
    case "accepted":
      return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";

    case "in_progress":
      return "border-violet-400/20 bg-violet-400/10 text-violet-300";

    case "completed":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";

    case "rejected":
      return "border-red-400/20 bg-red-400/10 text-red-300";

    case "cancelled":
      return "border-slate-500/20 bg-slate-500/10 text-slate-400";

    default:
      return "border-amber-400/20 bg-amber-400/10 text-amber-300";
  }
}

function getStatusIcon(status: string) {
  switch (normalizeStatus(status)) {
    case "accepted":
      return "✓";

    case "in_progress":
      return "⚡";

    case "completed":
      return "✓";

    case "rejected":
      return "✕";

    case "cancelled":
      return "—";

    default:
      return "⏳";
  }
}

function formatDate(date: string | null) {
  if (!date) return "Not specified";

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

function formatDateTime(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleString("en-GH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatBudget(budget: number | null) {
  if (budget === null || budget === undefined) {
    return "Not specified";
  }

  return `₵${Number(budget).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getProgress(status: string) {
  switch (normalizeStatus(status)) {
    case "accepted":
      return 50;

    case "in_progress":
      return 75;

    case "completed":
      return 100;

    case "rejected":
    case "cancelled":
      return 100;

    default:
      return 25;
  }
}

function ElectricianName({
  profile,
}: {
  profile: ElectricianProfile | null;
}) {
  if (!profile) {
    return "Electrician";
  }

  return (
    <div>
      <p className="font-black text-white">
        {profile.business_name ||
          profile.full_name ||
          "ICON Electrician"}
      </p>

      {profile.professional_title && (
        <p className="mt-1 text-xs text-slate-500">
          {profile.professional_title}
        </p>
      )}
    </div>
  );
}

export default function CustomerRequestsPage() {
  const supabase = createSupabaseBrowserClient();

  const [requests, setRequests] = useState<ServiceRequest[]>([]);

  const [electricians, setElectricians] = useState<
    Record<string, ElectricianProfile>
  >({});

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState<
    "all" | RequestStatus
  >("all");

  const loadRequests = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          setError(
            "Please log in to view your service requests."
          );

          setRequests([]);

          return;
        }

        const {
          data: requestData,
          error: requestError,
        } = await supabase
          .from("service_requests")
          .select(`
            id,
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

          console.error(
            "DETAILS:",
            requestError.details
          );

          console.error(
            "HINT:",
            requestError.hint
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

        const electricianIds = Array.from(
          new Set(
            loadedRequests
              .map(
                (request) =>
                  request.electrician_id
              )
              .filter(
                (id): id is string =>
                  Boolean(id)
              )
          )
        );

        if (electricianIds.length === 0) {
          setElectricians({});

          return;
        }

        const {
          data: electricianData,
          error: electricianError,
        } = await supabase
          .from("profiles")
          .select(`
            id,
            full_name,
            business_name,
            professional_title
          `)
          .in("id", electricianIds);

        if (electricianError) {
          console.error(
            "ELECTRICIAN PROFILE QUERY ERROR:",
            electricianError
          );

          console.error(
            "MESSAGE:",
            electricianError.message
          );

          console.error(
            "CODE:",
            electricianError.code
          );

          console.error(
            "DETAILS:",
            electricianError.details
          );

          setElectricians({});

          return;
        }

        /*
         * FIX:
         * Explicitly type the Supabase profile
         * so TypeScript does not report:
         *
         * Parameter 'profile' implicitly has an 'any' type.
         */

        type SupabaseElectricianProfile = {
          id: string;
          full_name: string | null;
          business_name: string | null;
          professional_title: string | null;
        };

        const electricianMap: Record<
          string,
          ElectricianProfile
        > = {};

        (
          (electricianData || []) as SupabaseElectricianProfile[]
        ).forEach(
          (
            profile: SupabaseElectricianProfile
          ) => {
            electricianMap[profile.id] = {
              id: profile.id,
              full_name:
                profile.full_name ?? null,
              business_name:
                profile.business_name ?? null,
              professional_title:
                profile.professional_title ??
                null,
            };
          }
        );

        setElectricians(electricianMap);
      } catch (err) {
        console.error(
          "UNEXPECTED CUSTOMER REQUEST ERROR:",
          err
        );

        setError(
          "Something went wrong while loading your requests."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [supabase]
  );

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const filteredRequests =
    filter === "all"
      ? requests
      : requests.filter(
          (request) =>
            normalizeStatus(
              request.status
            ) === filter
        );

  const counts = {
    all: requests.length,

    pending: requests.filter(
      (request) =>
        normalizeStatus(
          request.status
        ) === "pending"
    ).length,

    accepted: requests.filter(
      (request) =>
        normalizeStatus(
          request.status
        ) === "accepted"
    ).length,

    in_progress: requests.filter(
      (request) =>
        normalizeStatus(
          request.status
        ) === "in_progress"
    ).length,

    completed: requests.filter(
      (request) =>
        normalizeStatus(
          request.status
        ) === "completed"
    ).length,
  };

  return (
    <main className="min-h-screen bg-[#050708] px-4 py-10 text-white sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>

            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.05] px-4 py-2 text-sm font-bold text-cyan-300">

              <span className="h-2 w-2 rounded-full bg-cyan-400" />

              My Service Requests

            </div>

            <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
              Track your electrical work.
            </h1>

            <p className="mt-3 max-w-2xl text-slate-500">
              Follow every service request from submission
              to completion.
            </p>

          </div>

          <div className="flex gap-3">

            <button
              type="button"
              onClick={() =>
                loadRequests(true)
              }
              disabled={refreshing}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-400/30 hover:bg-cyan-400/[0.05] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {refreshing
                ? "Refreshing..."
                : "↻ Refresh"}
            </button>

            <Link
              href="/electricians"
              className="rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-3 text-sm font-black text-black transition hover:-translate-y-0.5"
            >
              Find Electrician
            </Link>

          </div>

        </div>

        {/* SUMMARY */}

        {!loading && !error && (
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">

            {[
              [
                "all",
                "All Requests",
                counts.all,
              ],
              [
                "pending",
                "Pending",
                counts.pending,
              ],
              [
                "accepted",
                "Accepted",
                counts.accepted,
              ],
              [
                "in_progress",
                "In Progress",
                counts.in_progress,
              ],
              [
                "completed",
                "Completed",
                counts.completed,
              ],
            ].map(
              ([value, label, count]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() =>
                    setFilter(
                      value as
                        | "all"
                        | RequestStatus
                    )
                  }
                  className={`rounded-2xl border p-5 text-left transition ${
                    filter === value
                      ? "border-cyan-400/30 bg-cyan-400/[0.07]"
                      : "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.12]"
                  }`}
                >

                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    {label}
                  </p>

                  <p className="mt-2 text-3xl font-black">
                    {count}
                  </p>

                </button>
              )
            )}

          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="mt-10 space-y-5">

            {[1, 2, 3].map(
              (item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6"
                >

                  <div className="h-6 w-48 rounded bg-white/10" />

                  <div className="mt-4 h-4 w-72 rounded bg-white/10" />

                  <div className="mt-8 h-24 rounded-2xl bg-white/10" />

                </div>
              )
            )}

          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="mt-10 rounded-3xl border border-red-400/20 bg-red-400/[0.05] px-6 py-16 text-center">

            <div className="text-5xl">
              ⚠️
            </div>

            <h2 className="mt-5 text-2xl font-black">
              Unable to load requests
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() =>
                loadRequests(true)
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
            <div className="mt-10 rounded-3xl border border-white/[0.07] bg-white/[0.025] px-6 py-20 text-center">

              <div className="text-5xl">
                ⚡
              </div>

              <h2 className="mt-5 text-2xl font-black">

                {requests.length === 0
                  ? "No service requests yet"
                  : "No requests in this category"}

              </h2>

              <p className="mx-auto mt-3 max-w-xl text-slate-500">

                {requests.length === 0
                  ? "When you request an electrician, your service request will appear here."
                  : "Try selecting another request status."}

              </p>

              {requests.length === 0 && (
                <Link
                  href="/electricians"
                  className="mt-7 inline-flex rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
                >
                  Find an Electrician
                </Link>
              )}

            </div>
          )}

        {/* REQUESTS */}

        {!loading &&
          !error &&
          filteredRequests.length > 0 && (
            <div className="mt-10 space-y-6">

              {filteredRequests.map(
                (request) => {

                  const status =
                    normalizeStatus(
                      request.status
                    );

                  const progress =
                    getProgress(
                      request.status
                    );

                  const electrician =
                    request.electrician_id
                      ? electricians[
                          request.electrician_id
                        ] || null
                      : null;

                  return (
                    <article
                      key={request.id}
                      className="overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.025]"
                    >

                      {/* TOP */}

                      <div className="border-b border-white/[0.06] p-6 sm:p-7">

                        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">

                          <div>

                            <div className="flex flex-wrap items-center gap-3">

                              <h2 className="text-2xl font-black">
                                {request.service_title}
                              </h2>

                              <span
                                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-black ${getStatusClasses(
                                  request.status
                                )}`}
                              >

                                <span>
                                  {getStatusIcon(
                                    request.status
                                  )}
                                </span>

                                {getStatusLabel(
                                  request.status
                                )}

                              </span>

                            </div>

                            <p className="mt-2 text-sm text-slate-600">
                              Request #
                              {request.id.slice(
                                0,
                                8
                              )}
                            </p>

                          </div>

                          <div className="text-left lg:text-right">

                            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                              Budget
                            </p>

                            <p className="mt-1 text-xl font-black text-white">
                              {formatBudget(
                                request.budget
                              )}
                            </p>

                          </div>

                        </div>

                      </div>

                      {/* PROGRESS */}

                      <div className="px-6 pt-6 sm:px-7">

                        <div className="flex items-center justify-between text-xs font-bold">

                          <span className="text-slate-500">
                            Request progress
                          </span>

                          <span className="text-cyan-400">

                            {status === "completed"
                              ? "Completed"
                              : status ===
                                "in_progress"
                              ? "Work in progress"
                              : status ===
                                "accepted"
                              ? "Accepted by electrician"
                              : status ===
                                "rejected"
                              ? "Request rejected"
                              : "Waiting for response"}

                          </span>

                        </div>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">

                          <div
                            className={`h-full rounded-full transition-all duration-700 ${
                              status ===
                              "rejected"
                                ? "bg-red-400"
                                : status ===
                                  "completed"
                                ? "bg-emerald-400"
                                : "bg-gradient-to-r from-cyan-400 to-emerald-400"
                            }`}
                            style={{
                              width: `${progress}%`,
                            }}
                          />

                        </div>

                        <div className="mt-3 grid grid-cols-4 text-[10px] font-bold text-slate-700">

                          <span>
                            Submitted
                          </span>

                          <span className="text-center">
                            Accepted
                          </span>

                          <span className="text-center">
                            In Progress
                          </span>

                          <span className="text-right">
                            Completed
                          </span>

                        </div>

                      </div>

                      {/* DETAILS */}

                      <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-7 lg:grid-cols-4">

                        <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">

                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                            Location
                          </p>

                          <p className="mt-2 font-bold text-slate-300">
                            📍{" "}
                            {request.location ||
                              "Not specified"}
                          </p>

                        </div>

                        <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">

                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                            Preferred Date
                          </p>

                          <p className="mt-2 font-bold text-slate-300">
                            📅{" "}
                            {formatDate(
                              request.preferred_date
                            )}
                          </p>

                        </div>

                        <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">

                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                            Submitted
                          </p>

                          <p className="mt-2 font-bold text-slate-300">
                            {formatDateTime(
                              request.created_at
                            )}
                          </p>

                        </div>

                        <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">

                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                            Last Updated
                          </p>

                          <p className="mt-2 font-bold text-slate-300">
                            {formatDateTime(
                              request.updated_at
                            )}
                          </p>

                        </div>

                      </div>

                      {/* DESCRIPTION */}

                      {request.description && (
                        <div className="px-6 pb-6 sm:px-7">

                          <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-5">

                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                              Description
                            </p>

                            <p className="mt-2 leading-7 text-slate-400">
                              {request.description}
                            </p>

                          </div>

                        </div>
                      )}

                      {/* ELECTRICIAN */}

                      <div className="border-t border-white/[0.06] p-6 sm:p-7">

                        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                          <div>

                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                              Assigned Electrician
                            </p>

                            <div className="mt-3">

                              <ElectricianName
                                profile={
                                  electrician
                                }
                              />

                            </div>

                          </div>

                          {request.electrician_id && (
                            <Link
                              href={`/electricians/${request.electrician_id}`}
                              className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-center text-sm font-bold text-white transition hover:border-cyan-400/30 hover:bg-cyan-400/[0.06] hover:text-cyan-300"
                            >
                              View Electrician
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

      </div>
    </main>
  );
}

