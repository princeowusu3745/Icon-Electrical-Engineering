"use client";

import Link from "next/link";
import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type Tab =
  | "Overview"
  | "My Jobs"
  | "Post a Job"
  | "Applications"
  | "Messages"
  | "Profile";

type JobStatus =
  | "open"
  | "reviewing"
  | "assigned"
  | "completed"
  | "cancelled"
  | string;

type ApplicationStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "withdrawn";

type JobRequest = {
  id: string;
  requester_id: string;
  helper_id: string | null;
  title: string;
  description: string | null;
  skill: string;
  city: string | null;
  area: string | null;
  location_address: string | null;
  scheduled_date: string | null;
  scheduled_time: string | null;
  budget_min: number | null;
  budget_max: number | null;
  electricians_needed: number;
  electricians_accepted: number;
  status: JobStatus;
  created_at: string;
};

type Application = {
  id: string;
  request_id: string;
  electrician_id: string;
  message: string | null;
  proposed_amount: number | null;
  status: ApplicationStatus;
  created_at: string;
};

const skills = [
  "House Wiring",
  "Fault Finding",
  "Distribution Board Installation",
  "Lighting Installation",
  "Generator Changeover",
  "Solar Installation",
  "Electric Fence",
  "Air Conditioner Wiring",
  "Socket & Switch Installation",
  "Conduit Installation",
  "Meter Board Installation",
  "Industrial Electrical Work",
  "Commercial Electrical Work",
  "Domestic Electrical Work",
  "Electrical Maintenance",
  "CCTV Installation",
];

const areas = [
  "Pokuase",
  "Kwabenya",
  "Amasaman",
  "Achimota",
  "Gbawe",
  "Madina",
  "Dansoman",
  "Kasoa",
  "Accra",
];

const tabs: { name: Tab; icon: string }[] = [
  { name: "Overview", icon: "⌂" },
  { name: "My Jobs", icon: "▣" },
  { name: "Post a Job", icon: "+" },
  { name: "Applications", icon: "◉" },
  { name: "Messages", icon: "◌" },
  { name: "Profile", icon: "●" },
];

function formatMoney(value: number) {
  return `₵${value.toLocaleString("en-GH")}`;
}

function formatBudget(min: number | null, max: number | null) {
  if (min !== null && max !== null) {
    return `${formatMoney(min)} - ${formatMoney(max)}`;
  }

  if (min !== null) {
    return `From ${formatMoney(min)}`;
  }

  if (max !== null) {
    return `Up to ${formatMoney(max)}`;
  }

  return "Budget not specified";
}

