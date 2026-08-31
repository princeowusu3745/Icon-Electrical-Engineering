"use client";

import Link from "next/link";
import { useState } from "react";

export default function CheckoutPage() {
  const [payment, setPayment] = useState("momo");

  return (
    <main className="min-h-screen bg-[#030506] text-white">
      <header className="border-b border-white/5 bg-black/60">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="font-black tracking-[0.25em]">
            ⚡ ICON
          </Link>

          <span className="text-xs uppercase tracking-widest text-gray-600">
            Secure Checkout
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">
          Checkout
        </p>

        <h1 className="mt-4 text-4xl font-black sm:text-6xl">
          Complete your order
        </h1>

        <div className="mt-12 grid gap-7 lg:grid-cols-[1fr_380px]">
          <form className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.025] p-7">
              <h2 className="text-xl font-black">Delivery information</h2>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <input
                  required
                  placeholder="First name"
                  className="rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm outline-none placeholder:text-gray-600 focus:border-emerald-400/40"
                />

                <input
                  required
                  placeholder="Last name"
                  className="rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm outline-none placeholder:text-gray-600 focus:border-emerald-400/40"
                />

                <input
                  required
                  placeholder="Phone number"
                  className="rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm outline-none placeholder:text-gray-600 focus:border-emerald-400/40"
                />

                <input
                  required
                  placeholder="City / Area"
                  className="rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm outline-none placeholder:text-gray-600 focus:border-emerald-400/40"
                />

                <input
                  required
                  placeholder="Delivery address"
                  className="sm:col-span-2 rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm outline-none placeholder:text-gray-600 focus:border-emerald-400/40"
                />
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/[0.025] p-7">
              <h2 className="text-xl font-black">Payment method</h2>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => setPayment("momo")}
                  className={`w-full rounded-xl border p-5 text-left transition ${
                    payment === "momo"
                      ? "border-emerald-400/40 bg-emerald-400/5"
                      : "border-white/10"
                  }`}
                >
                  <div className="font-black">Mobile Money</div>
                  <div className="mt-1 text-xs text-gray-600">
                    Pay securely using Mobile Money.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPayment("card")}
                  className={`w-full rounded-xl border p-5 text-left transition ${
                    payment === "card"
                      ? "border-emerald-400/40 bg-emerald-400/5"
                      : "border-white/10"
                  }`}
                >
                  <div className="font-black">Card</div>
                  <div className="mt-1 text-xs text-gray-600">
                    Pay using your bank card.
                  </div>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-5 text-sm font-black text-black transition hover:-translate-y-1"
            >
              Pay ₵65 →
            </button>
          </form>

          <aside className="h-fit rounded-[2rem] border border-white/10 bg-white/[0.025] p-7">
            <h2 className="text-xl font-black">Your order</h2>

            <div className="mt-7 flex justify-between">
              <div>
                <div className="font-bold">MCB Circuit Breaker</div>
                <div className="mt-1 text-xs text-gray-600">
                  Quantity × 1
                </div>
              </div>

              <span className="font-black">₵45</span>
            </div>

            <div className="my-6 h-px bg-white/5" />

            <div className="space-y-3 text-sm text-gray-500">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₵45</span>
              </div>

              <div className="flex justify-between">
                <span>Delivery</span>
                <span>₵20</span>
              </div>
            </div>

            <div className="mt-6 flex justify-between border-t border-white/5 pt-6 text-xl font-black">
              <span>Total</span>
              <span className="text-emerald-300">₵65</span>
            </div>

            <div className="mt-7 rounded-xl border border-emerald-400/10 bg-emerald-400/5 p-4 text-xs leading-5 text-gray-600">
              🔒 Your payment will be processed securely when real payment
              integration is connected.
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}