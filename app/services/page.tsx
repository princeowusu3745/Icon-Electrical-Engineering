"use client";

import Link from "next/link";

const services = [
  {
    icon: "⚡",
    title: "House Wiring",
    category: "Installation",
    description:
      "Complete residential electrical wiring for new buildings, renovations and upgrades.",
    features: ["Full house wiring", "Lighting circuits", "Socket installation"],
  },
  {
    icon: "🔧",
    title: "Fault Finding & Repairs",
    category: "Maintenance",
    description:
      "Identify electrical faults quickly and restore your system safely and professionally.",
    features: ["Fault diagnosis", "Repairs", "Preventive maintenance"],
  },
  {
    icon: "💡",
    title: "Lighting Installation",
    category: "Installation",
    description:
      "Modern indoor and outdoor lighting solutions designed for comfort, security and style.",
    features: ["Indoor lighting", "Outdoor lighting", "Smart lighting"],
  },
  {
    icon: "🔌",
    title: "Distribution Boards",
    category: "Power",
    description:
      "Professional distribution board installation, upgrades and circuit protection.",
    features: ["DB installation", "Circuit protection", "System upgrades"],
  },
  {
    icon: "☀️",
    title: "Solar Installation",
    category: "Energy",
    description:
      "Reliable solar power systems designed to reduce energy costs and provide backup power.",
    features: ["Solar systems", "Inverters", "Battery backup"],
  },
  {
    icon: "🔋",
    title: "Generator Changeover",
    category: "Power",
    description:
      "Safe generator changeover systems that keep your home or business powered during outages.",
    features: ["Manual changeover", "Automatic systems", "Generator integration"],
  },
  {
    icon: "🛡️",
    title: "Electric Fence",
    category: "Security",
    description:
      "Professional electric fence installation and maintenance for enhanced property security.",
    features: ["Fence installation", "Energizers", "Maintenance"],
  },
  {
    icon: "🏢",
    title: "Commercial Electrical",
    category: "Business",
    description:
      "Electrical solutions for offices, shops, warehouses and other commercial properties.",
    features: ["Commercial wiring", "Power distribution", "Maintenance"],
  },
];

const process = [
  {
    number: "01",
    title: "Tell us what you need",
    text: "Describe your electrical project or problem.",
  },
  {
    number: "02",
    title: "Connect with a professional",
    text: "Find an electrician suited to your requirements.",
  },
  {
    number: "03",
    title: "Get the work done",
    text: "Coordinate the job and get your electrical project completed.",
  },
];

export default function ServicesPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#030506] text-white pt-8">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-cyan-400/10 blur-[150px]" />
        <div className="absolute right-[-10%] top-[20%] h-[550px] w-[550px] rounded-full bg-emerald-400/10 blur-[160px]" />
      </div>

      {/* HERO */}
      <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.05] px-4 py-2 text-sm font-bold text-cyan-300">
              <span>⚡</span>
              Professional Electrical Services
            </div>

            <h1 className="mt-7 text-5xl font-black leading-[1.05] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              Electrical solutions
              <span className="block icon-gradient-text">
                built around you.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400 sm:text-xl">
              From a single faulty socket to a complete building electrical
              system, connect with professionals who can get the job done.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/electricians"
                className="rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 text-center font-black text-black transition hover:-translate-y-1"
              >
                Find an Electrician →
              </Link>

              <Link
                href="/contact"
                className="rounded-2xl border border-white/10 bg-white/[0.03] px-7 py-4 text-center font-bold text-white transition hover:bg-white/[0.06]"
              >
                Request Help
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES GRID */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <span className="text-sm font-black uppercase tracking-[0.2em] text-emerald-400">
                Our expertise
              </span>

              <h2 className="mt-3 text-4xl font-black sm:text-5xl">
                What can we
                <span className="text-slate-500"> help with?</span>
              </h2>
            </div>

            <p className="max-w-md text-slate-500">
              Professional electrical work for homes, businesses and
              commercial projects.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {services.map((service, index) => (
              <Link
                href="/electricians"
                key={service.title}
                className="group relative overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 transition-all duration-300 hover:-translate-y-2 hover:border-cyan-400/20 hover:bg-white/[0.045]"
              >
                <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-cyan-400/[0.04] blur-3xl transition group-hover:bg-cyan-400/[0.09]" />

                <div className="relative">
                  <div className="flex items-start justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.05] text-2xl transition duration-300 group-hover:scale-110">
                      {service.icon}
                    </div>

                    <span className="text-xs font-black text-slate-700">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="mt-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                      {service.category}
                    </span>

                    <h3 className="mt-2 text-xl font-black">
                      {service.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-500">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 space-y-2 border-t border-white/[0.06] pt-5">
                    {service.features.map((feature) => (
                      <div
                        key={feature}
                        className="flex items-center gap-2 text-xs font-semibold text-slate-400"
                      >
                        <span className="text-emerald-400">✓</span>
                        {feature}
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 font-bold text-cyan-300 transition group-hover:text-emerald-300">
                    Find a professional →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-[2rem] border border-white/[0.07] bg-white/[0.02] p-8 sm:p-12 lg:p-16">
          <div className="max-w-2xl">
            <span className="text-sm font-black uppercase tracking-[0.2em] text-cyan-400">
              Simple process
            </span>

            <h2 className="mt-3 text-4xl font-black sm:text-5xl">
              Electrical help,
              <span className="block text-slate-500">
                without the stress.
              </span>
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {process.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-white/[0.07] bg-black/20 p-7"
              >
                <span className="text-sm font-black text-cyan-400">
                  {step.number}
                </span>

                <h3 className="mt-8 text-xl font-black">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-500">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-28 pt-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-emerald-400/10 bg-gradient-to-br from-emerald-400/[0.08] via-cyan-400/[0.04] to-transparent p-8 text-center sm:p-14">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-3xl shadow-lg shadow-cyan-500/10">
            ⚡
          </div>

          <h2 className="mt-7 text-4xl font-black sm:text-5xl">
            Need an electrician?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-slate-400">
            Find professionals and connect with the right person for your
            electrical project.
          </p>

          <Link
            href="/electricians"
            className="mt-8 inline-flex rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-7 py-4 font-black text-emerald-300 transition hover:-translate-y-1 hover:bg-emerald-400/15"
          >
            Find an Electrician →
          </Link>
        </div>
      </section>
    </main>
  );
}
