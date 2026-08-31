
"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type Electrician = {
  id: string;
  full_name: string | null;
  business_name: string | null;
  professional_title: string | null;
  avatar_url: string | null;
};

export default function RequestServicePage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const electricianId = params?.id as string;

  const [electrician, setElectrician] =
    useState<Electrician | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [preferredDate, setPreferredDate] = useState("");

  useEffect(() => {
    async function loadElectrician() {
      if (!electricianId) return;

      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("profiles")
        .select(`
          id,
          full_name,
          business_name,
          professional_title,
          avatar_url
        `)
        .eq("id", electricianId)
        .eq("role", "electrician")
        .eq("is_active", true)
        .single();

      if (error) {
        console.error(
          "REQUEST ELECTRICIAN ERROR:",
          error
        );

        setError(
          "Unable to load this electrician."
        );
        setElectrician(null);
      } else {
        setElectrician(data as Electrician);
      }

      setLoading(false);
    }

    loadElectrician();
  }, [electricianId]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Please enter a service title.");
      return;
    }

    if (!description.trim()) {
      setError("Please describe the electrical work.");
      return;
    }

    if (!serviceType) {
      setError("Please select a service type.");
      return;
    }

    if (!location.trim()) {
      setError("Please enter the service location.");
      return;
    }

    setSubmitting(true);

    try {
      const {
        data: {
          user,
        },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.push(
          `/login?redirect=/electricians/${electricianId}/request`
        );
        return;
      }

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("id, role")
          .eq("id", user.id)
          .single();

      if (
        profileError ||
        !profile ||
        profile.role !== "customer"
      ) {
        setError(
          "Only customers can request electrical services."
        );
        return;
      }

      if (user.id === electricianId) {
        setError(
          "You cannot request a service from yourself."
        );
        return;
      }

      const { error: insertError } =
        await supabase
          .from("service_requests")
          .insert({
            customer_id: user.id,
            electrician_id: electricianId,
            title: title.trim(),
            description: description.trim(),
            service_type: serviceType,
            location: location.trim(),
            budget: budget
              ? Number(budget)
              : null,
            status: "pending",
          });

      if (insertError) {
        console.error(
          "SERVICE REQUEST INSERT ERROR:",
          insertError
        );

        setError(
          "Unable to send your service request."
        );

        return;
      }

      setSuccess(
        "Your service request has been sent successfully."
      );

      setTitle("");
      setDescription("");
      setServiceType("");
      setLocation("");
      setBudget("");
      setPreferredDate("");

      setTimeout(() => {
        router.push(
          `/electricians/${electricianId}`
        );
      }, 1800);
    } catch (err) {
      console.error(
        "UNEXPECTED REQUEST ERROR:",
        err
      );

      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function getElectricianName() {
    if (!electrician) {
      return "Electrician";
    }

    return (
      electrician.business_name ||
      electrician.full_name ||
      "ICON Electrician"
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-20 text-white">
        <div className="mx-auto max-w-3xl animate-pulse">
          <div className="h-10 w-72 rounded-xl bg-white/10" />
          <div className="mt-4 h-5 w-96 rounded bg-white/10" />
          <div className="mt-10 h-[600px] rounded-3xl bg-white/[0.04]" />
        </div>
      </main>
    );
  }

  if (!electrician) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-20 text-white">
        <div className="mx-auto max-w-2xl rounded-3xl border border-red-400/20 bg-red-400/[0.04] p-10 text-center">
          <div className="text-5xl">⚠️</div>

          <h1 className="mt-5 text-3xl font-black">
            Electrician not found
          </h1>

          <p className="mt-3 text-slate-500">
            {error ||
              "This electrician is no longer available."}
          </p>

          <Link
            href="/electricians"
            className="mt-7 inline-flex rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
          >
            Back to Electricians
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050708] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">

        <Link
          href={`/electricians/${electricianId}`}
          className="text-sm font-bold text-cyan-400 hover:text-emerald-400"
        >
          ← Back to electrician profile
        </Link>

        <div className="mt-8">
          <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/[0.05] px-4 py-2 text-sm font-bold text-cyan-300">
            Request Electrical Service
          </div>

          <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
            Request service from{" "}
            <span className="bg-gradient-to-r from-cyan-300 to-emerald-400 bg-clip-text text-transparent">
              {getElectricianName()}
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-slate-500">
            Tell the electrician what you need, where the
            work is located, and your expected budget.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025]">

          <div className="border-b border-white/[0.07] bg-white/[0.02] p-6">
            <div className="flex items-center gap-4">

              <div className="h-14 w-14 overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400">
                {electrician.avatar_url ? (
                  <img
                    src={electrician.avatar_url}
                    alt={getElectricianName()}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg font-black text-black">
                    {getElectricianName()
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-black">
                  {getElectricianName()}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {electrician.professional_title ||
                    "Electrical Professional"}
                </p>
              </div>

            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 p-6 sm:p-8"
          >

            {error && (
              <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.06] p-4 text-sm font-bold text-red-300">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4 text-sm font-bold text-emerald-300">
                ✓ {success}
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                Service title
              </label>

              <input
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                placeholder="e.g. House wiring"
                className="h-14 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/40"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                Service type
              </label>

              <select
                value={serviceType}
                onChange={(e) =>
                  setServiceType(e.target.value)
                }
                className="h-14 w-full rounded-2xl border border-white/[0.08] bg-[#0a0c0d] px-5 text-white outline-none focus:border-cyan-400/40"
              >
                <option value="">
                  Select service
                </option>
                <option value="House Wiring">
                  House Wiring
                </option>
                <option value="Fault Finding">
                  Fault Finding
                </option>
                <option value="Distribution Board Installation">
                  Distribution Board Installation
                </option>
                <option value="Lighting Installation">
                  Lighting Installation
                </option>
                <option value="Generator Changeover">
                  Generator Changeover
                </option>
                <option value="Solar Installation">
                  Solar Installation
                </option>
                <option value="Air Conditioner Wiring">
                  Air Conditioner Wiring
                </option>
                <option value="Electric Fence">
                  Electric Fence
                </option>
                <option value="Meter Board Installation">
                  Meter Board Installation
                </option>
                <option value="Conduit Installation">
                  Conduit Installation
                </option>
                <option value="Industrial Electrical Work">
                  Industrial Electrical Work
                </option>
                <option value="Other">
                  Other
                </option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                Describe the work
              </label>

              <textarea
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                placeholder="Explain what electrical work you need..."
                rows={6}
                className="w-full resize-none rounded-2xl border border-white/[0.08] bg-black/30 px-5 py-4 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/40"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                Service location
              </label>

              <input
                value={location}
                onChange={(e) =>
                  setLocation(e.target.value)
                }
                placeholder="e.g. Pokuase, Accra"
                className="h-14 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/40"
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-300">
                  Your budget (GHS)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={budget}
                  onChange={(e) =>
                    setBudget(e.target.value)
                  }
                  placeholder="e.g. 500"
                  className="h-14 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/40"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-300">
                  Preferred date
                </label>

                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) =>
                    setPreferredDate(e.target.value)
                  }
                  className="h-14 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-5 text-white outline-none transition focus:border-cyan-400/40"
                />
              </div>

            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 py-4 text-base font-black text-black shadow-xl shadow-cyan-500/10 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Sending Request..."
                : "Send Service Request →"}
            </button>

          </form>
        </div>

        <div className="mt-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 text-sm text-slate-500">
          🔒 Your request will be sent securely to the
          selected electrician. They can review and respond
          to your request.
        </div>

      </div>
    </main>
  );
}

