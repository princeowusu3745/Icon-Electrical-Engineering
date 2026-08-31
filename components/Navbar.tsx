"use client";

import Link from "next/link";
import { useState } from "react";
import NotificationBell from "@/components/NotificationBell";

const links = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Electricians", href: "/electricians" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.06] bg-[#050706]/85 backdrop-blur-2xl">
      <div className="icon-container">
        <div className="flex h-[76px] items-center justify-between">
          
          {/* LOGO */}

          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="group flex items-center gap-3"
          >
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.08]">
              <span className="text-xl text-emerald-300">
                ⚡
              </span>

              <span className="absolute inset-0 rounded-2xl bg-emerald-400/10 opacity-0 blur-xl transition group-hover:opacity-100" />
            </div>

            <div>
              <div className="text-sm font-black tracking-[0.22em] text-white">
                ICON
              </div>

              <div className="mt-0.5 text-[8px] font-bold tracking-[0.16em] text-gray-600">
                ELECTRICAL ENGINEERING
              </div>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION */}

          <nav className="hidden items-center gap-7 lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[12px] font-bold text-gray-500 transition hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* DESKTOP ACTIONS */}

          <div className="hidden items-center gap-3 lg:flex">
            
            {/* NOTIFICATION BELL */}

            <NotificationBell />

            <Link
              href="/login"
              className="rounded-full px-4 py-2.5 text-xs font-bold text-gray-400 transition hover:text-white"
            >
              Sign In
            </Link>

            <Link
              href="/register"
              className="icon-button"
            >
              Get Started
            </Link>
          </div>

          {/* MOBILE ACTIONS */}

          <div className="flex items-center gap-2 lg:hidden">
            
            {/* MOBILE NOTIFICATION BELL */}

            <NotificationBell />

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen((current) => !current)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-gray-300 transition hover:border-emerald-400/30 hover:text-white"
            >
              {open ? "×" : "☰"}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}

        {open && (
          <div className="border-t border-white/[0.06] py-5 lg:hidden">
            
            <nav className="flex flex-col gap-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-bold text-gray-400 transition hover:bg-white/[0.04] hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* MOBILE ACCOUNT BUTTONS */}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-white/10 px-4 py-3 text-center text-xs font-bold text-gray-400 transition hover:border-emerald-400/20 hover:text-white"
              >
                Sign In
              </Link>

              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="rounded-xl bg-emerald-400 px-4 py-3 text-center text-xs font-black text-black transition hover:bg-emerald-300"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}