
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type Role = "customer" | "electrician" | "seller";

const electricianSkills = [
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

const serviceAreas = [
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

const experienceOptions = [
  "Less than 1 year",
  "1 - 2 years",
  "3 - 5 years",
  "6 - 10 years",
  "10+ years",
];

const availabilityOptions = [
  {
    value: "available",
    label: "Available",
    description: "Ready to receive jobs",
  },
  {
    value: "busy",
    label: "Busy",
    description: "Currently working",
  },
  {
    value: "offline",
    label: "Offline",
    description: "Not accepting jobs",
  },
];

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState<Role>("customer");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [city, setCity] = useState("Accra");
  const [area, setArea] = useState("");
  const [bio, setBio] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [professionalTitle, setProfessionalTitle] = useState("");
  const [experience, setExperience] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");

  const [skills, setSkills] = useState<string[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);

  const [availability, setAvailability] = useState("offline");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function changeRole(newRole: Role) {
    setRole(newRole);
    setError("");
  }

  function toggleSkill(skill: string) {
    setSkills((current) =>
      current.includes(skill)
        ? current.filter((item) => item !== skill)
        : [...current, skill]
    );
  }

  function toggleArea(selectedArea: string) {
    setSelectedAreas((current) =>
      current.includes(selectedArea)
        ? current.filter((item) => item !== selectedArea)
        : [...current, selectedArea]
    );
  }

  function getYearsExperience(value: string) {
    switch (value) {
      case "Less than 1 year":
        return 0;
      case "1 - 2 years":
        return 2;
      case "3 - 5 years":
        return 5;
      case "6 - 10 years":
        return 10;
      case "10+ years":
        return 10;
      default:
        return 0;
    }
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      setLoading(false);
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    if (role === "electrician") {
      if (!professionalTitle.trim()) {
        setError("Please select your professional title.");
        setLoading(false);
        return;
      }

      if (!experience) {
        setError("Please select your experience.");
        setLoading(false);
        return;
      }

      if (skills.length === 0) {
        setError("Please select at least one electrical skill.");
        setLoading(false);
        return;
      }

      if (selectedAreas.length === 0) {
        setError("Please select at least one service area.");
        setLoading(false);
        return;
      }
    }

    try {
      const supabase = createSupabaseBrowserClient();

      const { data, error: signUpError } =
        await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
              role,
              city: city.trim(),
              area: area.trim(),
              bio: bio.trim(),
              business_name: businessName.trim(),
              professional_title: professionalTitle.trim(),

              years_experience:
                role === "electrician"
                  ? getYearsExperience(experience)
                  : 0,

              hourly_rate:
                role === "electrician" && hourlyRate
                  ? Number(hourlyRate)
                  : null,

              skills: role === "electrician" ? skills : [],

              service_areas:
                role === "electrician"
                  ? selectedAreas
                  : [],

              availability_status:
                role === "electrician"
                  ? availability
                  : "offline",
            },
          },
        });

      if (signUpError) {
        console.error("REGISTRATION ERROR:", signUpError);

        setError(signUpError.message);
        setLoading(false);
        return;
      }

      if (!data.user) {
        setError("Registration failed. Please try again.");
        setLoading(false);
        return;
      }

      setLoading(false);

      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("UNEXPECTED REGISTRATION ERROR:", err);

      setError(
        "Something went wrong. Please check your connection and try again."
      );

      setLoading(false);
    }
  }

  const roleConfig = {
    customer: {
      label: "Customer",
      icon: "◉",
      description:
        "Find electricians, request services, buy products and manage your jobs.",
    },

    electrician: {
      label: "Electrician",
      icon: "⚡",
      description:
        "Find customers, receive jobs and work with other electricians.",
    },

    seller: {
      label: "Seller",
      icon: "▣",
      description:
        "Sell electrical products and manage your business.",
    },
  };

  const currentRole = roleConfig[role];

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">

      {/* BACKGROUND IMAGE */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/signin-bg.jpg')",
        }}
      />

      {/* DARK OVERLAY */}
      <div className="absolute inset-0 bg-black/80" />

      {/* LIGHT EFFECTS */}
      <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl" />

      {/* CONTENT */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">

        <div className="grid w-full max-w-7xl overflow-hidden rounded-[2rem] border border-white/10 bg-black/45 shadow-2xl backdrop-blur-xl lg:grid-cols-[0.85fr_1.15fr]">

          {/* LEFT BRAND */}
          <section className="hidden min-h-[850px] flex-col justify-between border-r border-white/10 p-10 lg:flex xl:p-14">

            <div>

              {/* LOGO */}
              <div className="mb-10">
                <img
                  src="/logo.png"
                  alt="Icon Electrical Engineering"
                  className="h-20 w-auto object-contain"
                />
              </div>

              <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-cyan-300">
                Join ICON Electrical
              </p>

              <h2 className="text-5xl font-black leading-tight xl:text-6xl">
                Build.
                <span className="block bg-gradient-to-r from-cyan-300 via-white to-amber-300 bg-clip-text text-transparent">
                  Connect.
                </span>
                <span className="block">
                  Power.
                </span>
              </h2>

              <p className="mt-6 max-w-md text-lg leading-8 text-zinc-300">
                Create your ICON account and connect with customers,
                professional electricians and electrical businesses
                across Ghana.
              </p>

            </div>

            {/* FEATURES */}
            <div className="space-y-3">

              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-xl">
                  ⚡
                </div>

                <div>
                  <p className="text-sm font-bold">
                    Professional Network
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    Connect with electrical professionals
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-300/10 text-xl">
                  🛡️
                </div>

                <div>
                  <p className="text-sm font-bold">
                    Trusted Platform
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    Built for safe and reliable services
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-xl">
                  🔧
                </div>

                <div>
                  <p className="text-sm font-bold">
                    Electrical Marketplace
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    Services, jobs and electrical products
                  </p>
                </div>
              </div>

            </div>
          </section>

          {/* SIGN UP */}
          <section className="flex items-center justify-center p-5 sm:p-8 lg:p-10 xl:p-12">

            <div className="w-full max-w-2xl">

              {/* MOBILE LOGO */}
              <div className="mb-8 text-center lg:hidden">
                <img
                  src="/logo.png"
                  alt="Icon Electrical Engineering"
                  className="mx-auto h-20 w-auto object-contain"
                />
              </div>

              {/* HEADER */}
              <div className="mb-7">

                <div className="mb-4 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
                  Create Account
                </div>

                <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
                  Join ICON
                </h1>

                <p className="mt-3 text-base leading-7 text-zinc-400">
                  Create your account and become part of the ICON
                  Electrical Engineering network.
                </p>

              </div>

              {/* ROLE SELECTOR */}
              <div className="mb-6 grid gap-3 sm:grid-cols-3">

                {(Object.keys(roleConfig) as Role[]).map((item) => {

                  const config = roleConfig[item];

                  const selected = role === item;

                  const activeClass =
                    item === "customer"
                      ? "border-cyan-400/50 bg-cyan-400/10"
                      : item === "electrician"
                        ? "border-emerald-400/50 bg-emerald-400/10"
                        : "border-violet-400/50 bg-violet-400/10";

                  const iconClass =
                    item === "customer"
                      ? "bg-cyan-400 text-black"
                      : item === "electrician"
                        ? "bg-emerald-400 text-black"
                        : "bg-violet-400 text-black";

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => changeRole(item)}
                      className={`rounded-2xl border p-4 text-left transition duration-300 ${
                        selected
                          ? `${activeClass} shadow-lg`
                          : "border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.04]"
                      }`}
                    >

                      <div className="flex items-center justify-between">

                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${
                            selected
                              ? iconClass
                              : "bg-white/5 text-zinc-500"
                          }`}
                        >
                          {config.icon}
                        </div>

                        {selected && (
                          <span className="text-[9px] font-black uppercase tracking-wider text-white/70">
                            Selected
                          </span>
                        )}

                      </div>

                      <h2 className="mt-3 text-sm font-black">
                        {config.label}
                      </h2>

                      <p className="mt-1 text-[10px] leading-5 text-zinc-600">
                        {config.description}
                      </p>

                    </button>
                  );
                })}

              </div>

              {/* FORM */}
              <form
                onSubmit={handleRegister}
                className="space-y-7 rounded-3xl border border-white/10 bg-zinc-950/75 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
              >

                {/* ACCOUNT INFORMATION */}
                <div>

                  <div className="mb-5">
                    <p className="text-xs font-black uppercase tracking-widest text-cyan-300">
                      Account Information
                    </p>

                    <p className="mt-1 text-xs text-zinc-600">
                      Tell us a little about yourself.
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">

                    <Field
                      label="Full Name"
                      value={fullName}
                      onChange={setFullName}
                      placeholder="Your full name"
                      required
                      className="sm:col-span-2"
                    />

                    <Field
                      label="Email Address"
                      type="email"
                      value={email}
                      onChange={setEmail}
                      placeholder="you@example.com"
                      required
                    />

                    <Field
                      label="Phone Number"
                      type="tel"
                      value={phone}
                      onChange={setPhone}
                      placeholder="024 000 0000"
                    />

                    <Field
                      label="City"
                      value={city}
                      onChange={setCity}
                      placeholder="Accra"
                    />

                    <Field
                      label="Area"
                      value={area}
                      onChange={setArea}
                      placeholder="e.g. Pokuase"
                    />

                    {/* PASSWORD */}
                    <div className="sm:col-span-2">

                      <label className="mb-2 block text-xs font-black text-zinc-300">
                        Password
                        <span className="ml-1 text-cyan-300">
                          *
                        </span>
                      </label>

                      <div className="relative">

                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(event) =>
                            setPassword(event.target.value)
                          }
                          required
                          minLength={6}
                          placeholder="Minimum 6 characters"
                          className="h-14 w-full rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 pr-20 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-cyan-400 focus:bg-zinc-900 focus:ring-4 focus:ring-cyan-400/10"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowPassword(!showPassword)
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl px-3 py-2 text-[10px] font-black text-zinc-400 transition hover:bg-white/5 hover:text-white"
                        >
                          {showPassword ? "HIDE" : "SHOW"}
                        </button>

                      </div>

                    </div>

                  </div>

                </div>

                {/* SELLER */}
                {role === "seller" && (
                  <section className="border-t border-white/10 pt-7">

                    <SectionTitle
                      title="Business Information"
                      description="Set up your electrical business profile."
                    />

                    <div className="mt-5 space-y-5">

                      <Field
                        label="Business Name"
                        value={businessName}
                        onChange={setBusinessName}
                        placeholder="e.g. Icon Electrical Store"
                      />

                      <TextArea
                        label="Business Description"
                        value={bio}
                        onChange={setBio}
                        placeholder="Tell customers about your business..."
                      />

                    </div>

                  </section>
                )}

                {/* ELECTRICIAN */}
                {role === "electrician" && (
                  <section className="border-t border-white/10 pt-7">

                    <SectionTitle
                      title="Professional Profile"
                      description="Build your electrician profile so customers can find you."
                    />

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">

                      <Field
                        label="Business / Professional Name"
                        value={businessName}
                        onChange={setBusinessName}
                        placeholder="e.g. Prince Electrical Services"
                        className="sm:col-span-2"
                      />

                      <SelectField
                        label="Professional Level"
                        value={professionalTitle}
                        onChange={setProfessionalTitle}
                        required
                        options={[
                          "Apprentice Electrician",
                          "Certified Electrician",
                          "Master Electrician",
                          "Electrical Technician",
                        ]}
                        placeholder="Select professional level"
                      />

                      <SelectField
                        label="Experience"
                        value={experience}
                        onChange={setExperience}
                        required
                        options={experienceOptions}
                        placeholder="Select experience"
                      />

                      <Field
                        label="Hourly Rate"
                        type="number"
                        value={hourlyRate}
                        onChange={setHourlyRate}
                        placeholder="Optional"
                      />

                      <SelectField
                        label="Availability"
                        value={availability}
                        onChange={setAvailability}
                        options={availabilityOptions.map(
                          (item) =>
                            `${item.label} — ${item.description}`
                        )}
                      />

                    </div>

                    {/* SKILLS */}
                    <div className="mt-7">

                      <div className="flex items-end justify-between gap-4">

                        <div>
                          <h3 className="text-sm font-black">
                            Electrical Skills
                          </h3>

                          <p className="mt-1 text-xs text-zinc-600">
                            Select the work you can professionally handle.
                          </p>
                        </div>

                        <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-[10px] font-black text-emerald-300">
                          {skills.length} selected
                        </span>

                      </div>

                      <div className="mt-4 grid gap-2 sm:grid-cols-2">

                        {electricianSkills.map((skill) => {

                          const selected =
                            skills.includes(skill);

                          return (
                            <button
                              key={skill}
                              type="button"
                              onClick={() => toggleSkill(skill)}
                              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-bold transition ${
                                selected
                                  ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                                  : "border-white/10 bg-white/[0.025] text-zinc-600 hover:border-white/20 hover:text-white"
                              }`}
                            >
                              <span>{skill}</span>
                              <span>
                                {selected ? "✓" : "+"}
                              </span>
                            </button>
                          );
                        })}

                      </div>

                    </div>

                    {/* AREAS */}
                    <div className="mt-7">

                      <div className="flex items-end justify-between gap-4">

                        <div>
                          <h3 className="text-sm font-black">
                            Service Areas
                          </h3>

                          <p className="mt-1 text-xs text-zinc-600">
                            Select where you normally accept jobs.
                          </p>
                        </div>

                        <span className="rounded-full bg-blue-400/10 px-3 py-1 text-[10px] font-black text-blue-300">
                          {selectedAreas.length} selected
                        </span>

                      </div>

                      <div className="mt-4 grid gap-2 sm:grid-cols-3">

                        {serviceAreas.map((serviceArea) => {

                          const selected =
                            selectedAreas.includes(serviceArea);

                          return (
                            <button
                              key={serviceArea}
                              type="button"
                              onClick={() =>
                                toggleArea(serviceArea)
                              }
                              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-bold transition ${
                                selected
                                  ? "border-blue-400/40 bg-blue-400/10 text-blue-300"
                                  : "border-white/10 bg-white/[0.025] text-zinc-600 hover:border-white/20 hover:text-white"
                              }`}
                            >
                              <span>{serviceArea}</span>
                              <span>
                                {selected ? "✓" : "+"}
                              </span>
                            </button>
                          );
                        })}

                      </div>

                    </div>

                    {/* BIO */}
                    <div className="mt-7">

                      <TextArea
                        label="Professional Bio"
                        value={bio}
                        onChange={setBio}
                        placeholder="Tell customers about your experience and the electrical work you do..."
                      />

                    </div>

                    {/* ASSISTANCE */}
                    <div className="mt-7 rounded-2xl border border-blue-400/10 bg-blue-400/[0.05] p-5">

                      <div className="flex gap-4">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-400/10 text-lg">
                          🤝
                        </div>

                        <div>

                          <h3 className="font-black text-blue-200">
                            Electrician-to-Electrician Work
                          </h3>

                          <p className="mt-2 text-xs leading-6 text-zinc-600">
                            After registration, you can request help
                            from another electrician when you need an
                            extra hand on a project.
                          </p>

                        </div>

                      </div>

                    </div>

                  </section>
                )}

                {/* ERROR */}
                {error && (
                  <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4">

                    <div className="flex gap-3">

                      <span className="text-red-300">
                        !
                      </span>

                      <div>
                        <div className="text-xs font-black text-red-300">
                          Registration failed
                        </div>

                        <p className="mt-1 text-xs leading-5 text-red-300/80">
                          {error}
                        </p>
                      </div>

                    </div>

                  </div>
                )}

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative h-14 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-400 via-cyan-300 to-amber-300 font-black text-black shadow-lg shadow-cyan-500/10 transition hover:scale-[1.01] hover:shadow-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
                >

                  <span className="relative z-10">
                    {loading
                      ? "Creating your account..."
                      : `Create ${currentRole.label} Account`}
                  </span>

                  <span className="absolute inset-0 -translate-x-full bg-white/30 transition duration-500 group-hover:translate-x-full" />

                </button>

                {/* TERMS */}
                <p className="text-center text-xs leading-5 text-zinc-600">
                  By creating an account, you agree to use the ICON
                  platform responsibly.
                </p>

                {/* LOGIN */}
                <div className="flex items-center gap-4">

                  <div className="h-px flex-1 bg-zinc-800" />

                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">
                    Already registered?
                  </span>

                  <div className="h-px flex-1 bg-zinc-800" />

                </div>

                <Link
                  href="/login"
                  className="flex h-14 w-full items-center justify-center rounded-2xl border border-zinc-700 bg-white/[0.02] font-bold text-white transition hover:border-cyan-400/50 hover:bg-cyan-400/5 hover:text-cyan-200"
                >
                  Sign in to your account
                </Link>

              </form>

              {/* FOOTER */}
              <div className="mt-7 text-center">

                <Link
                  href="/"
                  className="text-xs font-bold text-zinc-500 transition hover:text-cyan-300"
                >
                  ← Back to ICON Electrical Engineering
                </Link>

                <p className="mt-3 text-xs text-zinc-700">
                  © {new Date().getFullYear()} Icon Electrical Engineering
                </p>

                <p className="mt-1 text-xs text-zinc-800">
                  Professional Electrical Services • Ghana
                </p>

              </div>

            </div>

          </section>

        </div>

      </div>

    </main>
  );
}

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h3 className="text-lg font-black">
        {title}
      </h3>

      <p className="mt-1 text-xs leading-5 text-zinc-600">
        {description}
      </p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>

      <label className="mb-2 block text-xs font-black text-zinc-300">
        {label}

        {required && (
          <span className="ml-1 text-cyan-300">
            *
          </span>
        )}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        required={required}
        minLength={
          type === "password" ? 6 : undefined
        }
        placeholder={placeholder}
        className="h-14 w-full rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-cyan-400 focus:bg-zinc-900 focus:ring-4 focus:ring-cyan-400/10"
      />

    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div>

      <label className="mb-2 block text-xs font-black text-zinc-300">
        {label}
      </label>

      <textarea
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        rows={5}
        placeholder={placeholder}
        className="w-full resize-none rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-cyan-400 focus:bg-zinc-900 focus:ring-4 focus:ring-cyan-400/10"
      />

    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>

      <label className="mb-2 block text-xs font-black text-zinc-300">
        {label}

        {required && (
          <span className="ml-1 text-cyan-300">
            *
          </span>
        )}
      </label>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        required={required}
        className="h-14 w-full rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 text-sm text-white outline-none transition hover:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10"
      >

        {placeholder && (
          <option
            value=""
            className="bg-zinc-950"
          >
            {placeholder}
          </option>
        )}

        {options.map((option) => (
          <option
            key={option}
            value={option}
            className="bg-zinc-950"
          >
            {option}
          </option>
        ))}

      </select>

    </div>
  );
}