function formatDate(date: string | null) {
  if (!date) return "Flexible date";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function initials(name: string) {
  const result = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((item) => item[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return result || "CU";
}

function statusClasses(status: string) {
  switch (status.toLowerCase()) {
    case "open":
      return "bg-emerald-400/10 text-emerald-300";

    case "reviewing":
      return "bg-blue-400/10 text-blue-300";

    case "assigned":
      return "bg-cyan-400/10 text-cyan-300";

    case "completed":
      return "bg-purple-400/10 text-purple-300";

    case "cancelled":
      return "bg-red-400/10 text-red-300";

    default:
      return "bg-white/5 text-gray-400";
  }
}

function applicationStatusClasses(status: ApplicationStatus) {
  switch (status) {
    case "accepted":
      return "bg-emerald-400/10 text-emerald-300";

    case "rejected":
      return "bg-red-400/10 text-red-300";

    case "withdrawn":
      return "bg-gray-400/10 text-gray-400";

    default:
      return "bg-yellow-400/10 text-yellow-300";
  }
}

export default function CustomerDashboard() {
  const supabase = createSupabaseBrowserClient();

  const [tab, setTab] = useState<Tab>("Overview");

  const [userId, setUserId] = useState("");
  const [fullName, setFullName] = useState("Customer");
  const [email, setEmail] = useState("");

  const [jobs, setJobs] = useState<JobRequest[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedJob, setSelectedJob] =
    useState<JobRequest | null>(null);

  const [showJobModal, setShowJobModal] = useState(false);

  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobSkill, setJobSkill] = useState("House Wiring");
  const [jobArea, setJobArea] = useState("Pokuase");
  const [jobCity, setJobCity] = useState("Accra");
  const [jobAddress, setJobAddress] = useState("");
  const [jobDate, setJobDate] = useState("");
  const [jobTime, setJobTime] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [electriciansNeeded, setElectriciansNeeded] =
    useState("1");

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        window.location.href = "/login";
        return;
      }

      setUserId(user.id);
      setEmail(user.email ?? "");

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle();

      if (profileError) {
        console.warn(
          "Unable to load customer profile:",
          profileError
        );
      }

      if (profile?.full_name) {
        setFullName(profile.full_name);
      }

      const { data: customerJobs, error: jobsError } =
        await supabase
          .from("electrician_assistance_requests")
          .select(
            `
              id,
              requester_id,
              helper_id,
              title,
              description,
              skill,
              city,
              area,
              location_address,
              scheduled_date,
              scheduled_time,
              budget_min,
              budget_max,
              electricians_needed,
              electricians_accepted,
              status,
              created_at
            `
          )
          .eq("requester_id", user.id)
          .order("created_at", {
            ascending: false,
          });

      if (jobsError) {
        throw jobsError;
      }

      const safeJobs = (customerJobs ?? []) as JobRequest[];

      const jobIds = safeJobs.map((job) => job.id);

      let customerApplications: Application[] = [];

      if (jobIds.length > 0) {
        const {
          data: applicationData,
          error: applicationError,
        } = await supabase
          .from("electrician_assistance_applications")
          .select(
            `
              id,
              request_id,
              electrician_id,
              message,
              proposed_amount,
              status,
              created_at
            `
          )
          .in("request_id", jobIds)
          .order("created_at", {
            ascending: false,
          });

        if (applicationError) {
          throw applicationError;
        }

        customerApplications =
          (applicationData ?? []) as Application[];
      }

      setJobs(safeJobs);
      setApplications(customerApplications);
    } catch (err) {
      console.error("CUSTOMER DASHBOARD ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your customer dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function changeTab(nextTab: Tab) {
    clearMessages();
    setTab(nextTab);
  }

  function openPostJob() {
    clearMessages();
    setTab("Post a Job");
  }

  function openJob(job: JobRequest) {
    clearMessages();
    setSelectedJob(job);
    setShowJobModal(true);
  }

  function closeJobModal() {
    if (updating) return;

    setShowJobModal(false);
    setSelectedJob(null);
  }

  function resetJobForm() {
    setJobTitle("");
    setJobDescription("");
    setJobSkill("House Wiring");
    setJobArea("Pokuase");
    setJobCity("Accra");
    setJobAddress("");
    setJobDate("");
    setJobTime("");
    setBudgetMin("");
    setBudgetMax("");
    setElectriciansNeeded("1");
  }

  async function createJob(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    clearMessages();

    if (!userId) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    const title = jobTitle.trim();
    const description = jobDescription.trim();
    const city = jobCity.trim() || "Accra";
    const address = jobAddress.trim();

    if (title.length < 5) {
      setError("Please enter a proper job title.");
      return;
    }

    if (description.length < 10) {
      setError(
        "Please give the electrician more details about the work."
      );
      return;
    }

    const minimum =
      budgetMin.trim() === ""
        ? null
        : Number(budgetMin);

    const maximum =
      budgetMax.trim() === ""
        ? null
        : Number(budgetMax);

    if (
      minimum !== null &&
      (!Number.isFinite(minimum) || minimum < 0)
    ) {
      setError("Please enter a valid minimum budget.");
      return;
    }

    if (
      maximum !== null &&
      (!Number.isFinite(maximum) || maximum < 0)
    ) {
      setError("Please enter a valid maximum budget.");
      return;
    }

    if (
      minimum !== null &&
      maximum !== null &&
      maximum < minimum
    ) {
      setError(
        "Maximum budget cannot be lower than minimum budget."
      );
      return;
    }

    const needed = Number(electriciansNeeded);

    if (!Number.isInteger(needed) || needed < 1 || needed > 4) {
      setError(
        "Please select between 1 and 4 electricians."
      );
      return;
    }

    if (jobDate) {
      const selectedDate = new Date(`${jobDate}T00:00:00`);
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        setError("Job date cannot be in the past.");
        return;
      }
    }

    setSaving(true);

    try {
      const { data, error: insertError } =
        await supabase
          .from("electrician_assistance_requests")
          .insert({
            requester_id: userId,
            title,
            description,
            skill: jobSkill,
            city,
            area: jobArea,
            location_address: address || null,
            scheduled_date: jobDate || null,
            scheduled_time: jobTime || null,
            budget_min: minimum,
            budget_max: maximum,
            electricians_needed: needed,
            electricians_accepted: 0,
            status: "open",
          })
          .select(
            `
              id,
              requester_id,
              helper_id,
              title,
              description,
              skill,
              city,
              area,
              location_address,
              scheduled_date,
              scheduled_time,
              budget_min,
              budget_max,
              electricians_needed,
              electricians_accepted,
              status,
              created_at
            `
          )
          .single();

      if (insertError) {
        throw insertError;
      }

      if (!data) {
        throw new Error("The job was not created.");
      }

      const newJob = data as JobRequest;

      setJobs((current) => [newJob, ...current]);

      resetJobForm();

      setSuccess(
        "Your electrical job has been posted successfully."
      );

      setTab("My Jobs");
    } catch (err) {
      console.error("CREATE JOB ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to post your electrical job."
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateApplicationStatus(
    application: Application,
    status: "accepted" | "rejected"
  ) {
    clearMessages();

    const job = jobs.find(
      (item) => item.id === application.request_id
    );

    if (!job) {
      setError("The job connected to this application was not found.");
      return;
    }

    if (application.status !== "pending") {
      setError("This application has already been processed.");
      return;
    }

    if (
      job.status === "cancelled" ||
      job.status === "completed"
    ) {
      setError("This job is no longer accepting applications.");
      return;
    }

    setUpdating(true);

    try {
      if (status === "accepted") {
        const acceptedCount =
          Number(job.electricians_accepted || 0);

        const neededCount =
          Number(job.electricians_needed || 1);

        if (acceptedCount >= neededCount) {
          setError(
            "This job already has all the electricians it needs."
          );
          return;
        }

        const newAcceptedCount = acceptedCount + 1;

        const newJobStatus =
          newAcceptedCount >= neededCount
            ? "assigned"
            : "reviewing";

        const {
          error: applicationError,
        } = await supabase
          .from("electrician_assistance_applications")
          .update({
            status: "accepted",
          })
          .eq("id", application.id)
          .eq("request_id", job.id)
          .eq("status", "pending");

        if (applicationError) {
          throw applicationError;
        }

        const { error: jobError } =
          await supabase
            .from("electrician_assistance_requests")
            .update({
              electricians_accepted:
                newAcceptedCount,
              status: newJobStatus,

              /*
               * Kept for compatibility with your
               * existing database structure.
               *
               * NOTE:
               * helper_id stores one electrician only.
               * The application table remains the real
               * source for multiple accepted electricians.
               */
              helper_id: application.electrician_id,
            })
            .eq("id", job.id)
            .eq("requester_id", userId);

        if (jobError) {
          throw jobError;
        }

        setApplications((current) =>
          current.map((item) =>
            item.id === application.id
              ? {
                  ...item,
                  status: "accepted",
                }
              : item
          )
        );

        const updatedJob: JobRequest = {
          ...job,
          electricians_accepted:
            newAcceptedCount,
          status: newJobStatus,
          helper_id: application.electrician_id,
        };

        setJobs((current) =>
          current.map((item) =>
            item.id === job.id
              ? updatedJob
              : item
          )
        );

        setSelectedJob((current) =>
          current?.id === job.id
            ? updatedJob
            : current
        );

        setSuccess(
          "Electrician accepted successfully."
        );
      } else {
        const {
          error: applicationError,
        } = await supabase
          .from("electrician_assistance_applications")
          .update({
            status: "rejected",
          })
          .eq("id", application.id)
          .eq("request_id", job.id)
          .eq("status", "pending");

        if (applicationError) {
          throw applicationError;
        }

        setApplications((current) =>
          current.map((item) =>
            item.id === application.id
              ? {
                  ...item,
                  status: "rejected",
                }
              : item
          )
        );

        setSuccess("Application rejected.");
      }
    } catch (err) {
      console.error(
        "UPDATE APPLICATION ERROR:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update this electrician application."
      );

      /*
       * Reload so the UI cannot remain out of sync
       * with Supabase after a partial database update.
       */
      await loadDashboard();
    } finally {
      setUpdating(false);
    }
  }

  async function cancelJob(job: JobRequest) {
    clearMessages();

    if (!userId) {
      setError("Your session has expired.");
      return;
    }

    if (
      job.status === "completed" ||
      job.status === "cancelled"
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Cancel "${job.title}"?\n\nThis action will close the job request.`
    );

    if (!confirmed) return;

    setUpdating(true);

    try {
      const { error: updateError } =
        await supabase
          .from("electrician_assistance_requests")
          .update({
            status: "cancelled",
          })
          .eq("id", job.id)
          .eq("requester_id", userId);

      if (updateError) {
        throw updateError;
      }

      const updatedJob: JobRequest = {
        ...job,
        status: "cancelled",
      };

      setJobs((current) =>
        current.map((item) =>
          item.id === job.id
            ? updatedJob
            : item
        )
      );

      setSelectedJob((current) =>
        current?.id === job.id
          ? updatedJob
          : current
      );

      setSuccess("Job cancelled successfully.");
    } catch (err) {
      console.error("CANCEL JOB ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to cancel this job."
      );

      await loadDashboard();
    } finally {
      setUpdating(false);
    }
  }

  async function refreshDashboard() {
    clearMessages();
    await loadDashboard();
    setSuccess("Dashboard refreshed.");
  }

  const openJobs = useMemo(
    () =>
      jobs.filter(
        (job) =>
          job.status === "open" ||
          job.status === "reviewing"
      ).length,
    [jobs]
  );

  const assignedJobs = useMemo(
    () =>
      jobs.filter(
        (job) => job.status === "assigned"
      ).length,
    [jobs]
  );

  const completedJobs = useMemo(
    () =>
      jobs.filter(
        (job) => job.status === "completed"
      ).length,
    [jobs]
  );

  const pendingApplications = useMemo(
    () =>
      applications.filter(
        (application) =>
          application.status === "pending"
      ).length,
    [applications]
  );

  function getApplicationsForJob(jobId: string) {
    return applications.filter(
      (application) =>
        application.request_id === jobId
    );
  }

  return (
    <main className="min-h-screen bg-[#030506] text-white">
      <div className="flex min-h-screen">

        {/* DESKTOP SIDEBAR */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:border-r lg:border-white/5 lg:bg-black/30 lg:p-5">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-4"
          >
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-emerald-400/20 bg-emerald-400/5">
              <img
                src="/logo.png"
                alt="ICON"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <div className="text-xs font-black tracking-[0.2em]">
                ICON
              </div>

              <div className="text-[8px] tracking-[0.2em] text-emerald-300">
                CUSTOMER
              </div>
            </div>
          </Link>

          <div className="mt-8 rounded-2xl border border-emerald-400/10 bg-emerald-400/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 font-black text-black">
                {initials(fullName)}
              </div>

              <div className="min-w-0">
                <div className="truncate text-sm font-black">
                  {fullName}
                </div>

                <div className="mt-1 truncate text-[10px] text-gray-600">
                  Customer account
                </div>
              </div>
            </div>
          </div>

          <nav className="mt-7 space-y-1.5">
            {tabs.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => changeTab(item.name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition ${
                  tab === item.name
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "text-gray-600 hover:bg-white/[0.03] hover:text-white"
                }`}
              >
                <span className="w-5 text-center text-base">
                  {item.icon}
                </span>

                <span>{item.name}</span>

                {item.name === "Applications" &&
                  pendingApplications > 0 && (
                    <span className="ml-auto rounded-full bg-blue-400/10 px-2 py-0.5 text-[9px] font-black text-blue-300">
                      {pendingApplications}
                    </span>
                  )}
              </button>
            ))}
          </nav>

          <div className="mt-auto space-y-2">
            <button
              type="button"
              onClick={refreshDashboard}
              disabled={loading}
              className="w-full rounded-xl border border-white/5 px-4 py-3 text-xs font-bold text-gray-600 transition hover:border-white/10 hover:text-white disabled:opacity-40"
            >
              ↻ Refresh Dashboard
            </button>

            <Link
              href="/"
              className="block rounded-xl border border-white/5 px-4 py-3 text-center text-xs font-bold text-gray-600 transition hover:border-white/10 hover:text-white"
            >
              ← Back to Website
            </Link>
          </div>
        </aside>

        {/* MAIN */}
        <section className="min-w-0 flex-1">

          {/* HEADER */}
          <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030506]/95 px-5 py-4 backdrop-blur-xl sm:px-8">
            <div className="flex items-center justify-between gap-4">

              <div className="min-w-0">
                <div className="text-[9px] uppercase tracking-[0.25em] text-gray-600">
                  ICON Customer Workspace
                </div>

                <h1 className="mt-1 truncate text-lg font-black sm:text-xl">
                  {tab}
                </h1>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={openPostJob}
                  className="rounded-full bg-emerald-400 px-4 py-2.5 text-xs font-black text-black transition hover:bg-emerald-300"
                >
                  + Post Job
                </button>

                <div className="hidden h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 text-sm font-black text-black sm:flex">
                  {initials(fullName)}
                </div>
              </div>
            </div>

            {/* MOBILE NAV */}
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {tabs.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => changeTab(item.name)}
                  className={`shrink-0 rounded-full px-4 py-2 text-[10px] font-black transition ${
                    tab === item.name
                      ? "bg-emerald-400 text-black"
                      : "border border-white/10 bg-white/[0.03] text-gray-500"
                  }`}
                >
                  {item.icon} {item.name}
                </button>
              ))}
            </div>
          </header>

          {/* ALERTS */}
          <div className="px-5 sm:px-8 lg:px-10">
            {error && (
              <div className="mt-5 flex items-start justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 p-4">
                <div>
                  <div className="text-xs font-black text-red-300">
                    Something went wrong
                  </div>

                  <p className="mt-1 text-xs leading-6 text-red-300/80">
                    {error}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setError("")}
                  className="shrink-0 text-xs font-black text-red-400"
                >
                  ×
                </button>
              </div>
            )}

            {success && (
              <div className="mt-5 flex items-start justify-between gap-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
                <div>
                  <div className="text-xs font-black text-emerald-300">
                    Success
                  </div>

                  <p className="mt-1 text-xs text-emerald-300/80">
                    {success}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSuccess("")}
                  className="shrink-0 text-xs font-black text-emerald-400"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          {/* CONTENT */}
          <div className="p-5 sm:p-8 lg:p-10">
            {loading ? (
              <div className="flex min-h-[500px] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-emerald-400" />

                  <p className="mt-4 text-xs text-gray-600">
                    Loading your workspace...
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* OVERVIEW */}
                {tab === "Overview" && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                      {[
                        ["My Jobs", jobs.length],
                        ["Open", openJobs],
                        ["Assigned", assignedJobs],
                        ["Completed", completedJobs],
                        ["Pending", pendingApplications],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-emerald-400/20"
                        >
                          <div className="text-[10px] uppercase tracking-wider text-gray-600">
                            {label}
                          </div>

                          <div className="mt-5 text-3xl font-black">
                            {value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 overflow-hidden rounded-[2rem] border border-emerald-400/10 bg-gradient-to-r from-emerald-500/10 via-cyan-400/10 to-blue-400/5 p-7 sm:p-10">
                      <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-300">
                        Need an electrician?
                      </p>

                      <h2 className="mt-3 max-w-3xl text-2xl font-black sm:text-4xl">
                        Post your electrical job and let qualified electricians apply.
                      </h2>

                      <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-500">
                        Tell electricians what work you need,
                        where the job is, your preferred schedule,
                        and your budget.
                      </p>

                      <button
                        type="button"
                        onClick={openPostJob}
                        className="mt-6 rounded-full bg-emerald-400 px-6 py-3 text-sm font-black text-black transition hover:-translate-y-0.5 hover:bg-emerald-300"
                      >
                        + Post Electrical Job
                      </button>
                    </div>

                    <div className="mt-10">
                      <div className="flex items-center justify-between">
                        <h2 className="text-xl font-black">
                          Recent Jobs
                        </h2>

                        <button
                          type="button"
                          onClick={() => changeTab("My Jobs")}
                          className="text-xs font-bold text-emerald-300"
                        >
                          View All →
                        </button>
                      </div>

                      <div className="mt-5 space-y-3">
                        {jobs.slice(0, 3).map((job) => (
                          <button
                            key={job.id}
                            type="button"
                            onClick={() => openJob(job)}
                            className="flex w-full items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5 text-left transition hover:border-emerald-400/20 hover:bg-white/[0.04]"
                          >
                            <div className="min-w-0">
                              <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[9px] font-black text-emerald-300">
                                {job.skill}
                              </span>

                              <h3 className="mt-3 truncate text-sm font-black">
                                {job.title}
                              </h3>

                              <p className="mt-1 text-xs text-gray-600">
                                {job.area || "Area not specified"},{" "}
                                {job.city || "Ghana"}
                              </p>
                            </div>

                            <span
                              className={`shrink-0 rounded-full px-3 py-1 text-[9px] font-black uppercase ${statusClasses(
                                job.status
                              )}`}
                            >
                              {job.status}
                            </span>
                          </button>
                        ))}

                        {jobs.length === 0 && (
                          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-10 text-center">
                            <div className="text-3xl">
                              ⚡
                            </div>

                            <h3 className="mt-4 font-black">
                              No jobs yet
                            </h3>

                            <p className="mt-2 text-xs text-gray-600">
                              Post your first electrical job.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* POST JOB */}
                {tab === "Post a Job" && (
                  <>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-300">
                        Electrical Marketplace
                      </p>

                      <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                        Post an Electrical Job
                      </h2>

                      <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                        Qualified electricians can see your request
                        and apply for the work.
                      </p>
                    </div>

                    <form
                      onSubmit={createJob}
                      className="mt-7 rounded-3xl border border-emerald-400/10 bg-emerald-400/[0.025] p-6 sm:p-8"
                    >
                      <div className="grid gap-5 sm:grid-cols-2">

                        <div className="sm:col-span-2">
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            Job Title *
                          </label>

                          <input
                            value={jobTitle}
                            onChange={(event) =>
                              setJobTitle(event.target.value)
                            }
                            required
                            maxLength={120}
                            placeholder="e.g. Complete wiring for 3-bedroom house"
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-700 focus:border-emerald-400"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            Electrical Skill *
                          </label>

                          <select
                            value={jobSkill}
                            onChange={(event) =>
                              setJobSkill(event.target.value)
                            }
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none focus:border-emerald-400"
                          >
                            {skills.map((skill) => (
                              <option
                                key={skill}
                                value={skill}
                                className="bg-zinc-900"
                              >
                                {skill}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            Area *
                          </label>

                          <select
                            value={jobArea}
                            onChange={(event) =>
                              setJobArea(event.target.value)
                            }
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none focus:border-emerald-400"
                          >
                            {areas.map((area) => (
                              <option
                                key={area}
                                value={area}
                                className="bg-zinc-900"
                              >
                                {area}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            Job Description *
                          </label>

                          <textarea
                            value={jobDescription}
                            onChange={(event) =>
                              setJobDescription(
                                event.target.value
                              )
                            }
                            required
                            maxLength={3000}
                            rows={6}
                            placeholder="Describe exactly what you need the electrician to do..."
                            className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-700 focus:border-emerald-400"
                          />

                          <div className="mt-2 text-right text-[9px] text-gray-700">
                            {jobDescription.length}/3000
                          </div>
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            City *
                          </label>

                          <input
                            value={jobCity}
                            onChange={(event) =>
                              setJobCity(event.target.value)
                            }
                            required
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none focus:border-emerald-400"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            Exact Location
                          </label>

                          <input
                            value={jobAddress}
                            onChange={(event) =>
                              setJobAddress(event.target.value)
                            }
                            placeholder="Street / house location"
                            maxLength={250}
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-700 focus:border-emerald-400"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            Preferred Date
                          </label>

                          <input
                            type="date"
                            min={new Date()
                              .toISOString()
                              .split("T")[0]}
                            value={jobDate}
                            onChange={(event) =>
                              setJobDate(event.target.value)
                            }
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none focus:border-emerald-400"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            Preferred Time
                          </label>

                          <input
                            type="time"
                            value={jobTime}
                            onChange={(event) =>
                              setJobTime(event.target.value)
                            }
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none focus:border-emerald-400"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            Minimum Budget
                          </label>

                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={budgetMin}
                            onChange={(event) =>
                              setBudgetMin(event.target.value)
                            }
                            placeholder="e.g. 500"
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-700 focus:border-emerald-400"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            Maximum Budget
                          </label>

                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={budgetMax}
                            onChange={(event) =>
                              setBudgetMax(event.target.value)
                            }
                            placeholder="e.g. 1500"
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-700 focus:border-emerald-400"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-300">
                            Electricians Needed *
                          </label>

                          <select
                            value={electriciansNeeded}
                            onChange={(event) =>
                              setElectriciansNeeded(
                                event.target.value
                              )
                            }
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none focus:border-emerald-400"
                          >
                            {[1, 2, 3, 4].map((number) => (
                              <option
                                key={number}
                                value={number}
                                className="bg-zinc-900"
                              >
                                {number} electrician
                                {number > 1 ? "s" : ""}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="mt-7 flex flex-wrap gap-3">
                        <button
                          type="submit"
                          disabled={saving}
                          className="rounded-xl bg-emerald-400 px-7 py-3.5 text-xs font-black text-black transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {saving
                            ? "Posting Job..."
                            : "Post Electrical Job"}
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            resetJobForm();
                            changeTab("Overview");
                          }}
                          className="rounded-xl border border-white/10 px-7 py-3.5 text-xs font-black text-gray-400 transition hover:bg-white/5 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </>
                )}

                {/* MY JOBS */}
                {tab === "My Jobs" && (
                  <>
                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-300">
                          Your Electrical Jobs
                        </p>

                        <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                          My Jobs
                        </h2>

                        <p className="mt-2 text-sm text-gray-600">
                          Track your jobs and review electrician applications.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={openPostJob}
                        className="rounded-xl bg-emerald-400 px-5 py-3 text-xs font-black text-black"
                      >
                        + New Job
                      </button>
                    </div>

                    <div className="mt-7 space-y-4">
                      {jobs.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-10 text-center">
                          <div className="text-3xl">
                            ⚡
                          </div>

                          <h3 className="mt-4 font-black">
                            No electrical jobs yet
                          </h3>

                          <p className="mt-2 text-xs text-gray-600">
                            Post a job and electricians will be able to apply.
                          </p>

                          <button
                            type="button"
                            onClick={openPostJob}
                            className="mt-6 rounded-xl bg-emerald-400 px-5 py-3 text-xs font-black text-black"
                          >
                            Post First Job
                          </button>
                        </div>
                      ) : (
                        jobs.map((job) => {
                          const jobApplications =
                            getApplicationsForJob(job.id);

                          return (
                            <div
                              key={job.id}
                              className="rounded-2xl border border-white/10 bg-white/[0.025] p-6"
                            >
                              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[9px] font-black text-emerald-300">
                                      {job.skill}
                                    </span>

                                    <span
                                      className={`rounded-full px-3 py-1 text-[9px] font-black uppercase ${statusClasses(
                                        job.status
                                      )}`}
                                    >
                                      {job.status}
                                    </span>
                                  </div>

                                  <h3 className="mt-3 text-lg font-black">
                                    {job.title}
                                  </h3>

                                  <p className="mt-2 text-xs text-gray-600">
                                    {job.area || "Area not specified"},{" "}
                                    {job.city || "Ghana"}
                                  </p>

                                  <p className="mt-1 text-[10px] text-gray-700">
                                    Posted{" "}
                                    {formatDate(
                                      job.created_at.split("T")[0]
                                    )}
                                  </p>
                                </div>

                                <div className="text-left md:text-right">
                                  <div className="text-[9px] uppercase tracking-widest text-gray-700">
                                    Budget
                                  </div>

                                  <div className="mt-1 font-black text-emerald-300">
                                    {formatBudget(
                                      job.budget_min,
                                      job.budget_max
                                    )}
                                  </div>

                                  <div className="mt-2 text-[10px] text-gray-600">
                                    {job.electricians_accepted}/
                                    {job.electricians_needed} accepted
                                  </div>

                                  <div className="mt-1 text-[10px] font-bold text-blue-300">
                                    {jobApplications.length} application
                                    {jobApplications.length === 1
                                      ? ""
                                      : "s"}
                                  </div>
                                </div>
                              </div>

                              <div className="mt-5 flex flex-wrap gap-3">
                                <button
                                  type="button"
                                  onClick={() => openJob(job)}
                                  className="rounded-xl bg-emerald-400 px-5 py-3 text-xs font-black text-black transition hover:bg-emerald-300"
                                >
                                  View Job & Applications
                                </button>

                                {job.status !== "completed" &&
                                  job.status !== "cancelled" && (
                                    <button
                                      type="button"
                                      disabled={updating}
                                      onClick={() =>
                                        cancelJob(job)
                                      }
                                      className="rounded-xl border border-red-400/20 bg-red-400/5 px-5 py-3 text-xs font-black text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                                    >
                                      Cancel Job
                                    </button>
                                  )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                )}

                {/* APPLICATIONS */}
                {tab === "Applications" && (
                  <>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-300">
                        Electrician Applications
                      </p>

                      <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                        Applications
                      </h2>

                      <p className="mt-2 text-sm text-gray-600">
                        Review electricians who applied to your jobs.
                      </p>
                    </div>

                    <div className="mt-7 space-y-4">
                      {applications.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-10 text-center">
                          <div className="text-3xl">
                            ◉
                          </div>

                          <h3 className="mt-4 font-black">
                            No applications yet
                          </h3>

                          <p className="mt-2 text-xs text-gray-600">
                            Applications from electricians will appear here.
                          </p>
                        </div>
                      ) : (
                        applications.map((application) => {
                          const job = jobs.find(
                            (item) =>
                              item.id ===
                              application.request_id
                          );

                          if (!job) return null;

                          return (
                            <div
                              key={application.id}
                              className="rounded-2xl border border-white/10 bg-white/[0.025] p-6"
                            >
                              <div className="flex flex-col justify-between gap-5 md:flex-row">
                                <div className="min-w-0">
                                  <span className="rounded-full bg-blue-400/10 px-3 py-1 text-[9px] font-black text-blue-300">
                                    {job.skill}
                                  </span>

                                  <h3 className="mt-3 font-black">
                                    {job.title}
                                  </h3>

                                  <p className="mt-2 text-xs text-gray-600">
                                    Electrician ID:{" "}
                                    {application.electrician_id.slice(
                                      0,
                                      8
                                    )}
                                    ...
                                  </p>
                                </div>

                                <div className="text-left md:text-right">
                                  <div className="text-[9px] uppercase tracking-widest text-gray-700">
                                    Proposed Amount
                                  </div>

                                  <div className="mt-1 text-lg font-black text-emerald-300">
                                    {application.proposed_amount !==
                                    null
                                      ? formatMoney(
                                          application.proposed_amount
                                        )
                                      : "Not specified"}
                                  </div>
                                </div>
                              </div>

                              {application.message && (
                                <div className="mt-5 rounded-xl bg-white/[0.025] p-4">
                                  <div className="text-[9px] uppercase tracking-widest text-gray-700">
                                    Electrician Message
                                  </div>

                                  <p className="mt-2 text-xs leading-6 text-gray-500">
                                    {application.message}
                                  </p>
                                </div>
                              )}

                              <div className="mt-5 flex flex-wrap items-center gap-3">
                                <span
                                  className={`rounded-full px-3 py-1 text-[9px] font-black uppercase ${applicationStatusClasses(
                                    application.status
                                  )}`}
                                >
                                  {application.status}
                                </span>

                                {application.status ===
                                  "pending" &&
                                  job.status !==
                                    "cancelled" &&
                                  job.status !==
                                    "completed" && (
                                    <>
                                      <button
                                        type="button"
                                        disabled={updating}
                                        onClick={() =>
                                          updateApplicationStatus(
                                            application,
                                            "accepted"
                                          )
                                        }
                                        className="ml-auto rounded-xl bg-emerald-400 px-5 py-3 text-[10px] font-black text-black transition hover:bg-emerald-300 disabled:opacity-50"
                                      >
                                        {updating
                                          ? "Updating..."
                                          : "Accept Electrician"}
                                      </button>

                                      <button
                                        type="button"
                                        disabled={updating}
                                        onClick={() =>
                                          updateApplicationStatus(
                                            application,
                                            "rejected"
                                          )
                                        }
                                        className="rounded-xl border border-red-400/20 bg-red-400/5 px-5 py-3 text-[10px] font-black text-red-300 disabled:opacity-50"
                                      >
                                        Reject
                                      </button>
                                    </>
                                  )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                )}

                {/* MESSAGES */}
                {tab === "Messages" && (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-10 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-3xl">
                      💬
                    </div>

                    <h2 className="mt-5 text-2xl font-black">
                      Messages
                    </h2>

                    <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-gray-600">
                      Your customer-to-electrician messaging area
                      will appear here.
                    </p>

                    <div className="mx-auto mt-6 max-w-md rounded-xl border border-cyan-400/10 bg-cyan-400/5 p-4 text-left">
                      <p className="text-xs leading-6 text-gray-500">
                        Once messaging is connected to Supabase,
                        customers will be able to discuss job details,
                        negotiate prices, and communicate with accepted
                        electricians from this workspace.
                      </p>
                    </div>
                  </div>
                )}

                {/* PROFILE */}
                {tab === "Profile" && (
                  <div className="max-w-3xl">
                    <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-7 sm:p-9">
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 text-2xl font-black text-black">
                          {initials(fullName)}
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs uppercase tracking-widest text-gray-600">
                            Customer Profile
                          </p>

                          <h2 className="mt-1 truncate text-2xl font-black">
                            {fullName}
                          </h2>

                          <p className="mt-1 text-xs text-emerald-300">
                            Customer Account
                          </p>
                        </div>
                      </div>

                      <div className="mt-8 space-y-3">
                        <div className="rounded-2xl border border-white/5 bg-black/20 p-5">
                          <div className="text-[9px] uppercase tracking-widest text-gray-700">
                            Full Name
                          </div>

                          <div className="mt-2 text-sm font-bold text-gray-300">
                            {fullName}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-white/5 bg-black/20 p-5">
                          <div className="text-[9px] uppercase tracking-widest text-gray-700">
                            Email
                          </div>

                          <div className="mt-2 break-all text-sm font-bold text-gray-300">
                            {email || "Email not available"}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-emerald-400/10 bg-emerald-400/5 p-5">
                          <h3 className="font-black text-emerald-200">
                            ICON Electrical Services
                          </h3>

                          <p className="mt-2 text-xs leading-6 text-gray-600">
                            Your customer profile is used when posting
                            electrical jobs and communicating with
                            electricians.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>

      {/* JOB MODAL */}
      {showJobModal && selectedJob && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeJobModal();
            }
          }}
        >
          <div className="my-8 w-full max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-[#080b0d] shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-start justify-between gap-5 border-b border-white/10 p-6 sm:p-7">
              <div className="min-w-0">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[9px] font-black uppercase tracking-wider text-emerald-300">
                    {selectedJob.skill}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-[9px] font-black uppercase ${statusClasses(
                      selectedJob.status
                    )}`}
                  >
                    {selectedJob.status}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-black sm:text-2xl">
                  {selectedJob.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeJobModal}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                ×
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="max-h-[75vh] overflow-y-auto p-6 sm:p-7">

              <div className="rounded-2xl border border-white/5 bg-white/[0.025] p-5">
                <div className="text-[9px] font-black uppercase tracking-widest text-gray-700">
                  Job Description
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-400">
                  {selectedJob.description ||
                    "No description provided."}
                </p>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/5 bg-white/[0.025] p-4">
                  <div className="text-[9px] uppercase tracking-widest text-gray-700">
                    Location
                  </div>

                  <div className="mt-2 text-sm font-bold text-gray-300">
                    {selectedJob.area || "Area not specified"},{" "}
                    {selectedJob.city || "Ghana"}
                  </div>

                  {selectedJob.location_address && (
                    <div className="mt-1 text-xs text-gray-600">
                      {selectedJob.location_address}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-white/5 bg-white/[0.025] p-4">
                  <div className="text-[9px] uppercase tracking-widest text-gray-700">
                    Budget
                  </div>

                  <div className="mt-2 text-sm font-black text-emerald-300">
                    {formatBudget(
                      selectedJob.budget_min,
                      selectedJob.budget_max
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-white/5 bg-white/[0.025] p-4">
                  <div className="text-[9px] uppercase tracking-widest text-gray-700">
                    Schedule
                  </div>

                  <div className="mt-2 text-sm font-bold text-gray-300">
                    {formatDate(
                      selectedJob.scheduled_date
                    )}
                  </div>

                  {selectedJob.scheduled_time && (
                    <div className="mt-1 text-xs text-gray-600">
                      {selectedJob.scheduled_time}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-white/5 bg-white/[0.025] p-4">
                  <div className="text-[9px] uppercase tracking-widest text-gray-700">
                    Electricians
                  </div>

                  <div className="mt-2 text-sm font-black text-blue-300">
                    {selectedJob.electricians_accepted}/
                    {selectedJob.electricians_needed}
                  </div>
                </div>
              </div>

              {/* APPLICATIONS */}
              <div className="mt-7">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <h3 className="text-lg font-black">
                    Electrician Applications
                  </h3>

                  <span className="text-xs text-gray-600">
                    {
                      getApplicationsForJob(
                        selectedJob.id
                      ).length
                    }{" "}
                    received
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {getApplicationsForJob(
                    selectedJob.id
                  ).length === 0 ? (
                    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-7 text-center">
                      <div className="text-3xl">
                        👷
                      </div>

                      <p className="mt-3 text-sm font-bold text-gray-400">
                        No electrician has applied yet.
                      </p>

                      <p className="mt-2 text-xs leading-6 text-gray-700">
                        Keep the request open and applications will
                        appear here.
                      </p>
                    </div>
                  ) : (
                    getApplicationsForJob(
                      selectedJob.id
                    ).map((application) => (
                      <div
                        key={application.id}
                        className="rounded-2xl border border-white/5 bg-black/20 p-5"
                      >
                        <div className="flex flex-col justify-between gap-4 md:flex-row">
                          <div>
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-400/20 to-cyan-400/20 text-sm">
                                👷
                              </div>

                              <div>
                                <div className="text-sm font-black">
                                  Electrician
                                </div>

                                <div className="mt-1 text-[10px] text-gray-600">
                                  ID:{" "}
                                  {application.electrician_id.slice(
                                    0,
                                    12
                                  )}
                                  ...
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="text-left md:text-right">
                            <div className="text-[9px] uppercase tracking-widest text-gray-700">
                              Proposed Amount
                            </div>

                            <div className="mt-1 font-black text-emerald-300">
                              {application.proposed_amount !==
                              null
                                ? formatMoney(
                                    application.proposed_amount
                                  )
                                : "Not specified"}
                            </div>
                          </div>
                        </div>

                        {application.message && (
                          <div className="mt-4 rounded-xl bg-white/[0.025] p-3">
                            <div className="text-[9px] uppercase tracking-widest text-gray-700">
                              Message
                            </div>

                            <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-gray-500">
                              {application.message}
                            </p>
                          </div>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-[9px] font-black uppercase ${applicationStatusClasses(
                              application.status
                            )}`}
                          >
                            {application.status}
                          </span>

                          {application.status ===
                            "pending" &&
                            selectedJob.status !==
                              "cancelled" &&
                            selectedJob.status !==
                              "completed" && (
                              <>
                                <button
                                  type="button"
                                  disabled={updating}
                                  onClick={() =>
                                    updateApplicationStatus(
                                      application,
                                      "accepted"
                                    )
                                  }
                                  className="ml-auto rounded-lg bg-emerald-400 px-4 py-2 text-[10px] font-black text-black transition hover:bg-emerald-300 disabled:opacity-50"
                                >
                                  Accept
                                </button>

                                <button
                                  type="button"
                                  disabled={updating}
                                  onClick={() =>
                                    updateApplicationStatus(
                                      application,
                                      "rejected"
                                    )
                                  }
                                  className="rounded-lg border border-red-400/20 bg-red-400/5 px-4 py-2 text-[10px] font-black text-red-300 disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* MODAL ACTIONS */}
              <div className="mt-7 flex flex-wrap gap-3 border-t border-white/5 pt-6">
                {selectedJob.status !== "completed" &&
                  selectedJob.status !== "cancelled" && (
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() =>
                        cancelJob(selectedJob)
                      }
                      className="rounded-xl border border-red-400/20 bg-red-400/5 px-5 py-3 text-xs font-black text-red-300 disabled:opacity-50"
                    >
                      Cancel Job
                    </button>
                  )}

                <button
                  type="button"
                  onClick={closeJobModal}
                  className="rounded-xl border border-white/10 px-5 py-3 text-xs font-black text-gray-400 transition hover:bg-white/5 hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}