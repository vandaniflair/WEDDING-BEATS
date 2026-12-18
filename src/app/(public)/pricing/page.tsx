
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Crown,
  Music2,
  Sparkles,
  Headphones,
  ArrowRight,
  ShieldCheck,
  Zap,
} from "lucide-react";

type BillingPeriod = "monthly" | "yearly";

type Plan = {
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  popular?: boolean;
  icon: typeof Music2;
  buttonText: string;
};

const plans: Plan[] = [
  {
    name: "Free",
    description: "Perfect for exploring wedding music.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    icon: Music2,
    buttonText: "Get Started Free",
    features: [
      "Access to free music collection",
      "Browse music categories",
      "Search wedding songs",
      "YouTube music previews",
      "Create basic playlists",
    ],
  },
  {
    name: "Premium",
    description: "Everything you need for wedding projects.",
    monthlyPrice: 199,
    yearlyPrice: 1999,
    icon: Crown,
    popular: true,
    buttonText: "Choose Premium",
    features: [
      "Access to premium music collection",
      "Unlimited music browsing",
      "Advanced music search",
      "Create unlimited playlists",
      "Save your favourite songs",
      "Personalised music collections",
      "Priority support",
    ],
  },
  {
    name: "Studio",
    description: "Built for professional wedding editors.",
    monthlyPrice: 499,
    yearlyPrice: 4999,
    icon: Headphones,
    buttonText: "Choose Studio",
    features: [
      "Everything in Premium",
      "Professional editor collections",
      "Advanced playlist management",
      "Curated trending music",
      "Organise music by project",
      "Studio-focused music discovery",
      "Priority assistance",
    ],
  },
];

export default function PricingPage() {
  const [billing, setBilling] = useState<BillingPeriod>("monthly");

  const getPrice = (plan: Plan) =>
    billing === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;

  const getMonthlyEquivalent = (plan: Plan) =>
    Math.round(plan.yearlyPrice / 12);

  return (
    <main className="min-h-screen bg-[#090909] text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-5 pb-16 pt-24 sm:pt-28">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[350px] w-[650px] -translate-x-1/2 rounded-full bg-[#D9B76C]/10 blur-[120px]" />

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D9B76C]/30 bg-[#D9B76C]/10 px-4 py-2 text-sm text-[#D9B76C]">
            <Sparkles size={16} />
            Simple and transparent pricing
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl">
            The Perfect Music.
            <span className="block text-[#D9B76C]">
              The Perfect Plan.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-gray-400 sm:text-lg">
            Discover the perfect soundtrack for every wedding story.
            Choose a plan that fits your creative journey.
          </p>

          {/* Billing Toggle */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4">
            <div className="inline-flex items-center rounded-full border border-white/10 bg-[#151515] p-1.5">
              <button
                onClick={() => setBilling("monthly")}
                className={`rounded-full px-6 py-3 text-sm font-semibold transition ${
                  billing === "monthly"
                    ? "bg-[#D9B76C] text-black shadow-lg"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Monthly
              </button>

              <button
                onClick={() => setBilling("yearly")}
                className={`flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition ${
                  billing === "yearly"
                    ? "bg-[#D9B76C] text-black shadow-lg"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Yearly
                <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-[10px] font-bold text-green-400">
                  SAVE 17%
                </span>
              </button>
            </div>

            <p className="text-sm text-gray-500">
              {billing === "monthly"
                ? "Flexible monthly billing. Cancel anytime."
                : "Best value with yearly billing."}
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="px-5 pb-24">
        <div className="mx-auto grid max-w-7xl gap-7 lg:grid-cols-3">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const price = getPrice(plan);

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl border p-7 transition duration-300 hover:-translate-y-2 ${
                  plan.popular
                    ? "border-[#D9B76C] bg-gradient-to-b from-[#D9B76C]/10 to-[#151515] shadow-[0_0_45px_rgba(217,183,108,0.10)]"
                    : "border-white/10 bg-[#151515] hover:border-[#D9B76C]/40"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#D9B76C] px-5 py-2 text-xs font-bold uppercase tracking-wider text-black">
                    Most Popular
                  </div>
                )}

                {/* Plan Heading */}
                <div className="mb-6">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D9B76C]/20 bg-[#D9B76C]/10 text-[#D9B76C]">
                    <Icon size={24} />
                  </div>

                  <h2 className="text-2xl font-bold">{plan.name}</h2>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-gray-400">
                    {plan.description}
                  </p>
                </div>

                {/* Price */}
                <div className="mb-7 border-b border-white/10 pb-7">
                  <div className="flex items-end gap-1">
                    <span className="text-4xl font-bold tracking-tight">
                      ₹{price.toLocaleString("en-IN")}
                    </span>

                    <span className="mb-1 text-sm text-gray-400">
                      /{billing === "monthly" ? "month" : "year"}
                    </span>
                  </div>

                  {billing === "yearly" && price > 0 && (
                    <p className="mt-2 text-sm text-green-400">
                      Just ₹{getMonthlyEquivalent(plan).toLocaleString("en-IN")} / month, billed yearly
                    </p>
                  )}

                  {billing === "monthly" && price > 0 && (
                    <p className="mt-2 text-sm text-gray-500">
                      Billed monthly
                    </p>
                  )}

                  {price === 0 && (
                    <p className="mt-2 text-sm text-gray-500">
                      Free forever
                    </p>
                  )}
                </div>

                {/* CTA */}
                <Link
                  href="/signup"
                  className={`mb-8 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition ${
                    plan.popular
                      ? "bg-[#D9B76C] text-black hover:bg-[#e9ca85]"
                      : "border border-white/15 bg-white/5 text-white hover:border-[#D9B76C] hover:bg-[#D9B76C]/10"
                  }`}
                >
                  {plan.buttonText}
                  <ArrowRight size={17} />
                </Link>

                {/* Features */}
                <div className="flex-1">
                  <p className="mb-5 text-xs font-bold uppercase tracking-widest text-gray-500">
                    What's included
                  </p>

                  <ul className="space-y-4">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm text-gray-300"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D9B76C]/10 text-[#D9B76C]">
                          <Check size={13} />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-white/10 bg-[#111111] px-5 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D9B76C]/10 text-[#D9B76C]">
            <Zap size={28} />
          </div>

          <h2 className="text-3xl font-bold sm:text-4xl">
            Ready to create something beautiful?
          </h2>

          <p className="mt-4 text-gray-400">
            Find the music that makes every wedding moment unforgettable.
          </p>

          <Link
            href="/signup"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#D9B76C] px-8 py-4 font-bold text-black transition hover:bg-[#e9ca85]"
          >
            Get Started Today
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
