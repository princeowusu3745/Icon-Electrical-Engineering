"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const products = [
  {
    id: "mcb-breaker",
    name: "MCB Circuit Breaker",
    category: "Protection",
    description:
      "Reliable circuit protection for residential and commercial installations.",
    price: "₵45",
    oldPrice: "₵55",
    badge: "Popular",
    icon: "▣",
  },
  {
    id: "double-socket",
    name: "Double Wall Socket",
    category: "Accessories",
    description:
      "Modern double electrical socket for safe everyday power connections.",
    price: "₵50",
    oldPrice: "",
    badge: "Best Seller",
    icon: "□",
  },
  {
    id: "led-bulb",
    name: "LED Smart Bulb",
    category: "Lighting",
    description:
      "Energy-efficient LED lighting for homes, offices and commercial spaces.",
    price: "₵35",
    oldPrice: "₵40",
    badge: "New",
    icon: "◉",
  },
  {
    id: "copper-cable",
    name: "Copper Electrical Cable",
    category: "Cables",
    description:
      "Quality electrical cable suitable for professional installation work.",
    price: "₵280",
    oldPrice: "",
    badge: "Professional",
    icon: "⌁",
  },
  {
    id: "distribution-board",
    name: "Distribution Board",
    category: "Protection",
    description:
      "Strong enclosure designed for organized and protected circuit distribution.",
    price: "₵350",
    oldPrice: "₵390",
    badge: "Featured",
    icon: "▦",
  },
  {
    id: "lamp-holder",
    name: "Lamp Holder",
    category: "Accessories",
    description:
      "Durable lamp holder for common household and commercial lighting.",
    price: "₵15",
    oldPrice: "",
    badge: "",
    icon: "○",
  },
  {
    id: "changeover-switch",
    name: "Generator Changeover",
    category: "Power",
    description:
      "Manual changeover switch for safely switching between power sources.",
    price: "₵180",
    oldPrice: "₵210",
    badge: "Power",
    icon: "↯",
  },
  {
    id: "electric-fence-kit",
    name: "Electric Fence Kit",
    category: "Security",
    description:
      "Electrical security equipment for professional perimeter protection.",
    price: "₵850",
    oldPrice: "₵950",
    badge: "Security",
    icon: "╱",
  },
  {
    id: "solar-inverter",
    name: "Solar Inverter",
    category: "Solar",
    description:
      "Power conversion equipment for modern solar energy installations.",
    price: "₵2,500",
    oldPrice: "",
    badge: "Energy",
    icon: "☀",
  },
];

const categories = [
  "All",
  "Cables",
  "Lighting",
  "Protection",
  "Accessories",
  "Power",
  "Security",
  "Solar",
];

