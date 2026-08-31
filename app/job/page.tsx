
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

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

type Profile = {
  id: string;
  full_name: string | null;
  business_name: string | null;
  professional_title: string | null;
  avatar_url: string | null;
};

type ServiceRequestRealtimePayload =
  RealtimePostgresChangesPayload<ServiceRequest>;

function statusStyle(status: string | null) {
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
  if (!status) return "Unknown";

  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(date: string | null) {
  if (!date) return "Not specified";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-GH", {
    year: "numeric",
    month: "long",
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

export default function JobPage() {
  const params = useParams();
  const jobId = params?.id as string;

  const supabase = createSupabaseBrowserClient();

  const [job, setJob] = useState<ServiceRequest | null>(null);
  const [electrician, setElectrician] =
    useState<Profile | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadJob() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Please log in to view this job.");
        return;
      }

      if (!jobId) {
        setError("Job ID is missing.");
        return;
      }

      const { data, error: jobError } = await supabase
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
        .eq("id", jobId)
        .eq("customer_id", user.id)
        .maybeSingle();

      if (jobError) {
        console.error("JOB LOAD ERROR:", jobError);

        setError(
          jobError.message ||
            "Unable to load this job."
        );

        return;
      }

      if (!data) {
        setError(
          "This job was not found or you do not have permission to view it."
        );

        return;
      }

      const loadedJob = data as ServiceRequest;

      setJob(loadedJob);

      if (loadedJob.electrician_id) {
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
          .eq("id", loadedJob.electrician_id)
          .maybeSingle();

        if (electricianError) {
          console.error(
            "ELECTRICIAN LOAD ERROR:",
            electricianError
          );
        }

        if (electricianData) {
          setElectrician(
            electricianData as Profile
          );
        }
      } else {
        setElectrician(null);
      }
    } catch (err) {
      console.error("JOB PAGE ERROR:", err);

      setError(
        "Something went wrong while loading the job."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJob();
  }, [jobId]);

  /*
   * ==========================================
   * REALTIME STATUS UPDATE
   * ==========================================
   */

  useEffect(() => {
    if (!jobId) return;

    const channel = supabase
      .channel(`job-details-${jobId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "service_requests",
          filter: `id=eq.${jobId}`,
        },
        (
          payload: ServiceRequestRealtimePayload
        ) => {
          const updated =
            payload.new as ServiceRequest;

          setJob((current) => {
            if (!current) {
              return updated;
            }

            return {
              ...current,
              ...updated,
            };
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [jobId]);

  /*
   * ==========================================
   * LOADING
   * ==========================================
   */

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-10 text-white">
        <div className="mx-auto max-w-5xl animate-pulse">

          <div className="h-6 w-32 rounded bg-white/10" />

          <div className="mt-6 h-12 w-80 rounded-xl bg-white/10" />

          <div className="mt-4 h-5 w-96 max-w-full rounded bg-white/10" />

          <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_340px]">

            <div className="h-[500px] rounded-3xl bg-white/[0.04]" />

            <div className="h-[350px] rounded-3xl bg-white/[0.04]" />

          </div>

        </div>
      </main>
    );
  }

  /*
   * ==========================================
   * ERROR
   * ==========================================
   */

  if (error || !job) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-20 text-white">
        <div className="mx-auto max-w-xl text-center">

          <div className="text-6xl">
            ⚠️
          </div>

          <h1 className="mt-6 text-3xl font-black">
            Job Not Available
          </h1>

          <p className="mt-3 text-slate-500">
            {error ||
              "Unable to find this job."}
          </p>

          <Link
            href="/dashboard"
            className="mt-8 inline-flex rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
          >
            ← Back to Dashboard
          </Link>

        </div>
      </main>
    );
  }

  /*
   * ==========================================
   * JOB STATUS
   * ==========================================
   */

  const electricianName =
    electrician?.business_name ||
    electrician?.full_name ||
    "ICON Electrician";

  const currentStatus =
    job.status?.toLowerCase() || "";

  const isAccepted = [
    "accepted",
    "started",
    "in_progress",
    "ongoing",
    "completed",
  ].includes(currentStatus);

  const isActive = [
    "started",
    "in_progress",
    "ongoing",
  ].includes(currentStatus);

  const isCompleted =
    currentStatus === "completed";

  /*
   * ==========================================
   * PAGE
   * ==========================================
   */

  return (
    <main className="min-h-screen bg-[#050708] px-4 pb-20 pt-8 text-white sm:px-6 lg:px-8">

      <div className="mx-auto max-w-6xl">

        {/* ======================================
            BACK
        ====================================== */}

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-cyan-300"
        >
          ← Back to Dashboard
        </Link>

        {/* ======================================
            HEADER
        ====================================== */}

        <div className="mt-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">

          <div>

            <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
              ICON Electrical Services
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
              {job.service_title}
            </h1>

            <p className="mt-3 text-slate-500">
              Track your electrical job in real time.
            </p>

          </div>

          <span
            className={`self-start rounded-full border px-5 py-2.5 text-sm font-black lg:self-auto ${statusStyle(
              job.status
            )}`}
          >
            {formatStatus(job.status)}
          </span>

        </div>

        {/* ======================================
            STATUS TIMELINE
        ====================================== */}

        <div className="mt-10 rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 sm:p-8">

          <h2 className="text-lg font-black">
            Job Progress
          </h2>

          <div className="mt-8 grid grid-cols-4 gap-2">

            {[
              ["Open", true],
              ["Accepted", isAccepted],
              ["In Progress", isActive || isCompleted],
              ["Completed", isCompleted],
            ].map(([label, active], index) => {

              const isStepActive =
                Boolean(active);

              return (
                <div
                  key={String(label)}
                >

                  <div className="flex items-center">

                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-black ${
                        isStepActive
                          ? "bg-gradient-to-r from-cyan-400 to-emerald-400 text-black"
                          : "border border-white/10 bg-white/5 text-slate-600"
                      }`}
                    >
                      {isStepActive
                        ? "✓"
                        : index + 1}
                    </div>

                    {index < 3 && (
                      <div
                        className={`h-1 flex-1 ${
                          isStepActive
                            ? "bg-cyan-400/50"
                            : "bg-white/[0.06]"
                        }`}
                      />
                    )}

                  </div>

                  <p className="mt-3 text-[10px] font-black uppercase tracking-wider text-slate-600 sm:text-xs">
                    {String(label)}
                  </p>

                </div>
              );
            })}

          </div>

        </div>

        {/* ======================================
            MAIN CONTENT
        ====================================== */}

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_350px]">

          {/* ====================================
              JOB DETAILS
          ==================================== */}

          <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 sm:p-8">

            <div className="flex items-center justify-between">

              <h2 className="text-xl font-black">
                Job Details
              </h2>

              <span className="flex items-center gap-2 text-xs text-slate-600">

                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

                Live

              </span>

            </div>

            {job.description && (
              <div className="mt-6">

                <p className="text-xs font-black uppercase tracking-wider text-slate-600">
                  Description
                </p>

                <p className="mt-2 whitespace-pre-wrap leading-7 text-slate-300">
                  {job.description}
                </p>

              </div>
            )}

            <div className="mt-7 grid gap-4 sm:grid-cols-2">

              <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">

                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Location
                </p>

                <p className="mt-2 font-bold">
                  {job.location ||
                    "Not specified"}
                </p>

              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">

                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Preferred Date
                </p>

                <p className="mt-2 font-bold">
                  {formatDate(
                    job.preferred_date
                  )}
                </p>

              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">

                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Budget
                </p>

                <p className="mt-2 text-xl font-black text-emerald-300">
                  {formatMoney(job.budget)}
                </p>

              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">

                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Requested
                </p>

                <p className="mt-2 font-bold">
                  {formatDate(
                    job.created_at
                  )}
                </p>

              </div>

            </div>

            {/* JOB ID */}

            <div className="mt-6 rounded-2xl border border-white/[0.05] bg-black/20 p-5">

              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Job ID
              </p>

              <p className="mt-2 break-all font-mono text-xs text-slate-400">
                {job.id}
              </p>

            </div>

            {/* UPDATED */}

            <div className="mt-4 rounded-2xl border border-white/[0.05] bg-black/20 p-5">

              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Last Updated
              </p>

              <p className="mt-2 text-sm font-bold text-slate-300">
                {formatDate(
                  job.updated_at
                )}
              </p>

            </div>

          </section>

          {/* ====================================
              ELECTRICIAN
          ==================================== */}

          <aside className="h-fit rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6">

            <p className="text-xs font-black uppercase tracking-[0.15em] text-cyan-400">
              Your Electrician
            </p>

            {electrician ? (
              <>
                <div className="mt-6 flex items-center gap-4">

                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-lg font-black text-black">

                    {electrician.avatar_url ? (
                      <img
                        src={
                          electrician.avatar_url
                        }
                        alt={
                          electricianName
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      electricianName
                        .slice(0, 2)
                        .toUpperCase()
                    )}

                  </div>

                  <div className="min-w-0">

                    <h2 className="truncate text-lg font-black">
                      {electricianName}
                    </h2>

                    <p className="mt-1 truncate text-sm text-slate-500">
                      {electrician.professional_title ||
                        "Professional Electrician"}
                    </p>

                  </div>

                </div>

                <div className="mt-7 space-y-3">

                  {job.electrician_id && (
                    <Link
                      href={`/electricians/${job.electrician_id}`}
                      className="block rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-4 text-center text-sm font-bold transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
                    >
                      View Electrician Profile
                    </Link>
                  )}

                  <Link
                    href={`/messages?job=${job.id}`}
                    className="block rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-4 text-center text-sm font-black text-black transition hover:-translate-y-0.5"
                  >
                    💬 Open Chat
                  </Link>

                </div>
              </>
            ) : (
              <div className="mt-6 rounded-2xl border border-white/[0.06] bg-black/20 p-5">

                <p className="font-bold text-slate-400">
                  No electrician assigned yet.
                </p>

                <p className="mt-2 text-xs leading-5 text-slate-600">
                  Once an electrician accepts this job,
                  their profile will appear here.
                </p>

              </div>
            )}

            {/* ACTIVE */}

            {isActive && (
              <div className="mt-6 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.04] p-4">

                <div className="flex items-center gap-2">

                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-cyan-400" />

                  <span className="text-sm font-black text-cyan-300">
                    Job is active
                  </span>

                </div>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Your electrician is currently
                  handling this service request.
                </p>

              </div>
            )}

            {/* COMPLETED */}

            {isCompleted && (
              <div className="mt-6 rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.04] p-4">

                <p className="font-black text-emerald-300">
                  ✓ Job Completed
                </p>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  This electrical service has been
                  marked as completed.
                </p>

              </div>
            )}

          </aside>

        </div>

      </div>

    </main>
  );
}
