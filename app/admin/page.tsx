"use client";

import Link from "next/link";
import { useState } from "react";

export default function AdminPage() {
  const [tab, setTab] = useState("Overview");

  const menu = [
    ["Overview", "⌂"],
    ["Users", "♙"],
    ["Electricians", "⚡"],
    ["Products", "▣"],
    ["Orders", "▤"],
    ["Services", "⌁"],
    ["Reports", "▥"],
    ["Settings", "⚙"],
  ];

  return (
    <main className="min-h-screen bg-[#020304] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-white/5 bg-black p-5 lg:block">
          <Link href="/" className="flex items-center gap-3 px-3 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              ⚡
            </div>

            <div>
              <div className="text-xs font-black tracking-[0.2em]">
                ICON
              </div>
              <div className="text-[8px] tracking-[0.2em] text-gray-600">
                ADMIN CONTROL
              </div>
            </div>
          </Link>

          <div className="mt-10 space-y-1">
            {menu.map(([name, icon]) => (
              <button
                key={name}
                onClick={() => setTab(name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-xs font-bold ${
                  tab === name
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "text-gray-600 hover:bg-white/[0.03] hover:text-white"
                }`}
              >
                <span>{icon}</span>
                {name}
              </button>
            ))}
          </div>

          <Link
            href="/"
            className="mt-10 block rounded-xl border border-white/5 p-3 text-center text-xs text-gray-600 hover:text-white"
          >
            ← Website
          </Link>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="flex h-20 items-center justify-between border-b border-white/5 px-5 sm:px-8">
            <div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-gray-600">
                System Administration
              </div>

              <h1 className="mt-1 text-lg font-black">
                Icon Control Center
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-[10px] font-bold text-emerald-300 sm:block">
                SYSTEM ONLINE
              </span>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xs font-black">
                AD
              </div>
            </div>
          </header>

          <div className="p-5 sm:p-8 lg:p-10">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Total Users", "1,248", "+14%"],
                ["Electricians", "386", "+8%"],
                ["Products", "642", "+22%"],
                ["Orders", "2,891", "+18%"],
              ].map(([label, value, change]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
                >
                  <div className="text-xs text-gray-600">{label}</div>
                  <div className="mt-4 text-3xl font-black">{value}</div>
                  <div className="mt-2 text-[10px] font-bold text-emerald-400">
                    {change} this month
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-[2rem] border border-white/10 bg-gradient-to-r from-emerald-400/10 via-transparent to-blue-500/10 p-7 sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">
                Platform overview
              </p>

              <h2 className="mt-3 text-2xl font-black sm:text-4xl">
                Icon Electrical Engineering is growing.
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-500">
                Monitor users, electricians, products, services and orders
                from one central administration system.
              </p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-black">Recent Activity</h2>
                  <span className="text-xs text-gray-700">Live</span>
                </div>

                <div className="mt-6 space-y-5">
                  {[
                    ["New electrician registered", "2 min ago"],
                    ["Order #IC-2081 completed", "8 min ago"],
                    ["New product added", "17 min ago"],
                    ["Customer account created", "24 min ago"],
                  ].map(([text, time]) => (
                    <div key={text} className="flex gap-3">
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                      <div>
                        <div className="text-sm font-bold">{text}</div>
                        <div className="mt-1 text-[10px] text-gray-700">
                          {time}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
                <h2 className="font-black">Quick Actions</h2>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[
                    ["Add Product", "▣"],
                    ["Review Electricians", "⚡"],
                    ["View Orders", "▤"],
                    ["Manage Users", "♙"],
                  ].map(([name, icon]) => (
                    <button
                      key={name}
                      className="rounded-xl border border-white/10 bg-white/[0.02] p-5 text-left transition hover:-translate-y-1 hover:border-emerald-400/20"
                    >
                      <div className="text-xl text-emerald-300">{icon}</div>
                      <div className="mt-4 text-xs font-bold">{name}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-yellow-400/10 bg-yellow-400/5 p-5">
              <div className="text-xs font-black uppercase tracking-widest text-yellow-400">
                Admin security
              </div>

              <p className="mt-2 text-xs leading-6 text-gray-600">
                This dashboard will later be protected by Supabase
                authentication and administrator role permissions.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}