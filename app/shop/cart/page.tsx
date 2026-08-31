"use client";

import Link from "next/link";
import { useState } from "react";

export default function CartPage() {
  const [quantity, setQuantity] = useState(1);

  const price = 45;
  const subtotal = price * quantity;
  const delivery = 20;
  const total = subtotal + delivery;

  return (
    <main className="min-h-screen bg-[#030506] text-white">
      <header className="border-b border-white/5 bg-black/60 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/shop" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-xl text-emerald-300">
              ⚡
            </div>

            <div className="text-sm font-black tracking-[0.2em]">
              ICON STORE
            </div>
          </Link>

          <Link
            href="/shop"
            className="text-sm font-bold text-gray-500 hover:text-white"
          >
            Continue Shopping
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">
          Your order
        </p>

        <h1 className="mt-4 text-4xl font-black sm:text-6xl">
          Shopping Cart
        </h1>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.025] p-5 sm:p-7">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex h-32 w-full items-center justify-center rounded-2xl border border-white/5 bg-black text-5xl text-emerald-300 sm:w-32">
                ▣
              </div>

              <div className="flex-1">
                <div className="text-[10px] font-bold uppercase tracking-widest text-gray-600">
                  Protection
                </div>

                <h2 className="mt-2 text-xl font-black">
                  MCB Circuit Breaker
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                  Professional circuit protection.
                </p>

                <div className="mt-4 text-lg font-black">₵45</div>
              </div>

              <div className="flex items-center rounded-xl border border-white/10">
                <button
                  onClick={() =>
                    setQuantity((value) => Math.max(1, value - 1))
                  }
                  className="h-10 w-10 text-gray-500 hover:text-white"
                >
                  −
                </button>

                <span className="w-10 text-center text-sm font-black">
                  {quantity}
                </span>

                <button
                  onClick={() => setQuantity((value) => value + 1)}
                  className="h-10 w-10 text-gray-500 hover:text-white"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="h-fit rounded-[2rem] border border-white/10 bg-white/[0.025] p-7">
            <h2 className="text-xl font-black">Order Summary</h2>

            <div className="mt-7 space-y-4 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>₵{subtotal}</span>
              </div>

              <div className="flex justify-between text-gray-500">
                <span>Delivery</span>
                <span>₵{delivery}</span>
              </div>

              <div className="h-px bg-white/5" />

              <div className="flex justify-between text-lg font-black">
                <span>Total</span>
                <span className="text-emerald-300">₵{total}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="mt-7 block rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-4 text-center text-sm font-black text-black transition hover:-translate-y-1"
            >
              Proceed to Checkout →
            </Link>

            <Link
              href="/shop"
              className="mt-3 block rounded-2xl border border-white/10 px-6 py-4 text-center text-sm font-bold text-gray-500 hover:text-white"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}