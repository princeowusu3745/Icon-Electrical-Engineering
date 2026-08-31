"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type Job = {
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
phone: string | null;
};

type JobRealtimePayload = {
new: Job;
old?: Partial<Job>;
};

function formatStatus(status: string | null) {
if (!status) return "Unknown";

return status
.replace(/_/g, " ")
.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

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

function formatDateTime(date: string | null) {
if (!date) return "Not available";

const parsed = new Date(date);

if (Number.isNaN(parsed.getTime())) {
return date;
}

return parsed.toLocaleString("en-GH", {
year: "numeric",
month: "short",
day: "numeric",
hour: "2-digit",
minute: "2-digit",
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

export default function ActiveJobPage() {
const params = useParams();
const id = params?.id as string;

const supabase = createSupabaseBrowserClient();

const [job, setJob] = useState<Job | null>(null);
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

  if (!id) {
    setError("Invalid job ID.");
    return;
  }

  /*
   * ==========================================
   * LOAD SERVICE REQUEST
   * ==========================================
   */

  const { data, error: jobError } =
    await supabase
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
      .eq("id", id)
      .eq("customer_id", user.id)
      .maybeSingle();

  if (jobError) {
    console.error(
      "ACTIVE JOB LOAD ERROR:",
      jobError
    );

    setError(
      jobError.message ||
        "Unable to load this job."
    );

    return;
  }

  if (!data) {
    setError(
      "This job could not be found or you do not have permission to view it."
    );

    return;
  }

  const loadedJob = data as Job;

  setJob(loadedJob);

  /*
   * ==========================================
   * LOAD ELECTRICIAN
   * ==========================================
   */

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
        avatar_url,
        phone
      `)
      .eq("id", loadedJob.electrician_id)
      .maybeSingle();

    if (electricianError) {
      console.error(
        "ACTIVE JOB ELECTRICIAN ERROR:",
        electricianError
      );
    } else {
      setElectrician(
        electricianData as Profile
      );
    }
  } else {
    setElectrician(null);
  }
} catch (err) {
  console.error(
    "ACTIVE JOB PAGE ERROR:",
    err
  );

  setError(
    "Something went wrong while loading the job."
  );
} finally {
  setLoading(false);
}


}

useEffect(() => {
loadJob();


// eslint-disable-next-line react-hooks/exhaustive-deps


}, [id]);

/*

* ==========================================
* REALTIME JOB STATUS
* ==========================================
  */

useEffect(() => {
if (!id) return;


const channel = supabase
  .channel(`active-job-${id}`)
  .on(
    "postgres_changes",
    {
      event: "UPDATE",
      schema: "public",
      table: "service_requests",
      filter: `id=eq.${id}`,
    },
    (payload: JobRealtimePayload) => {
      const updated = payload.new;

      setJob(updated);

      /*
       * If electrician gets assigned later,
       * reload the job and electrician profile.
       */
      if (
        updated.electrician_id &&
        updated.electrician_id !==
          job?.electrician_id
      ) {
        loadJob();
      }

      /*
       * If electrician is removed,
       * clear electrician information.
       */
      if (!updated.electrician_id) {
        setElectrician(null);
      }
    }
  )
  .subscribe((status: string) => {
    console.log(
      "ACTIVE JOB REALTIME:",
      status
    );
  });

return () => {
  supabase.removeChannel(channel);
};

// Keep the realtime subscription tied only to the job ID.
// eslint-disable-next-line react-hooks/exhaustive-deps


}, [id]);

/*

* ==========================================
* LOADING
* ==========================================
  */

if (loading) {
return ( <main className="min-h-screen bg-[#050708] px-4 py-10 text-white sm:px-6 lg:px-8"> <div className="mx-auto max-w-5xl"> <div className="animate-pulse"> <div className="h-5 w-32 rounded bg-white/10" />

        <div className="mt-5 h-12 w-80 max-w-full rounded-xl bg-white/10" />

        <div className="mt-10 h-[500px] rounded-3xl border border-white/[0.07] bg-white/[0.025]" />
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
return ( <main className="min-h-screen bg-[#050708] px-4 py-10 text-white sm:px-6 lg:px-8"> <div className="mx-auto max-w-3xl"> <Link
         href="/dashboard"
         className="text-sm font-bold text-cyan-400"
       >
← Back to Dashboard </Link>


      <div className="mt-10 rounded-3xl border border-red-400/20 bg-red-400/[0.05] px-6 py-20 text-center">
        <div className="text-6xl">
          ⚠️
        </div>

        <h1 className="mt-6 text-3xl font-black">
          Job Not Found
        </h1>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
          {error ||
            "We could not find this service request."}
        </p>

        <Link
          href="/dashboard"
          className="mt-7 inline-flex rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  </main>
);


}

const status =
job.status?.toLowerCase() || "";

const isActive = [
"accepted",
"started",
"in_progress",
"ongoing",
].includes(status);

const isCompleted =
status === "completed";

return ( <main className="min-h-screen bg-[#050708] px-4 pb-20 pt-8 text-white sm:px-6 lg:px-8"> <div className="mx-auto max-w-6xl">


    {/* BACK */}

    <Link
      href="/dashboard"
      className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-cyan-400"
    >
      ← Back to Dashboard
    </Link>

    {/* HEADER */}

    <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
          ICON Active Job
        </p>

        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
          {job.service_title}
        </h1>

        <p className="mt-3 text-sm text-slate-500">
          Job ID: {job.id}
        </p>
      </div>

      <span
        className={`self-start rounded-full border px-4 py-2 text-sm font-black ${statusStyle(
          job.status
        )}`}
      >
        {formatStatus(job.status)}
      </span>
    </div>

    {/* STATUS BANNER */}

    <div className="mt-8 rounded-3xl border border-cyan-400/10 bg-gradient-to-r from-cyan-400/[0.07] to-emerald-400/[0.04] p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-cyan-300">
            Job Status
          </p>

          <h2 className="mt-2 text-2xl font-black">
            {isCompleted
              ? "Your job has been completed 🎉"
              : isActive
              ? "Your electrician is working on your job ⚡"
              : `Job is ${formatStatus(
                  job.status
                )}`}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Status updates will appear here automatically.
          </p>
        </div>

        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-3xl">
          {isCompleted
            ? "✓"
            : isActive
            ? "⚡"
            : "⏳"}
        </div>
      </div>
    </div>

    {/* MAIN GRID */}

    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">

      {/* JOB DETAILS */}

      <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-slate-600">
              Service Details
            </p>

            <h2 className="mt-2 text-2xl font-black">
              Job Information
            </h2>
          </div>

          <div className="text-3xl">
            ⚡
          </div>
        </div>

        {job.description && (
          <div className="mt-8">
            <p className="text-xs font-black uppercase tracking-wider text-slate-600">
              Description
            </p>

            <div className="mt-3 rounded-2xl border border-white/[0.06] bg-black/20 p-5">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                {job.description}
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-600">
              Location
            </p>

            <p className="mt-2 font-bold text-white">
              {job.location ||
                "Location not specified"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-600">
              Preferred Date
            </p>

            <p className="mt-2 font-bold text-white">
              {formatDate(
                job.preferred_date
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-600">
              Budget
            </p>

            <p className="mt-2 font-black text-emerald-300">
              {formatMoney(job.budget)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-5">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-600">
              Last Updated
            </p>

            <p className="mt-2 text-sm font-bold text-white">
              {formatDateTime(
                job.updated_at
              )}
            </p>
          </div>
        </div>

        {/* TIMELINE */}

        <div className="mt-10">
          <p className="text-xs font-black uppercase tracking-wider text-slate-600">
            Job Progress
          </p>

          <div className="mt-5 space-y-5">

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-sm font-black text-black">
                ✓
              </div>

              <div>
                <p className="font-black">
                  Request Submitted
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  {formatDateTime(
                    job.created_at
                  )}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                  [
                    "accepted",
                    "started",
                    "in_progress",
                    "ongoing",
                    "completed",
                  ].includes(status)
                    ? "bg-cyan-400 text-black"
                    : "border border-white/10 bg-white/5 text-slate-600"
                }`}
              >
                {[
                  "accepted",
                  "started",
                  "in_progress",
                  "ongoing",
                  "completed",
                ].includes(status)
                  ? "✓"
                  : "2"}
              </div>

              <div>
                <p className="font-black">
                  Electrician Assigned
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  {job.electrician_id
                    ? "Electrician assigned to this job"
                    : "Waiting for electrician"}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                  isActive ||
                  isCompleted
                    ? "bg-blue-400 text-black"
                    : "border border-white/10 bg-white/5 text-slate-600"
                }`}
              >
                {isActive ||
                isCompleted
                  ? "✓"
                  : "3"}
              </div>

              <div>
                <p className="font-black">
                  Work In Progress
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  {isActive
                    ? "Electrician is currently working"
                    : "Waiting for work to start"}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                  isCompleted
                    ? "bg-emerald-400 text-black"
                    : "border border-white/10 bg-white/5 text-slate-600"
                }`}
              >
                {isCompleted
                  ? "✓"
                  : "4"}
              </div>

              <div>
                <p className="font-black">
                  Job Completed
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  {isCompleted
                    ? "This job has been completed"
                    : "Not completed yet"}
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ELECTRICIAN */}

      <aside className="space-y-6">

        <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6">
          <p className="text-xs font-black uppercase tracking-wider text-slate-600">
            Your Electrician
          </p>

          {electrician ? (
            <>
              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-lg font-black text-black">
                  {electrician.avatar_url ? (
                    <img
                      src={
                        electrician.avatar_url
                      }
                      alt={
                        electrician.full_name ||
                        "Electrician"
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (
                      electrician.full_name ||
                      electrician.business_name ||
                      "EL"
                    )
                      .slice(0, 2)
                      .toUpperCase()
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-lg font-black">
                    {electrician.business_name ||
                      electrician.full_name ||
                      "ICON Electrician"}
                  </h3>

                  <p className="mt-1 truncate text-xs text-slate-500">
                    {electrician.professional_title ||
                      "Professional Electrician"}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <Link
                  href={`/electricians/${job.electrician_id}`}
                  className="block rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-4 text-center text-sm font-bold transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
                >
                  View Electrician Profile
                </Link>

                <Link
                  href={`/messages?job=${job.id}`}
                  className="block rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-4 text-center text-sm font-black text-black transition hover:-translate-y-0.5"
                >
                  💬 Message Electrician
                </Link>
              </div>
            </>
          ) : (
            <div className="mt-5 rounded-2xl border border-white/[0.06] bg-black/20 p-5">
              <p className="text-sm font-bold text-slate-400">
                No electrician assigned yet.
              </p>

              <p className="mt-2 text-xs leading-5 text-slate-600">
                You will see the electrician information here once one is assigned to your job.
              </p>
            </div>
          )}
        </section>

        {/* SUPPORT */}

        <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6">
          <div className="text-3xl">
            🛟
          </div>

          <h3 className="mt-4 text-lg font-black">
            Need Help?
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Contact ICON if you have a problem with this service.
          </p>

          <Link
            href="/contact"
            className="mt-5 block rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-center text-sm font-bold transition hover:border-cyan-400/30 hover:text-cyan-300"
          >
            Contact Support
          </Link>
        </section>

      </aside>
    </div>
  </div>
</main>


);
}
