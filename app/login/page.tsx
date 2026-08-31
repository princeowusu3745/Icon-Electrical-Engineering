
"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type Electrician = {
  id: string;
  full_name: string | null;
  business_name: string | null;
  professional_title: string | null;
  avatar_url: string | null;
  hourly_rate: number | null;
  service_areas: string[] | null;
};

type FormState = {
  serviceTitle: string;
  description: string;
  location: string;
  preferredDate: string;
  budget: string;
};

function ContactPageContent() {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  const electricianId = searchParams.get("electrician");

  const [electrician, setElectrician] =
    useState<Electrician | null>(null);

  const [loadingElectrician, setLoadingElectrician] =
    useState(true);

  const [loadingUser, setLoadingUser] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [success, setSuccess] =
    useState("");

  const [error, setError] =
    useState("");

  const [form, setForm] =
    useState<FormState>({
      serviceTitle: "",
      description: "",
      location: "",
      preferredDate: "",
      budget: "",
    });

  /*
   * ==========================================================
   * LOAD ELECTRICIAN
   * ==========================================================
   */

  useEffect(() => {
    let mounted = true;

    async function loadElectrician() {
      if (!electricianId) {
        if (mounted) {
          setLoadingElectrician(false);
        }

        return;
      }

      setLoadingElectrician(true);

      try {
        const { data, error: electricianError } =
          await supabase
            .from("profiles")
            .select(`
              id,
              full_name,
              business_name,
              professional_title,
              avatar_url,
              hourly_rate,
              service_areas
            `)
            .eq("id", electricianId)
            .eq("role", "electrician")
            .eq("is_active", true)
            .maybeSingle();

        if (electricianError) {
          console.error(
            "ELECTRICIAN LOAD ERROR:",
            electricianError
          );

          if (mounted) {
            setError(
              electricianError.message ||
                "Unable to load electrician."
            );
          }

          return;
        }

        if (mounted) {
          setElectrician(
            data as Electrician | null
          );
        }
      } catch (err) {
        console.error(
          "UNEXPECTED ELECTRICIAN ERROR:",
          err
        );

        if (mounted) {
          setError(
            "Something went wrong while loading the electrician."
          );
        }
      } finally {
        if (mounted) {
          setLoadingElectrician(false);
        }
      }
    }

    loadElectrician();

    return () => {
      mounted = false;
    };
  }, [electricianId]);

  /*
   * ==========================================================
   * CHECK LOGIN SESSION
   *
   * IMPORTANT:
   * getSession() is used here only to determine whether
   * the UI should show the login-required message.
   *
   * We DO NOT treat this as the final security check.
   *
   * When submitting the request we use getUser().
   * ==========================================================
   */

  useEffect(() => {
    let mounted = true;

    async function checkUserSession() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          console.error(
            "AUTH SESSION CHECK ERROR:",
            sessionError
          );
        }

        if (!session && mounted) {
          setError(
            "Please log in before requesting an electrical service."
          );
        }

        if (session && mounted) {
          setError("");
        }
      } catch (err) {
        console.error(
          "UNEXPECTED AUTH SESSION ERROR:",
          err
        );
      } finally {
        if (mounted) {
          setLoadingUser(false);
        }
      }
    }

    checkUserSession();

    return () => {
      mounted = false;
    };
  }, []);

  /*
   * ==========================================================
   * HANDLE FORM INPUT
   * ==========================================================
   */

  function updateField(
    field: keyof FormState,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    if (error) {
      setError("");
    }

    if (success) {
      setSuccess("");
    }
  }

  /*
   * ==========================================================
   * SUBMIT SERVICE REQUEST
   * ==========================================================
   */

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setError("");
    setSuccess("");

    /*
     * CHECK ELECTRICIAN
     */

    if (!electricianId) {
      setError(
        "No electrician was selected."
      );

      return;
    }

    /*
     * CHECK REQUIRED FIELDS
     */

    if (!form.serviceTitle.trim()) {
      setError(
        "Please enter the service you need."
      );

      return;
    }

    if (!form.description.trim()) {
      setError(
        "Please describe the electrical work you need."
      );

      return;
    }

    if (!form.location.trim()) {
      setError(
        "Please enter the service location."
      );

      return;
    }

    setSubmitting(true);

    try {
      /*
       * ======================================================
       * FINAL AUTHENTICATION CHECK
       *
       * This is where we actually verify the user before
       * creating the service request.
       * ======================================================
       */

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        console.error(
          "AUTH USER ERROR:",
          authError
        );

        setError(
          "Your login session is no longer available. Please log in again."
        );

        router.push(
          `/login?redirect=${encodeURIComponent(
            `/contact?electrician=${electricianId}`
          )}`
        );

        return;
      }

      if (!user) {
        setError(
          "Your session has expired. Please log in again."
        );

        router.push(
          `/login?redirect=${encodeURIComponent(
            `/contact?electrician=${electricianId}`
          )}`
        );

        return;
      }

      /*
       * CUSTOMER UUID
       */

      const customerId = user.id;

      /*
       * ======================================================
       * PREPARE BUDGET
       * ======================================================
       */

      let budgetValue: number | null = null;

      if (form.budget.trim()) {
        const parsedBudget =
          Number(form.budget);

        if (
          Number.isNaN(parsedBudget) ||
          parsedBudget < 0
        ) {
          setError(
            "Please enter a valid budget."
          );

          return;
        }

        budgetValue = parsedBudget;
      }

      /*
       * ======================================================
       * PREPARE DATE
       * ======================================================
       */

      const preferredDate =
        form.preferredDate.trim()
          ? form.preferredDate
          : null;

      /*
       * ======================================================
       * SERVICE REQUEST DATA
       * ======================================================
       */

      const requestData = {
        customer_id: customerId,
        electrician_id: electricianId,
        service_title:
          form.serviceTitle.trim(),
        description:
          form.description.trim(),
        location:
          form.location.trim(),
        preferred_date:
          preferredDate,
        budget:
          budgetValue,
        status:
          "pending",
      };

      console.log(
        "SERVICE REQUEST DATA:",
        requestData
      );

      /*
       * ======================================================
       * INSERT SERVICE REQUEST
       * ======================================================
       */

      const {
        data: insertedRequest,
        error: insertError,
      } = await supabase
        .from("service_requests")
        .insert(requestData)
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

      /*
       * ======================================================
       * HANDLE INSERT ERROR
       * ======================================================
       */

      if (insertError) {
        console.error(
          "SERVICE REQUEST INSERT ERROR:",
          insertError
        );

        console.error(
          "MESSAGE:",
          insertError.message
        );

        console.error(
          "CODE:",
          insertError.code
        );

        console.error(
          "DETAILS:",
          insertError.details
        );

        console.error(
          "HINT:",
          insertError.hint
        );

        setError(
          insertError.message ||
            "Unable to submit your service request."
        );

        return;
      }

      /*
       * ======================================================
       * SUCCESS
       * ======================================================
       */

      console.log(
        "SERVICE REQUEST CREATED:",
        insertedRequest
      );

      setSuccess(
        "Your service request has been sent successfully!"
      );

      /*
       * CLEAR FORM
       */

      setForm({
        serviceTitle: "",
        description: "",
        location: "",
        preferredDate: "",
        budget: "",
      });

      /*
       * RETURN TO ELECTRICIAN PROFILE
       */

      setTimeout(() => {
        router.push(
          `/electricians/${electricianId}`
        );

        router.refresh();
      }, 1200);
    } catch (err) {
      console.error(
        "UNEXPECTED SERVICE REQUEST ERROR:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while submitting your request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  /*
   * ==========================================================
   * NO ELECTRICIAN SELECTED
   * ==========================================================
   */

  if (!electricianId) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-20 text-white">
        <div className="mx-auto max-w-2xl rounded-3xl border border-white/[0.08] bg-white/[0.03] p-10 text-center">

          <div className="text-5xl">
            ⚡
          </div>

          <h1 className="mt-5 text-3xl font-black">
            Select an electrician first
          </h1>

          <p className="mt-3 text-slate-500">
            Please choose an electrician before
            requesting a service.
          </p>

          <Link
            href="/electricians"
            className="mt-7 inline-flex rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
          >
            Find Electricians
          </Link>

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
    <main className="min-h-screen bg-[#050708] px-4 py-12 text-white sm:px-6 lg:px-8">

      <div className="mx-auto max-w-5xl">

        {/* HEADER */}

        <div className="mb-8">

          <Link
            href={`/electricians/${electricianId}`}
            className="text-sm font-bold text-cyan-400 hover:text-emerald-400"
          >
            ← Back to electrician
          </Link>

          <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
            Request Electrical Service
          </h1>

          <p className="mt-3 max-w-2xl text-slate-500">
            Tell the electrician what you need and
            they can review your request and respond.
          </p>

        </div>

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">

          {/* ==================================================
              ELECTRICIAN CARD
          ================================================== */}

          <div className="h-fit rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6">

            {loadingElectrician ? (
              <div className="animate-pulse">

                <div className="h-20 w-20 rounded-2xl bg-white/10" />

                <div className="mt-5 h-6 w-48 rounded bg-white/10" />

                <div className="mt-3 h-4 w-32 rounded bg-white/10" />

                <div className="mt-7 h-20 rounded-2xl bg-white/10" />

              </div>
            ) : electrician ? (
              <>

                <div className="flex items-center gap-4">

                  <div className="h-20 w-20 overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400">

                    {electrician.avatar_url ? (
                      <img
                        src={electrician.avatar_url}
                        alt={
                          electrician.business_name ||
                          electrician.full_name ||
                          "Electrician"
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl font-black text-black">
                        {(
                          electrician.business_name ||
                          electrician.full_name ||
                          "IE"
                        )
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                    )}

                  </div>

                  <div className="min-w-0">

                    <h2 className="truncate text-xl font-black">
                      {electrician.business_name ||
                        electrician.full_name ||
                        "ICON Electrician"}
                    </h2>

                    <p className="mt-1 text-sm text-cyan-400">
                      {electrician.professional_title ||
                        "Electrical Professional"}
                    </p>

                  </div>

                </div>

                {electrician.hourly_rate !== null && (
                  <div className="mt-6 rounded-2xl border border-white/[0.06] bg-black/20 p-4">

                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Hourly Rate
                    </div>

                    <div className="mt-1 text-2xl font-black">
                      ₵
                      {Number(
                        electrician.hourly_rate
                      ).toFixed(2)}

                      <span className="ml-1 text-sm font-normal text-slate-600">
                        / hour
                      </span>
                    </div>

                  </div>
                )}

                {electrician.service_areas &&
                  electrician.service_areas.length > 0 && (
                    <div className="mt-5">

                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Service Areas
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">

                        {electrician.service_areas.map(
                          (area) => (
                            <span
                              key={area}
                              className="rounded-lg border border-cyan-400/10 bg-cyan-400/[0.05] px-3 py-1.5 text-xs font-bold text-cyan-300"
                            >
                              {area}
                            </span>
                          )
                        )}

                      </div>

                    </div>
                  )}

              </>
            ) : (
              <div className="text-center">

                <div className="text-4xl">
                  ⚠️
                </div>

                <h2 className="mt-4 font-black">
                  Electrician not found
                </h2>

                <Link
                  href="/electricians"
                  className="mt-5 inline-block text-sm font-bold text-cyan-400"
                >
                  Browse electricians
                </Link>

              </div>
            )}

          </div>

          {/* ==================================================
              FORM
          ================================================== */}

          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 sm:p-8">

            {error && (
              <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-400/[0.06] p-4">

                <div className="font-black text-red-300">
                  Request failed
                </div>

                <p className="mt-1 text-sm text-red-200/70">
                  {error}
                </p>

                {!loadingUser && (
                  <Link
                    href={`/login?redirect=${encodeURIComponent(
                      `/contact?electrician=${electricianId}`
                    )}`}
                    className="mt-4 inline-flex rounded-xl bg-red-400/10 px-4 py-2 text-xs font-black text-red-300 transition hover:bg-red-400/20"
                  >
                    Log in
                  </Link>
                )}

              </div>
            )}

            {success && (
              <div className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">

                <div className="font-black text-emerald-300">
                  ✓ Request sent
                </div>

                <p className="mt-1 text-sm text-emerald-200/70">
                  {success}
                </p>

              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-6"
            >

              {/* SERVICE TITLE */}

              <div>

                <label
                  htmlFor="serviceTitle"
                  className="mb-2 block text-sm font-bold text-slate-300"
                >
                  What service do you need?
                </label>

                <input
                  id="serviceTitle"
                  type="text"
                  value={form.serviceTitle}
                  onChange={(event) =>
                    updateField(
                      "serviceTitle",
                      event.target.value
                    )
                  }
                  placeholder="e.g. House Wiring"
                  disabled={submitting}
                  className="h-14 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 disabled:opacity-50"
                />

              </div>

              {/* DESCRIPTION */}

              <div>

                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-bold text-slate-300"
                >
                  Describe the work
                </label>

                <textarea
                  id="description"
                  value={form.description}
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value
                    )
                  }
                  placeholder="Tell the electrician exactly what you need..."
                  rows={6}
                  disabled={submitting}
                  className="w-full resize-none rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 disabled:opacity-50"
                />

              </div>

              {/* LOCATION */}

              <div>

                <label
                  htmlFor="location"
                  className="mb-2 block text-sm font-bold text-slate-300"
                >
                  Service location
                </label>

                <input
                  id="location"
                  type="text"
                  value={form.location}
                  onChange={(event) =>
                    updateField(
                      "location",
                      event.target.value
                    )
                  }
                  placeholder="e.g. Pokuase, Accra"
                  disabled={submitting}
                  className="h-14 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 disabled:opacity-50"
                />

              </div>

              {/* DATE + BUDGET */}

              <div className="grid gap-5 sm:grid-cols-2">

                <div>

                  <label
                    htmlFor="preferredDate"
                    className="mb-2 block text-sm font-bold text-slate-300"
                  >
                    Preferred date
                  </label>

                  <input
                    id="preferredDate"
                    type="date"
                    value={form.preferredDate}
                    onChange={(event) =>
                      updateField(
                        "preferredDate",
                        event.target.value
                      )
                    }
                    disabled={submitting}
                    className="h-14 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 text-white outline-none focus:border-cyan-400/40 disabled:opacity-50"
                  />

                </div>

                <div>

                  <label
                    htmlFor="budget"
                    className="mb-2 block text-sm font-bold text-slate-300"
                  >
                    Your budget (₵)
                  </label>

                  <input
                    id="budget"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.budget}
                    onChange={(event) =>
                      updateField(
                        "budget",
                        event.target.value
                      )
                    }
                    placeholder="e.g. 1500"
                    disabled={submitting}
                    className="h-14 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 disabled:opacity-50"
                  />

                </div>

              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={
                  submitting ||
                  loadingUser ||
                  loadingElectrician ||
                  !electrician
                }
                className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-4 text-center font-black text-black shadow-lg shadow-cyan-500/10 transition hover:-translate-y-0.5 hover:shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Sending Request..."
                  : loadingUser
                    ? "Checking login..."
                    : "Send Service Request →"}
              </button>

              <p className="text-center text-xs leading-5 text-slate-600">
                Your request will be sent directly
                to the selected electrician. They
                can review the job details and respond.
              </p>

            </form>

          </div>

        </div>
      </div>
    </main>
  );
}

/*
 * ==========================================================
 * NEXT.JS 16 FIX
 *
 * useSearchParams() is inside ContactPageContent.
 * Suspense prevents the production prerender issue.
 * ==========================================================
 */

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#050708] px-4 py-20 text-white">

          <div className="mx-auto max-w-5xl">

            <div className="animate-pulse">

              <div className="h-5 w-40 rounded bg-white/10" />

              <div className="mt-6 h-12 w-80 rounded bg-white/10" />

              <div className="mt-3 h-5 w-[500px] max-w-full rounded bg-white/10" />

              <div className="mt-10 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">

                <div className="h-80 rounded-3xl bg-white/[0.03]" />

                <div className="h-[600px] rounded-3xl bg-white/[0.03]" />

              </div>

            </div>

          </div>

        </main>
      }
    >
      <ContactPageContent />
    </Suspense>
  );
}

