"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";
import NotificationBell from "@/components/NotificationBell";
import { createNotification } from "@/components/notification-helper";

type ServiceRequest = {
  id: string;
  customer_id: string;
  electrician_id: string | null;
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
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
};

function formatStatus(status: string | null) {
  if (!status) return "Unknown";

  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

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

    case "rejected":
    case "cancelled":
      return "border-red-400/20 bg-red-400/10 text-red-300";

    default:
      return "border-white/10 bg-white/5 text-slate-400";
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

function formatMoney(amount: number | null) {
  if (amount === null || amount === undefined) {
    return "Not specified";
  }

  return `₵${Number(amount).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ElectricianDashboardPage() {
  const supabase = createSupabaseBrowserClient();

  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [customers, setCustomers] = useState<
    Record<string, CustomerProfile>
  >({});

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [userName, setUserName] = useState("Electrician");
  const [filter, setFilter] = useState("all");

  /*
   * ==========================================================
   * LOAD REQUESTS
   * ==========================================================
   */

  async function loadRequests(showRefresh = false) {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        console.error("ELECTRICIAN AUTH ERROR:", authError);

        setError("Unable to verify your account.");
        setRequests([]);
        return;
      }

      if (!user) {
        setError(
          "Please log in to view your electrician dashboard."
        );

        setRequests([]);
        return;
      }

      /*
       * ======================================================
       * PROFILE
       * ======================================================
       */

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle();

      if (profileError) {
        console.error(
          "ELECTRICIAN PROFILE ERROR:",
          profileError
        );
      }

      if (profile?.full_name) {
        setUserName(profile.full_name);
      }

      /*
       * ======================================================
       * SERVICE REQUESTS
       * ======================================================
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
        .eq("electrician_id", user.id)
        .order("created_at", {
          ascending: false,
        });

      if (requestError) {
        console.error(
          "ELECTRICIAN SERVICE REQUESTS ERROR:",
          requestError
        );

        console.error("MESSAGE:", requestError.message);
        console.error("CODE:", requestError.code);

        setError(
          requestError.message ||
            "Unable to load service requests."
        );

        setRequests([]);
        return;
      }

      const loadedRequests =
        (requestData || []) as ServiceRequest[];

      setRequests(loadedRequests);

      /*
       * ======================================================
       * CUSTOMER PROFILES
       * ======================================================
       */

      const customerIds = Array.from(
        new Set(
          loadedRequests
            .map((request) => request.customer_id)
            .filter(
              (id): id is string => Boolean(id)
            )
        )
      );

      if (customerIds.length > 0) {
        const {
          data: customerData,
          error: customerError,
        } = await supabase
          .from("profiles")
          .select(`
            id,
            full_name,
            email,
            avatar_url
          `)
          .in("id", customerIds);

        if (customerError) {
          console.error(
            "CUSTOMER PROFILE ERROR:",
            customerError
          );
        } else {
          const profileMap: Record<
            string,
            CustomerProfile
          > = {};

          /*
           * FIX:
           * Explicitly type the customer parameter so
           * TypeScript does not report TS7006.
           */

          (customerData || []).forEach(
            (customer: CustomerProfile) => {
              profileMap[customer.id] = {
                id: customer.id,
                full_name: customer.full_name ?? null,
                email: customer.email ?? null,
                avatar_url: customer.avatar_url ?? null,
              };
            }
          );

          setCustomers(profileMap);
        }
      } else {
        setCustomers({});
      }
    } catch (err) {
      console.error(
        "ELECTRICIAN DASHBOARD ERROR:",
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

  useEffect(() => {
    loadRequests();
  }, []);

  /*
   * ==========================================================
   * UPDATE REQUEST STATUS + NOTIFY CUSTOMER
   * ==========================================================
   */

  async function updateRequestStatus(
    requestId: string,
    newStatus: string
  ) {
    if (actionLoading) return;

    setActionLoading(requestId);
    setError("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("You must be logged in.");
        return;
      }

      const request = requests.find(
        (item) => item.id === requestId
      );

      if (!request) {
        setError("Service request could not be found.");
        return;
      }

      /*
       * Only the electrician assigned to the request
       * can update it.
       */

      const {
        data,
        error: updateError,
      } = await supabase
        .from("service_requests")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", requestId)
        .eq("electrician_id", user.id)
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
        .single();

      if (updateError) {
        console.error(
          "UPDATE REQUEST STATUS ERROR:",
          updateError
        );

        setError(
          updateError.message ||
            "Unable to update job status."
        );

        return;
      }

      if (!data) {
        setError("The request could not be updated.");
        return;
      }

      const updatedRequest =
        data as ServiceRequest;

      /*
       * Update UI immediately.
       */

      setRequests((current) =>
        current.map((item) =>
          item.id === requestId
            ? updatedRequest
            : item
        )
      );

      /*
       * ======================================================
       * CUSTOMER NOTIFICATION
       * ======================================================
       */

      const notificationMessages: Record<
        string,
        {
          title: string;
          message: string;
        }
      > = {
        accepted: {
          title: "Service Request Accepted",
          message: `Your electrician has accepted your "${request.service_title}" service request.`,
        },

        rejected: {
          title: "Service Request Rejected",
          message: `Your electrician has rejected your "${request.service_title}" service request.`,
        },

        in_progress: {
          title: "Job Started",
          message: `Your electrician has started working on your "${request.service_title}" job.`,
        },

        started: {
          title: "Job Started",
          message: `Your electrician has started working on your "${request.service_title}" job.`,
        },

        ongoing: {
          title: "Job In Progress",
          message: `Your "${request.service_title}" job is currently in progress.`,
        },

        completed: {
          title: "Job Completed",
          message: `Your electrician has completed your "${request.service_title}" job.`,
        },
      };

      const notification =
        notificationMessages[newStatus];

      if (notification) {
        const notificationResult =
          await createNotification({
            userId: request.customer_id,
            type: "service_request",
            title: notification.title,
            message: notification.message,
            link: `/job/${request.id}`,
          });

        if (!notificationResult.success) {
          console.error(
            "STATUS UPDATED BUT CUSTOMER NOTIFICATION FAILED:",
            notificationResult.error
          );
        }
      }
    } catch (err) {
      console.error(
        "STATUS UPDATE ERROR:",
        err
      );

      setError(
        "Unable to update this request."
      );
    } finally {
      setActionLoading(null);
    }
  }

  /*
   * ==========================================================
   * FILTER
   * ==========================================================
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
        filter
    );
  }, [requests, filter]);

  /*
   * ==========================================================
   * COUNTS
   * ==========================================================
   */

  const pendingCount = requests.filter(
    (request) =>
      request.status?.toLowerCase() ===
      "pending"
  ).length;

  const activeCount = requests.filter(
    (request) =>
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
   * ==========================================================
   * LOADING SCREEN
   * ==========================================================
   */

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse">
            <div className="h-4 w-48 rounded bg-white/10" />

            <div className="mt-4 h-12 w-80 rounded bg-white/10" />

            <div className="mt-3 h-5 w-96 max-w-full rounded bg-white/10" />

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-32 rounded-3xl bg-white/[0.04]"
                />
              ))}
            </div>

            <div className="mt-10 space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-72 rounded-3xl bg-white/[0.04]"
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  /*
   * ==========================================================
   * PAGE
   * ==========================================================
   */

  return (
    <main className="min-h-screen bg-[#050708] px-4 pb-20 pt-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-400">
              Electrician Dashboard
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
              Welcome back, {userName}
            </h1>

            <p className="mt-3 text-slate-500">
              Manage customer requests and your electrical jobs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <NotificationBell />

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

            <Link
              href="/messages"
              className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.05] px-5 py-3 text-sm font-bold text-cyan-300 transition hover:bg-cyan-400/10"
            >
              💬 Messages
            </Link>

            <Link
              href="/"
              className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-sm font-bold text-white"
            >
              Home
            </Link>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/[0.05] px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* STATS */}

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6">
            <p className="text-sm font-bold text-slate-500">
              Total Requests
            </p>

            <p className="mt-3 text-4xl font-black">
              {requests.length}
            </p>
          </div>

          <div className="rounded-3xl border border-yellow-400/10 bg-yellow-400/[0.025] p-6">
            <p className="text-sm font-bold text-slate-500">
              Pending
            </p>

            <p className="mt-3 text-4xl font-black text-yellow-300">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-3xl border border-cyan-400/10 bg-cyan-400/[0.025] p-6">
            <p className="text-sm font-bold text-slate-500">
              Active Jobs
            </p>

            <p className="mt-3 text-4xl font-black text-cyan-300">
              {activeCount}
            </p>
          </div>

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
                Customer Requests
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                New requests assigned to you appear here.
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

          {/* EMPTY */}

          {!error &&
            filteredRequests.length === 0 && (
              <div className="mt-6 rounded-3xl border border-white/[0.07] bg-white/[0.025] px-6 py-20 text-center">

                <div className="text-6xl">
                  ⚡
                </div>

                <h3 className="mt-5 text-2xl font-black">
                  No new jobs available
                </h3>

                <p className="mx-auto mt-2 max-w-lg text-slate-500">
                  When a customer selects you and submits
                  a service request, it will appear here.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    loadRequests(true)
                  }
                  className="mt-7 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
                >
                  Refresh Requests
                </button>

              </div>
            )}

          {/* REQUEST CARDS */}

          {!error &&
            filteredRequests.length > 0 && (
              <div className="mt-6 space-y-5">

                {filteredRequests.map(
                  (request) => {
                    const customer =
                      customers[
                        request.customer_id
                      ];

                    const customerName =
                      customer?.full_name ||
                      customer?.email ||
                      "Customer";

                    const status =
                      request.status?.toLowerCase() ||
                      "";

                    const busy =
                      actionLoading ===
                      request.id;

                    return (
                      <article
                        key={request.id}
                        className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 transition hover:border-cyan-400/20 sm:p-6"
                      >

                        {/* CARD HEADER */}

                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                          <div className="min-w-0 flex-1">

                            <div className="flex flex-wrap items-center gap-3">

                              <h3 className="text-2xl font-black">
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

                          </div>

                          {/* CUSTOMER */}

                          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-black/20 px-4 py-3">

                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 font-black text-black">

                              {customer?.avatar_url ? (
                                <img
                                  src={
                                    customer.avatar_url
                                  }
                                  alt={
                                    customerName
                                  }
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                customerName
                                  .slice(0, 2)
                                  .toUpperCase()
                              )}

                            </div>

                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                                Customer
                              </p>

                              <p className="font-bold">
                                {customerName}
                              </p>
                            </div>

                          </div>

                        </div>

                        {/* DESCRIPTION */}

                        {request.description && (
                          <div className="mt-5 rounded-2xl border border-white/[0.05] bg-black/20 p-4">

                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                              Job Description
                            </p>

                            <p className="mt-2 text-sm leading-6 text-slate-300">
                              {request.description}
                            </p>

                          </div>
                        )}

                        {/* DETAILS */}

                        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

                          <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                              Location
                            </p>

                            <p className="mt-2 text-sm font-bold text-white">
                              {request.location ||
                                "Not specified"}
                            </p>
                          </div>

                          <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                              Budget
                            </p>

                            <p className="mt-2 text-sm font-black text-emerald-300">
                              {formatMoney(
                                request.budget
                              )}
                            </p>
                          </div>

                          <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                              Preferred Date
                            </p>

                            <p className="mt-2 text-sm font-bold text-white">
                              {formatDate(
                                request.preferred_date
                              )}
                            </p>
                          </div>

                          <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                              Requested
                            </p>

                            <p className="mt-2 text-sm font-bold text-white">
                              {formatDate(
                                request.created_at
                              )}
                            </p>
                          </div>

                        </div>

                        {/* ACTIONS */}

                        <div className="mt-6 flex flex-wrap gap-3">

                          <Link
                            href={`/messages?job=${request.id}`}
                            className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
                          >
                            💬 Message Customer
                          </Link>

                          {/* PENDING */}

                          {status === "pending" && (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  updateRequestStatus(
                                    request.id,
                                    "accepted"
                                  )
                                }
                                className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-black text-black transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {busy
                                  ? "Updating..."
                                  : "✓ Accept Request"}
                              </button>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  updateRequestStatus(
                                    request.id,
                                    "rejected"
                                  )
                                }
                                className="rounded-xl border border-red-400/20 bg-red-400/10 px-6 py-3 text-sm font-bold text-red-300 transition hover:bg-red-400/20 disabled:opacity-40"
                              >
                                ✕ Reject
                              </button>
                            </>
                          )}

                          {/* ACCEPTED */}

                          {status === "accepted" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                updateRequestStatus(
                                  request.id,
                                  "in_progress"
                                )
                              }
                              className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-black text-black disabled:opacity-40"
                            >
                              {busy
                                ? "Starting..."
                                : "▶ Start Job"}
                            </button>
                          )}

                          {/* ACTIVE */}

                          {[
                            "started",
                            "in_progress",
                            "ongoing",
                          ].includes(status) && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                updateRequestStatus(
                                  request.id,
                                  "completed"
                                )
                              }
                              className="rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-3 text-sm font-black text-black disabled:opacity-40"
                            >
                              {busy
                                ? "Completing..."
                                : "✓ Complete Job"}
                            </button>
                          )}

                          {/* COMPLETED */}

                          {status === "completed" && (
                            <span className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-6 py-3 text-sm font-bold text-emerald-300">
                              ✓ Job Completed
                            </span>
                          )}

                          {/* REJECTED */}

                          {status === "rejected" && (
                            <span className="rounded-xl border border-red-400/20 bg-red-400/10 px-6 py-3 text-sm font-bold text-red-300">
                              Request Rejected
                            </span>
                          )}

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