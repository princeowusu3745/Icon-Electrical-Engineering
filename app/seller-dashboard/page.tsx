"use client";

import Link from "next/link";
import { useState } from "react";

const products = [
  ["MCB Circuit Breaker", "32", "₵1,440"],
  ["Double Wall Socket", "48", "₵2,400"],
  ["LED Smart Bulb", "21", "₵735"],
  ["Lamp Holder", "65", "₵975"],
];

export default function SellerDashboard() {
  const [tab, setTab] = useState("Overview");

  return (
    <main className="min-h-screen bg-[#030506] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 border-r border-white/5 bg-black/30 p-5 lg:block">
          <Link href="/" className="flex items-center gap-3 px-3 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              ⚡
            </div>
            <div>
              <div className="text-xs font-black tracking-[0.2em]">
                ICON
              </div>
              <div className="text-[8px] tracking-[0.2em] text-gray-600">
                BUSINESS
              </div>
            </div>
          </Link>

          <nav className="mt-10 space-y-2">
            {[
              ["Overview", "⌂"],
              ["Products", "▣"],
              ["Orders", "▤"],
              ["Customers", "♙"],
              ["Messages", "✉"],
              ["Store Settings", "⚙"],
            ].map(([name, icon]) => (
              <button
                key={name}
                onClick={() => setTab(name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold ${
                  tab === name
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "text-gray-600 hover:bg-white/[0.03] hover:text-white"
                }`}
              >
                <span>{icon}</span>
                {name}
              </button>
            ))}
          </nav>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="flex h-20 items-center justify-between border-b border-white/5 px-5 sm:px-8">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-gray-600">
                Business Dashboard
              </div>
              <h1 className="mt-1 font-black sm:text-xl">
                Icon Electrical Store
              </h1>
            </div>

            <Link
              href="/shop"
              className="rounded-full border border-white/10 px-4 py-2 text-xs font-bold text-gray-500 hover:text-white"
            >
              View Store
            </Link>
          </header>

          <div className="p-5 sm:p-8 lg:p-10">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Sales", "₵8,450", "↗ +18%"],
                ["Orders", "64", "↗ +12%"],
                ["Products", "24", "Active"],
                ["Customers", "138", "Total"],
              ].map(([label, value, change]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-white/[0.025] p-5"
                >
                  <div className="text-xs text-gray-600">{label}</div>
                  <div className="mt-4 text-3xl font-black">{value}</div>
                  <div className="mt-2 text-[10px] font-bold text-emerald-400">
                    {change}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-black">Your Products</h2>
                <p className="mt-1 text-xs text-gray-600">
                  Manage your electrical products.
                </p>
              </div>

              <button className="rounded-xl bg-emerald-400 px-5 py-3 text-xs font-black text-black">
                + Add Product
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
              <div className="hidden grid-cols-[1fr_100px_140px] gap-4 border-b border-white/5 p-5 text-[10px] uppercase tracking-widest text-gray-600 sm:grid">
                <span>Product</span>
                <span>Stock</span>
                <span>Revenue</span>
              </div>

              {products.map(([name, stock, revenue]) => (
                <div
                  key={name}
                  className="grid gap-3 border-b border-white/5 p-5 last:border-0 sm:grid-cols-[1fr_100px_140px] sm:items-center sm:gap-4"
                >
                  <div className="font-bold">{name}</div>

                  <div className="text-sm text-gray-500">
                    {stock} units
                  </div>

                  <div className="font-black text-emerald-300">
                    {revenue}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-7">
                <div className="text-xs uppercase tracking-widest text-gray-600">
                  Store rating
                </div>
                <div className="mt-4 text-4xl font-black">4.8</div>
                <div className="mt-2 text-yellow-400">★★★★★</div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-7">
                <div className="text-xs uppercase tracking-widest text-gray-600">
                  Pending orders
                </div>
                <div className="mt-4 text-4xl font-black">7</div>
                <button className="mt-3 text-xs font-bold text-emerald-400">
                  Manage orders →
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}