export default function ShopPage() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === "All" || product.category === category;

      const text =
        `${product.name} ${product.category} ${product.description}`.toLowerCase();

      return matchesCategory && text.includes(search.toLowerCase());
    });
  }, [category, search]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#030506] text-white">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-[-15%] top-[-10%] h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[150px]" />
        <div className="absolute right-[-15%] top-[25%] h-[600px] w-[600px] rounded-full bg-blue-500/10 blur-[170px]" />

        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(16,185,129,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)",
            backgroundSize: "70px 70px",
          }}
        />
      </div>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8 sm:pt-20 lg:pt-28">
        <div className="grid items-end gap-10 lg:grid-cols-[1fr_400px]">
          <div>
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-blue-400/20 bg-blue-400/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.25em] text-blue-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400" />
              Electrical Marketplace
            </div>

            <h1 className="text-5xl font-black tracking-[-0.05em] sm:text-7xl lg:text-8xl">
              The
              <span className="block bg-gradient-to-r from-emerald-300 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                Electrical Store.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-gray-500 sm:text-lg">
              Professional electrical materials, equipment and accessories
              for electricians, contractors, businesses and homeowners.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.2em] text-gray-600">
                Store status
              </span>

              <span className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Online
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/5 bg-black/20 p-4">
                <div className="text-2xl font-black">{products.length}</div>
                <div className="mt-1 text-[10px] text-gray-600">
                  Products
                </div>
              </div>

              <div className="rounded-2xl border border-white/5 bg-black/20 p-4">
                <div className="text-2xl font-black">8+</div>
                <div className="mt-1 text-[10px] text-gray-600">
                  Categories
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mt-12">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 transition focus-within:border-emerald-400/40 focus-within:bg-white/[0.05]">
            <span className="text-gray-500">⌕</span>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-600"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-xs text-gray-600 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="border-y border-white/5 bg-white/[0.015]">
        <div className="mx-auto max-w-7xl overflow-x-auto px-5 py-4 sm:px-8">
          <div className="flex min-w-max gap-2">
            {categories.map((item) => {
              const active = category === item;

              return (
                <button
                  key={item}
                  onClick={() => setCategory(item)}
                  className={`rounded-full px-5 py-2.5 text-xs font-bold transition ${
                    active
                      ? "bg-emerald-400 text-black shadow-[0_0_25px_rgba(16,185,129,0.15)]"
                      : "border border-white/10 bg-white/[0.02] text-gray-500 hover:border-emerald-400/30 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gray-600">
              Shop products
            </p>

            <h2 className="mt-2 text-2xl font-black sm:text-3xl">
              Electrical essentials
            </h2>
          </div>

          <span className="text-xs text-gray-600">
            {filteredProducts.length} products
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.02] py-24 text-center">
            <div className="text-4xl">⌕</div>

            <h3 className="mt-5 text-xl font-black">
              No products found
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              Try another product or category.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="mt-6 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-6 py-3 text-sm font-black text-emerald-300 transition hover:bg-emerald-400/15"
            >
              Reset
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025] transition duration-500 hover:-translate-y-2 hover:border-emerald-400/30"
              >
                <Link
                  href={`/shop/${product.id}`}
                  className="relative flex h-64 items-center justify-center overflow-hidden border-b border-white/5 bg-gradient-to-br from-white/[0.03] to-black"
                >
                  <div className="absolute h-40 w-40 rounded-full bg-emerald-400/5 blur-3xl transition duration-500 group-hover:bg-emerald-400/10" />

                  <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-emerald-400/20 bg-emerald-400/5 text-5xl text-emerald-300 shadow-[0_0_50px_rgba(16,185,129,0.08)] transition duration-500 group-hover:scale-110 group-hover:rotate-3">
                    {product.icon}
                  </div>

                  {product.badge && (
                    <span className="absolute left-5 top-5 rounded-full border border-white/10 bg-black/70 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-emerald-300 backdrop-blur">
                      {product.badge}
                    </span>
                  )}
                </Link>

                <div className="p-6">
                  <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600">
                    {product.category}
                  </div>

                  <Link href={`/shop/${product.id}`}>
                    <h3 className="mt-2 text-xl font-black transition hover:text-emerald-300">
                      {product.name}
                    </h3>
                  </Link>

                  <p className="mt-3 min-h-[48px] text-sm leading-6 text-gray-600">
                    {product.description}
                  </p>

                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <div className="text-xl font-black text-white">
                        {product.price}
                      </div>

                      {product.oldPrice && (
                        <div className="mt-1 text-xs text-gray-700 line-through">
                          {product.oldPrice}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => setCartCount((count) => count + 1)}
                      className="rounded-full bg-emerald-400 px-5 py-3 text-xs font-black text-black transition hover:-translate-y-1 hover:bg-emerald-300"
                    >
                      Add to cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Seller CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-emerald-400/10 bg-gradient-to-r from-emerald-400/10 via-transparent to-blue-500/10 p-8 sm:p-12 lg:p-16">
          <div className="relative max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">
              For electrical businesses
            </p>

            <h2 className="mt-4 text-3xl font-black sm:text-5xl">
              Want to sell electrical products?
            </h2>

            <p className="mt-5 max-w-2xl leading-8 text-gray-500">
              The Icon marketplace can connect electrical suppliers and
              customers in one powerful ecosystem.
            </p>

            <Link
              href="/register?role=seller"
              className="mt-8 inline-flex rounded-full border border-emerald-400/20 bg-emerald-400/10 px-7 py-4 text-sm font-black text-emerald-300 transition hover:-translate-y-1 hover:bg-emerald-400/15"
            >
              Become a seller →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 text-xs text-gray-600 sm:flex-row">
          <span>
            © {new Date().getFullYear()} Icon Electrical Engineering
          </span>

          <div className="flex gap-5">
            <Link href="/" className="hover:text-emerald-400">
              Home
            </Link>

            <Link href="/services" className="hover:text-emerald-400">
              Services
            </Link>

            <Link href="/electricians" className="hover:text-emerald-400">
              Electricians
            </Link>

            <Link href="/contact" className="hover:text-emerald-400">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}