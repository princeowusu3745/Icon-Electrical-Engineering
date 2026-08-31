"use client";

import Link from "next/link";
import {
  FormEvent,
  Suspense,
  useEffect,
  useState,
} from "react";
import {
  useSearchParams,
  useRouter,
} from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";
import { createNotification } from "@/components/notification-helper";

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

/*
 * ==========================================================
 * MAIN REQUEST SERVICE CONTENT
 * ==========================================================
 */

function RequestServiceContent() {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  const electricianId =
    searchParams.get("electrician") || "";

  const [electrician, setElectrician] =
    useState<ElectricianProfile | null>(null);

  const [loadingElectrician, setLoadingElectrician] =
    useState(true);

  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState(false);

  const [error, setError] =
    useState("");

  const [serviceTitle, setServiceTitle] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [location, setLocation] =
    useState("");

  const [preferredDate, setPreferredDate] =
    useState("");

  const [budget, setBudget] =
    useState("");

  /*
   * ==========================================================
   * LOAD SELECTED ELECTRICIAN
   * ==========================================================
   */

  useEffect(() => {
    let mounted = true;

    async function loadElectrician() {
      setLoadingElectrician(true);
      setError("");

      if (!electricianId) {
        if (mounted) {
          setLoadingElectrician(false);
          setError(
            "No electrician was selected. Please go back and select an electrician first."
          );
        }

        return;
      }

      const {
        data,
        error: electricianError,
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
        `)
        .eq("id", electricianId)
        .maybeSingle();

      if (!mounted) {
        return;
      }

      if (electricianError) {
        console.error(
          "REQUEST SERVICE ELECTRICIAN ERROR:",
          electricianError
        );

        setError(
          electricianError.message ||
            "Unable to load the selected electrician."
        );

        setElectrician(null);
      } else if (!data) {
        setError(
          "The selected electrician could not be found."
        );

        setElectrician(null);
      } else {
        setElectrician(
          data as ElectricianProfile
        );
      }

      setLoadingElectrician(false);
    }

    loadElectrician();

    return () => {
      mounted = false;
    };
  }, [electricianId]);

  /*
   * ==========================================================
   * SUBMIT REQUEST
   * ==========================================================
   */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess(false);

    /*
     * BASIC VALIDATION
     */

    if (!electricianId) {
      setError(
        "Please select an electrician before requesting service."
      );
      return;
    }

    if (!serviceTitle.trim()) {
      setError(
        "Please enter the service title."
      );
      return;
    }

    if (!description.trim()) {
      setError(
        "Please describe the electrical work you need."
      );
      return;
    }

    if (!location.trim()) {
      setError(
        "Please enter the service location."
      );
      return;
    }

    if (!preferredDate) {
      setError(
        "Please select your preferred service date."
      );
      return;
    }

    if (!budget.trim()) {
      setError(
        "Please enter your budget."
      );
      return;
    }

    const numericBudget =
      Number(budget);

    if (
      Number.isNaN(numericBudget) ||
      numericBudget < 0
    ) {
      setError(
        "Please enter a valid budget amount."
      );
      return;
    }

    setLoading(true);

    try {
      /*
       * ======================================================
       * GET CURRENT CUSTOMER
       * ======================================================
       */

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        console.error(
          "REQUEST SERVICE AUTH ERROR:",
          authError
        );

        setError(
          "Unable to verify your account."
        );

        return;
      }

      if (!user) {
        setError(
          "Please log in before requesting a service."
        );

        router.push(
          `/login?redirect=/request-service?electrician=${encodeURIComponent(
            electricianId
          )}`
        );

        return;
      }

      /*
       * ======================================================
       * CREATE SERVICE REQUEST
       * ======================================================
       */

      const {
        data: createdRequest,
        error: requestError,
      } = await supabase
        .from("service_requests")
        .insert({
          customer_id: user.id,
          electrician_id: electricianId,
          service_title:
            serviceTitle.trim(),
          description:
            description.trim(),
          location:
            location.trim(),
          preferred_date:
            preferredDate,
          budget:
            numericBudget,
          status:
            "pending",
        })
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

      if (requestError) {
        console.error(
          "CREATE SERVICE REQUEST ERROR:",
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

        setError(
          requestError.message ||
            "Unable to submit your service request."
        );

        return;
      }

      /*
       * ======================================================
       * REQUEST CREATED
       * ======================================================
       */

      console.log(
        "SERVICE REQUEST CREATED:",
        createdRequest
      );

      /*
       * ======================================================
       * CREATE NOTIFICATION FOR ELECTRICIAN
       *
       * IMPORTANT:
       *
       * If notification creation fails, the service request
       * is NOT cancelled. The request remains successful.
       * ======================================================
       */

      const notificationResult =
        await createNotification({
          userId: electricianId,
          type: "service_request",
          title: "New Service Request",
          message: `You have received a new electrical service request for "${serviceTitle.trim()}".`,
          link: `/job/${createdRequest.id}`,
        });

      if (!notificationResult.success) {
        console.error(
          "SERVICE REQUEST CREATED BUT NOTIFICATION FAILED:",
          notificationResult.error
        );
      }

      /*
       * ======================================================
       * SUCCESS
       * ======================================================
       */

      setSuccess(true);

      /*
       * CLEAR FORM
       */

      setServiceTitle("");
      setDescription("");
      setLocation("");
      setPreferredDate("");
      setBudget("");

    } catch (err) {
      console.error(
        "REQUEST SERVICE PAGE ERROR:",
        err
      );

      setError(
        "Something went wrong while submitting your request."
      );
    } finally {
      setLoading(false);
    }
  }

  /*
   * ==========================================================
   * LOADING ELECTRICIAN
   * ==========================================================
   */

  if (loadingElectrician) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="animate-pulse">

            <div className="h-5 w-40 rounded bg-white/10" />

            <div className="mt-8 h-12 w-80 max-w-full rounded-xl bg-white/10" />

            <div className="mt-8 h-36 rounded-3xl bg-white/[0.04]" />

            <div className="mt-6 h-[600px] rounded-3xl bg-white/[0.04]" />

          </div>
        </div>
      </main>
    );
  }

  /*
   * ==========================================================
   * NO ELECTRICIAN
   * ==========================================================
   */

  if (!electrician) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-16 text-white sm:px-6 lg:px-8">

        <div className="mx-auto max-w-2xl">

          <Link
            href="/electricians"
            className="text-sm font-bold text-cyan-400"
          >
            ← Back to Electricians
          </Link>

          <div className="mt-10 rounded-3xl border border-red-400/20 bg-red-400/[0.05] px-6 py-16 text-center">

            <div className="text-5xl">
              ⚠️
            </div>

            <h1 className="mt-5 text-3xl font-black">
              Electrician Not Selected
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              {error ||
                "Please select an electrician before requesting a service."}
            </p>

            <Link
              href="/electricians"
              className="mt-7 inline-flex rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
            >
              Find an Electrician
            </Link>

          </div>

        </div>

      </main>
    );
  }

  /*
   * ==========================================================
   * ELECTRICIAN INFORMATION
   * ==========================================================
   */

  const businessName =
    electrician.business_name ||
    "ICON Electrician";

  const professionalTitle =
    electrician.professional_title ||
    "Professional Electrician";

  const initials =
    businessName
      .slice(0, 2)
      .toUpperCase();

  const isAvailable =
    electrician.availability_status
      ?.toLowerCase() ===
    "available";

  /*
   * ==========================================================
   * PAGE
   * ==========================================================
   */

  return (
    <main className="min-h-screen bg-[#050708] px-4 pb-24 pt-10 text-white sm:px-6 lg:px-8">

      <div className="mx-auto max-w-5xl">

        {/* BACK */}

        <Link
          href={`/electricians/${electricianId}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-cyan-400"
        >
          ← Back to Electrician Profile
        </Link>

        {/* HEADER */}

        <div className="mt-8">

          <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
            Request Electrical Service
          </p>

          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
            Hire an Electrician
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            Tell us what electrical work you need and
            send your request directly to your selected
            electrician.
          </p>

        </div>

        {/* SELECTED ELECTRICIAN */}

        <section className="relative mt-8 overflow-hidden rounded-3xl border border-cyan-400/10 bg-gradient-to-r from-cyan-400/[0.07] to-emerald-400/[0.04] p-6">

          <div className="pointer-events-none absolute right-0 top-0 h-48 w-48 rounded-full bg-cyan-400/[0.08] blur-[80px]" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-4">

              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-xl font-black text-black">
                {initials}
              </div>

              <div>

                <div className="flex flex-wrap items-center gap-2">

                  <h2 className="text-xl font-black">
                    {businessName}
                  </h2>

                  {electrician.is_verified && (
                    <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 text-[10px] font-black text-cyan-300">
                      ✓ Verified
                    </span>
                  )}

                </div>

                <p className="mt-1 text-sm text-slate-500">
                  {professionalTitle}
                </p>

                <div className="mt-2 flex flex-wrap gap-3 text-xs">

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
                      : electrician.availability_status ||
                        "Currently offline"}
                  </span>

                  {electrician.rating !== null && (
                    <span className="font-bold text-yellow-300">
                      ★{" "}
                      {electrician.rating.toFixed(1)}
                    </span>
                  )}

                </div>

              </div>

            </div>

            <Link
              href={`/electricians/${electricianId}`}
              className="rounded-xl border border-white/[0.08] bg-black/20 px-5 py-3 text-center text-xs font-bold text-white transition hover:border-cyan-400/30 hover:text-cyan-300"
            >
              View Profile
            </Link>

          </div>

        </section>

        {/* SUCCESS */}

        {success && (
          <div className="mt-6 rounded-3xl border border-emerald-400/20 bg-emerald-400/[0.06] p-6">

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400 text-lg font-black text-black">
                    ✓
                  </div>

                  <h2 className="text-xl font-black text-emerald-300">
                    Request Sent Successfully
                  </h2>

                </div>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Your service request has been sent to{" "}
                  <span className="font-bold text-white">
                    {businessName}
                  </span>
                  . The electrician can now review and
                  accept your request.
                </p>

              </div>

              <div className="flex flex-wrap gap-3">

                <Link
                  href="/dashboard"
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-3 text-center text-sm font-black text-black"
                >
                  View My Dashboard
                </Link>

                <Link
                  href="/electricians"
                  className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-center text-sm font-bold text-white"
                >
                  Find Another
                </Link>

              </div>

            </div>

          </div>
        )}

        {/* ERROR */}

        {error && !success && (
          <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/[0.05] px-5 py-4 text-sm leading-6 text-red-300">
            {error}
          </div>
        )}

        {/* FORM */}

        {!success && (
          <form
            onSubmit={handleSubmit}
            className="mt-6"
          >

            <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 sm:p-8">

              <div>

                <p className="text-xs font-black uppercase tracking-wider text-slate-600">
                  Service Information
                </p>

                <h2 className="mt-2 text-2xl font-black">
                  Tell us about the job
                </h2>

              </div>

              {/* SERVICE TITLE */}

              <div className="mt-8">

                <label
                  htmlFor="serviceTitle"
                  className="text-sm font-bold text-white"
                >
                  Service Title
                </label>

                <input
                  id="serviceTitle"
                  type="text"
                  value={serviceTitle}
                  onChange={(event) =>
                    setServiceTitle(
                      event.target.value
                    )
                  }
                  placeholder="e.g. House Wiring"
                  className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10"
                />

              </div>

              {/* DESCRIPTION */}

              <div className="mt-6">

                <label
                  htmlFor="description"
                  className="text-sm font-bold text-white"
                >
                  Job Description
                </label>

                <textarea
                  id="description"
                  rows={6}
                  value={description}
                  onChange={(event) =>
                    setDescription(
                      event.target.value
                    )
                  }
                  placeholder="Describe the electrical work you need..."
                  className="mt-2 w-full resize-none rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-sm leading-6 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10"
                />

                <p className="mt-2 text-xs text-slate-700">
                  Give the electrician enough information
                  to understand the job.
                </p>

              </div>

              {/* LOCATION */}

              <div className="mt-6">

                <label
                  htmlFor="location"
                  className="text-sm font-bold text-white"
                >
                  Service Location
                </label>

                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(event) =>
                    setLocation(
                      event.target.value
                    )
                  }
                  placeholder="e.g. Pokuase, Accra"
                  className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10"
                />

              </div>

              {/* DATE + BUDGET */}

              <div className="mt-6 grid gap-6 sm:grid-cols-2">

                <div>

                  <label
                    htmlFor="preferredDate"
                    className="text-sm font-bold text-white"
                  >
                    Preferred Date
                  </label>

                  <input
                    id="preferredDate"
                    type="date"
                    value={preferredDate}
                    min={
                      new Date()
                        .toISOString()
                        .split("T")[0]
                    }
                    onChange={(event) =>
                      setPreferredDate(
                        event.target.value
                      )
                    }
                    className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-sm text-white outline-none transition focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10"
                  />

                </div>

                <div>

                  <label
                    htmlFor="budget"
                    className="text-sm font-bold text-white"
                  >
                    Budget
                  </label>

                  <div className="relative mt-2">

                    <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-sm font-black text-emerald-400">
                      ₵
                    </span>

                    <input
                      id="budget"
                      type="number"
                      min="0"
                      step="0.01"
                      value={budget}
                      onChange={(event) =>
                        setBudget(
                          event.target.value
                        )
                      }
                      placeholder="1500"
                      className="w-full rounded-2xl border border-white/[0.08] bg-black/30 py-4 pl-10 pr-5 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10"
                    />

                  </div>

                </div>

              </div>

              {/* SUBMIT */}

              <div className="mt-8 border-t border-white/[0.06] pt-8">

                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                  <div>

                    <p className="text-sm font-bold text-white">
                      Ready to send your request?
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      Your request will be sent directly
                      to {businessName}.
                    </p>

                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-8 py-4 text-sm font-black text-black shadow-lg shadow-cyan-500/10 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {loading
                      ? "Sending Request..."
                      : "Send Service Request →"}
                  </button>

                </div>

              </div>

            </section>

          </form>
        )}

        {/* IMPORTANT INFO */}

        <section className="mt-6 rounded-3xl border border-white/[0.07] bg-white/[0.02] p-6">

          <div className="flex gap-4">

            <div className="text-2xl">
              🔒
            </div>

            <div>

              <h3 className="font-black">
                What happens next?
              </h3>

              <div className="mt-3 grid gap-3 text-sm text-slate-500 sm:grid-cols-3">

                <div>
                  <span className="font-black text-cyan-400">
                    01
                  </span>

                  <p className="mt-1">
                    Your request is sent to the selected electrician.
                  </p>
                </div>

                <div>
                  <span className="font-black text-cyan-400">
                    02
                  </span>

                  <p className="mt-1">
                    The electrician reviews and accepts or rejects it.
                  </p>
                </div>

                <div>
                  <span className="font-black text-cyan-400">
                    03
                  </span>

                  <p className="mt-1">
                    Once accepted, you can track the job from your dashboard.
                  </p>
                </div>

              </div>

            </div>

          </div>

        </section>

      </div>

    </main>
  );
}

/*
 * ==========================================================
 * PAGE WRAPPER
 *
 * IMPORTANT:
 * Next.js 16 requires useSearchParams() to be inside
 * a Suspense boundary during production build.
 * ==========================================================
 */

export default function RequestServicePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#050708] px-4 py-10 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl animate-pulse">

            <div className="h-5 w-40 rounded bg-white/10" />

            <div className="mt-8 h-12 w-80 max-w-full rounded-xl bg-white/10" />

            <div className="mt-8 h-36 rounded-3xl bg-white/[0.04]" />

            <div className="mt-6 h-[600px] rounded-3xl bg-white/[0.04]" />

          </div>
        </main>
      }
    >
      <RequestServiceContent />
    </Suspense>
  );
}