"use client";

import Link from "next/link";
import { useState } from "react";

const product = {
  name: "MCB Circuit Breaker",
  category: "Protection",
  price: "₵45",
  oldPrice: "₵55",
  description:
    "Reliable circuit protection designed for residential and commercial electrical installations.",
  features: [
    "Professional electrical protection",
    "Compact modern design",
    "Suitable for residential installations",
    "Easy installation",
    "Built for reliable everyday use",
  ],
};

export default function ProductDetailsPage() {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  return (
    <main className="min-h-screen bg-[#030506] text-white">
      <header className="sticky top-0 z-50 border-b border-white/5 bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/shop" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-xl text-emerald-300">
              ⚡
            </div>

            <div>
              <div className="text-sm font-black tracking-[0.25em]">ICON</div>
              <div className="text-[9px] tracking-[0.28em] text-gray-600">
                ELECTRICAL ENGINEERING
              </div>
            </div>
          </Link>

          <Link
            href="/shop"
            className="rounded-full border border-white/10 px-5 py-2.5 text-sm font-bold text-gray-400 hover:text-white"
          >
            ← Back to Shop
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* Product visual */}
          <div className="relative flex min-h-[500px] items-center justify-center overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.04] to-black">
            <div className="absolute h-80 w-80 rounded-full bg-emerald-400/10 blur-[100px]" />

            <div className="relative flex h-64 w-64 items-center justify-center rounded-[3rem] border border-emerald-400/20 bg-emerald-400/5 text-8xl text-emerald-300 shadow-[0_0_100px_rgba(16,185,129,0.08)] transition duration-700 hover:scale-105 hover:rotate-2">
              ▣
            </div>

            <span className="absolute left-6 top-6 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-emerald-300">
              Popular
            </span>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center">
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">
              {product.category}
            </div>

            <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">
              {product.name}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-500">
              {product.description}
            </p>

            <div className="mt-8 flex items-end gap-4">
              <span className="text-4xl font-black">{product.price}</span>

              <span className="mb-1 text-sm text-gray-700 line-through">
                {product.oldPrice}
              </span>
            </div>

            <div className="my-8 h-px bg-white/5" />

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-600">
                Quantity
              </p>

              <div className="mt-3 flex w-fit items-center rounded-xl border border-white/10">
                <button
                  onClick={() =>
                    setQuantity((value) => Math.max(1, value - 1))
                  }
                  className="h-12 w-12 text-gray-500 hover:text-white"
                >
                  −
                </button>

                <span className="w-12 text-center font-black">
                  {quantity}
                </span>

                <button
                  onClick={() => setQuantity((value) => value + 1)}
                  className="h-12 w-12 text-gray-500 hover:text-white"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={() => setAdded(true)}
              className="mt-6 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-7 py-4 text-sm font-black text-black transition hover:-translate-y-1"
            >
              {added ? "✓ Added to Cart" : `Add ${quantity} to Cart`}
            </button>

            {added && (
              <Link
                href="/shop/cart"
                className="mt-3 rounded-2xl border border-white/10 px-7 py-4 text-center text-sm font-bold text-gray-300 hover:border-emerald-400/30 hover:text-emerald-300"
              >
                View Cart →
              </Link>
            )}

            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {product.features.map((feature) => (
                <div
                  key={feature}
                  className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-xs text-gray-500"
                >
                  <span className="mr-2 text-emerald-400">✓</span>
                  {feature}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}