"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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

export default function RequestServicePage() {
  const params = useParams();
  const router = useRouter();

  const electricianId = params?.electricianId as string;

  const supabase = createSupabaseBrowserClient();

  const [electrician, setElectrician] =
    useState<ElectricianProfile | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [serviceTitle, setServiceTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [budget, setBudget] = useState("");

  /*
   * ==========================================================
   * LOAD ELECTRICIAN
   * ==========================================================
   */

  useEffect(() => {
    if (!electricianId) return;

    let mounted = true;

    async function loadElectrician() {
      setLoading(true);
      setError("");

      const { data, error: profileError } =
        await supabase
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

      if (!mounted) return;

      if (profileError) {
        console.error(
          "REQUEST SERVICE ELECTRICIAN ERROR:",
          profileError
        );

        setError(
          profileError.message ||
            "Unable to load this electrician."
        );

        setElectrician(null);
      } else if (!data) {
        setError(
          "This electrician could not be found."
        );

        setElectrician(null);
      } else {
        setElectrician(
          data as ElectricianProfile
        );
      }

      setLoading(false);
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
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setSuccess("");

    /*
     * BASIC VALIDATION
     */

    if (!electricianId) {
      setError("Invalid electrician.");
      return;
    }

    if (!serviceTitle.trim()) {
      setError("Please enter the service you need.");
      return;
    }

    if (!description.trim()) {
      setError("Please describe the work you need.");
      return;
    }

    if (!location.trim()) {
      setError("Please enter the service location.");
      return;
    }

    if (!preferredDate) {
      setError("Please select your preferred date.");
      return;
    }

    if (!budget.trim()) {
      setError("Please enter your budget.");
      return;
    }

    const budgetNumber = Number(budget);

    if (
      Number.isNaN(budgetNumber) ||
      budgetNumber <= 0
    ) {
      setError(
        "Please enter a valid budget greater than zero."
      );
      return;
    }

    /*
     * DATE VALIDATION
     */

    const selectedDate = new Date(
      `${preferredDate}T00:00:00`
    );

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      setError(
        "Preferred date cannot be in the past."
      );
      return;
    }

    setSubmitting(true);

    try {
      /*
       * ======================================================
       * AUTHENTICATED CUSTOMER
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

        return;
      }

      /*
       * ======================================================
       * MAKE SURE ELECTRICIAN STILL EXISTS
       * ======================================================
       */

      const {
        data: electricianCheck,
        error: electricianCheckError,
      } = await supabase
        .from("electrician_profiles")
        .select("id")
        .eq("id", electricianId)
        .maybeSingle();

      if (electricianCheckError) {
        console.error(
          "ELECTRICIAN CHECK ERROR:",
          electricianCheckError
        );

        setError(
          electricianCheckError.message ||
            "Unable to verify electrician."
        );

        return;
      }

      if (!electricianCheck) {
        setError(
          "This electrician is no longer available."
        );

        return;
      }

      /*
       * ======================================================
       * CREATE SERVICE REQUEST
       *
       * THIS IS THE IMPORTANT PART.
       *
       * electrician_id is the selected electrician.
       * Therefore the request will appear on that
       * electrician's dashboard.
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
          service_title: serviceTitle.trim(),
          description: description.trim(),
          location: location.trim(),
          preferred_date: preferredDate,
          budget: budgetNumber,
          status: "pending",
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
          "CREATE SERVICE REQUEST MESSAGE:",
          requestError.message
        );

        console.error(
          "CREATE SERVICE REQUEST CODE:",
          requestError.code
        );

        setError(
          requestError.message ||
            "Unable to send your service request."
        );

        return;
      }

      console.log(
        "SERVICE REQUEST CREATED:",
        createdRequest
      );

      /*
       * ======================================================
       * SUCCESS
       * ======================================================
       */

      setSuccess(
        "Your service request has been sent successfully!"
      );

      /*
       * Clear form
       */

      setServiceTitle("");
      setDescription("");
      setLocation("");
      setPreferredDate("");
      setBudget("");

      /*
       * Give user a moment to see success message.
       */

      setTimeout(() => {
        router.push(
          `/dashboard?request=${createdRequest.id}`
        );
      }, 1200);
    } catch (err) {
      console.error(
        "REQUEST SERVICE ERROR:",
        err
      );

      setError(
        "Something went wrong while sending your request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  /*
   * ==========================================================
   * LOADING
   * ==========================================================
   */

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-12 text-white sm:px-6 lg:px-8">

        <div className="mx-auto max-w-5xl animate-pulse">

          <div className="h-5 w-40 rounded bg-white/10" />

          <div className="mt-8 h-12 w-80 rounded-xl bg-white/10" />

          <div className="mt-10 h-[600px] rounded-3xl border border-white/[0.07] bg-white/[0.025]" />

        </div>

      </main>
    );
  }

  /*
   * ==========================================================
   * ERROR
   * ==========================================================
   */

  if (error && !electrician) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-20 text-white sm:px-6 lg:px-8">

        <div className="mx-auto max-w-2xl">

          <Link
            href="/electricians"
            className="text-sm font-bold text-cyan-400"
          >
            ← Back to Electricians
          </Link>

          <div className="mt-8 rounded-3xl border border-red-400/20 bg-red-400/[0.05] px-6 py-16 text-center">

            <div className="text-5xl">
              ⚠️
            </div>

            <h1 className="mt-5 text-3xl font-black">
              Electrician Not Found
            </h1>

            <p className="mt-3 text-slate-500">
              {error}
            </p>

            <Link
              href="/electricians"
              className="mt-7 inline-flex rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
            >
              Browse Electricians
            </Link>

          </div>

        </div>

      </main>
    );
  }

  const businessName =
    electrician?.business_name ||
    "ICON Electrician";

  const professionalTitle =
    electrician?.professional_title ||
    "Professional Electrician";

  const isAvailable =
    electrician?.availability_status?.toLowerCase() ===
    "available";

  /*
   * ==========================================================
   * PAGE
   * ==========================================================
   */

  return (
    <main className="min-h-screen bg-[#050708] px-4 pb-24 pt-10 text-white sm:px-6 lg:px-8">

      <div className="mx-auto max-w-6xl">

        {/* BACK */}

        <Link
          href={`/electricians/${electricianId}`}
          className="inline-flex text-sm font-bold text-slate-500 transition hover:text-cyan-400"
        >
          ← Back to Electrician Profile
        </Link>

        {/* HEADER */}

        <div className="mt-8">

          <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
            ICON Service Request
          </p>

          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
            Request Electrical Service
          </h1>

          <p className="mt-3 max-w-2xl text-slate-500">
            Send your project details directly to your selected electrician.
          </p>

        </div>

        {/* SELECTED ELECTRICIAN */}

        <section className="mt-8 rounded-3xl border border-cyan-400/10 bg-gradient-to-r from-cyan-400/[0.07] to-emerald-400/[0.04] p-5 sm:p-6">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-4">

              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-xl font-black text-black">
                {businessName
                  .slice(0, 2)
                  .toUpperCase()}
              </div>

              <div>

                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Selected Electrician
                </p>

                <h2 className="mt-1 text-xl font-black">
                  {businessName}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {professionalTitle}
                </p>

              </div>

            </div>

            <div
              className={
                isAvailable
                  ? "font-bold text-emerald-400"
                  : "font-bold text-slate-500"
              }
            >
              ●{" "}
              {isAvailable
                ? "Available now"
                : electrician?.availability_status ||
                  "Currently offline"}
            </div>

          </div>

        </section>

        {/* ERROR */}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/[0.05] px-5 py-4 text-sm font-bold text-red-300">
            {error}
          </div>
        )}

        {/* SUCCESS */}

        {success && (
          <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.05] px-5 py-5 text-sm font-bold text-emerald-300">
            ✓ {success}
            <p className="mt-1 text-xs font-normal text-emerald-400/70">
              Taking you back to your dashboard...
            </p>
          </div>
        )}

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]"
        >

          {/* LEFT */}

          <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 sm:p-8">

            <div>

              <p className="text-xs font-black uppercase tracking-wider text-slate-600">
                Project Information
              </p>

              <h2 className="mt-2 text-2xl font-black">
                Tell us about the work
              </h2>

            </div>

            {/* SERVICE TITLE */}

            <div className="mt-8">

              <label
                htmlFor="serviceTitle"
                className="text-sm font-black text-white"
              >
                Service Needed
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
                disabled={submitting}
                className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 disabled:opacity-50"
              />

            </div>

            {/* DESCRIPTION */}

            <div className="mt-6">

              <label
                htmlFor="description"
                className="text-sm font-black text-white"
              >
                Job Description
              </label>

              <textarea
                id="description"
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value
                  )
                }
                placeholder="Explain what electrical work you need..."
                rows={6}
                disabled={submitting}
                className="mt-2 w-full resize-none rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-sm leading-6 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 disabled:opacity-50"
              />

            </div>

            {/* LOCATION */}

            <div className="mt-6">

              <label
                htmlFor="location"
                className="text-sm font-black text-white"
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
                disabled={submitting}
                className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 disabled:opacity-50"
              />

            </div>

            {/* DATE + BUDGET */}

            <div className="mt-6 grid gap-5 sm:grid-cols-2">

              <div>

                <label
                  htmlFor="preferredDate"
                  className="text-sm font-black text-white"
                >
                  Preferred Date
                </label>

                <input
                  id="preferredDate"
                  type="date"
                  value={preferredDate}
                  onChange={(event) =>
                    setPreferredDate(
                      event.target.value
                    )
                  }
                  min={
                    new Date()
                      .toISOString()
                      .split("T")[0]
                  }
                  disabled={submitting}
                  className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-sm text-white outline-none transition focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 disabled:opacity-50"
                />

              </div>

              <div>

                <label
                  htmlFor="budget"
                  className="text-sm font-black text-white"
                >
                  Your Budget (₵)
                </label>

                <input
                  id="budget"
                  type="number"
                  min="1"
                  step="0.01"
                  value={budget}
                  onChange={(event) =>
                    setBudget(
                      event.target.value
                    )
                  }
                  placeholder="e.g. 1500"
                  disabled={submitting}
                  className="mt-2 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 disabled:opacity-50"
                />

              </div>

            </div>

            {/* SUBMIT */}

            <button
              type="submit"
              disabled={submitting || !!success}
              className="mt-8 w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-4 text-sm font-black text-black shadow-lg shadow-cyan-500/10 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Sending Request..."
                : success
                ? "✓ Request Sent"
                : "⚡ Send Service Request"}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-slate-600">
              Your request will be sent directly to{" "}
              <span className="font-bold text-slate-500">
                {businessName}
              </span>
              . The electrician can then accept or reject the request.
            </p>

          </section>

          {/* RIGHT */}

          <aside className="space-y-6">

            {/* HOW IT WORKS */}

            <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6">

              <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-400">
                How it works
              </p>

              <div className="mt-6 space-y-5">

                <div className="flex gap-4">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-sm font-black text-black">
                    1
                  </div>

                  <div>
                    <p className="font-black">
                      Send Request
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      Submit your electrical project details.
                    </p>
                  </div>

                </div>

                <div className="flex gap-4">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-sm font-black text-black">
                    2
                  </div>

                  <div>
                    <p className="font-black">
                      Electrician Reviews
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      Your selected electrician receives the request.
                    </p>
                  </div>

                </div>

                <div className="flex gap-4">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-sm font-black text-black">
                    3
                  </div>

                  <div>
                    <p className="font-black">
                      Request Accepted
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      Once accepted, the job becomes active.
                    </p>
                  </div>

                </div>

                <div className="flex gap-4">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-sm font-black text-black">
                    4
                  </div>

                  <div>
                    <p className="font-black">
                      Work Begins
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      You can message and track your job.
                    </p>
                  </div>

                </div>

              </div>

            </section>

            {/* SAFETY */}

            <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6">

              <div className="text-3xl">
                🛡️
              </div>

              <h3 className="mt-4 text-lg font-black">
                ICON Service Protection
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Keep your communication and service details inside the ICON platform so your job can be properly tracked.
              </p>

            </section>

          </aside>

        </form>

      </div>

    </main>
  );
}