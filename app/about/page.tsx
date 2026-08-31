import Link from "next/link";

const values = [
  {
    number: "01",
    title: "Safety First",
    text: "Electrical work should be handled professionally, safely and according to proper standards.",
  },
  {
    number: "02",
    title: "Professional Quality",
    text: "We are building a platform where customers can discover skilled professionals and quality products.",
  },
  {
    number: "03",
    title: "Technology",
    text: "Modern technology makes it easier to connect customers, electricians and electrical businesses.",
  },
  {
    number: "04",
    title: "Trust",
    text: "Profiles, reviews, verification and transparent interactions are central to the Icon platform.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#030506] text-white">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[150px]" />
        <div className="absolute right-[-10%] top-[25%] h-[550px] w-[550px] rounded-full bg-blue-500/10 blur-[160px]" />
      </div>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-32">
        <div className="max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">
            About Icon
          </p>

          <h1 className="mt-6 text-5xl font-black tracking-[-0.05em] sm:text-7xl lg:text-8xl">
            Engineering a
            <span className="block bg-gradient-to-r from-emerald-300 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
              connected future.
            </span>
          </h1>

          <p className="mt-8 max-w-3xl text-lg leading-9 text-gray-500">
            Icon Electrical Engineering is being built as a modern electrical
            platform connecting customers, electricians and electrical
            businesses through technology.
          </p>
        </div>

        <div className="mt-20 grid gap-5 lg:grid-cols-2">
          {values.map((value) => (
            <div
              key={value.number}
              className="group rounded-3xl border border-white/10 bg-white/[0.025] p-8 transition duration-500 hover:-translate-y-1 hover:border-emerald-400/30"
            >
              <div className="text-xs font-bold text-emerald-400">
                {value.number}
              </div>

              <h2 className="mt-12 text-2xl font-black">
                {value.title}
              </h2>

              <p className="mt-4 leading-8 text-gray-500">
                {value.text}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-20 rounded-[2rem] border border-white/10 bg-gradient-to-br from-emerald-400/10 to-blue-500/10 p-8 sm:p-12">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-300">
            The vision
          </p>

          <h2 className="mt-5 max-w-4xl text-3xl font-black sm:text-5xl">
            One place for electrical services, professionals and products.
          </h2>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/services"
              className="rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-7 py-4 text-center text-sm font-black text-black transition hover:-translate-y-1"
            >
              Explore Services
            </Link>

            <Link
              href="/shop"
              className="rounded-full border border-white/10 bg-black/30 px-7 py-4 text-center text-sm font-bold text-white transition hover:border-emerald-400/30 hover:bg-emerald-400/5"
            >
              Visit Store
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-7xl text-xs text-gray-600">
          © {new Date().getFullYear()} Icon Electrical Engineering
        </div>
      </footer>
    </main>
  );
}