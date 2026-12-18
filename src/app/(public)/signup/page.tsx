"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import Link from "next/link";
import {
  Music2,
  UserRound,
  Mail,
  LockKeyhole,
  Phone,
  ArrowRight,
  Headphones,
  Sparkles,
} from "lucide-react";

import { FaGoogle } from "react-icons/fa";

export default function SignupPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  
const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  // Save the form reference before any await operation
  const form = e.currentTarget;

  setMessage("");
  setMessageType("");

  const formData = new FormData(form);

  const fullName = formData.get("fullName") as string;
  const email = formData.get("email") as string;
  const mobile = formData.get("mobile") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (password !== confirmPassword) {
    setMessage("Password and confirm password do not match.");
    setMessageType("error");
    return;
  }

  if (!/^\d{7,15}$/.test(mobile)) {
    setMessage("Please enter a valid mobile number.");
    setMessageType("error");
    return;
  }

  try {
    setLoading(true);

    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName,
        email,
        mobile,
        password,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      setMessage(result.message || "Unable to create your account.");
      setMessageType("error");
      return;
    }

    // Reset using the saved form reference
    form.reset();

    setMessage("Account created successfully! Redirecting to login...");
    setMessageType("success");

    setTimeout(() => {
      router.push("/login");
    }, 1500);

  } catch (error) {
    console.error("Signup error:", error);

    setMessage("Something went wrong. Please try again.");
    setMessageType("error");

  } finally {
    setLoading(false);
  }
};

  return (
    <main className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-[#101010] px-5 py-16">
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#D9B76C]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-purple-600/10 blur-[120px]" />

      <div className="relative grid w-full max-w-[1050px] overflow-hidden rounded-3xl border border-white/10 bg-[#181818] shadow-2xl lg:grid-cols-2">
        {/* Left Content */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#302719] via-[#211d17] to-[#151515] p-12 lg:flex">
          <div className="absolute -right-20 top-20 h-72 w-72 rounded-full bg-[#D9B76C]/10 blur-3xl" />

          <Link
            href="/"
            className="relative flex items-center gap-2 text-xl font-extrabold text-white"
          >
            WEDDING<span className="text-[#D9B76C]">BEATS</span>
            <Music2 size={22} className="text-[#D9B76C]" />
          </Link>

          <div className="relative">
            <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9B76C]/30 bg-[#D9B76C]/10">
              <Headphones size={32} className="text-[#D9B76C]" />
            </div>

            <h1 className="text-4xl font-extrabold leading-tight text-white">
              Create.
              <span className="block text-[#D9B76C]">Discover.</span>
              Celebrate.
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-7 text-gray-400">
              Join a creative community and discover music that makes every
              wedding film unforgettable.
            </p>

            <div className="mt-10 flex items-center gap-3">
              <Sparkles size={18} className="text-[#D9B76C]" />
              <span className="text-sm font-medium text-[#D9B76C]">
                Your creative journey begins here.
              </span>
            </div>
          </div>

          <p className="relative text-xs text-gray-500">
            Create your free WEDDINGBEATS account.
          </p>
        </div>

        {/* Signup Form */}
        <div className="flex items-center justify-center p-7 sm:p-12 lg:p-14">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <Link
              href="/"
              className="mb-9 flex items-center justify-center gap-2 text-xl font-extrabold text-white lg:hidden"
            >
              WEDDING<span className="text-[#D9B76C]">BEATS</span>
              <Music2 size={22} className="text-[#D9B76C]" />
            </Link>

            <div className="mb-8">
              <span className="text-xs font-bold uppercase tracking-[3px] text-[#D9B76C]">
                Join Our Community
              </span>

              <h2 className="mt-3 text-3xl font-extrabold text-white">
                Create your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                Sign up and start discovering beautiful wedding music.
              </p>
            </div>

            <form onSubmit={handleSignup} className="space-y-4">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-gray-300"
                >
                  Full Name
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#222222] px-4 transition-colors focus-within:border-[#D9B76C]">
                  <UserRound size={19} className="text-gray-500" />

                  <input
                    id="name"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-gray-300"
                >
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#222222] px-4 transition-colors focus-within:border-[#D9B76C]">
                  <Mail size={19} className="text-gray-500" />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email address"
                    autoComplete="email"
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Mobile Number */}
              <div>
                <label
                  htmlFor="mobile"
                  className="mb-2 block text-sm font-semibold text-gray-300"
                >
                  Mobile Number
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#222222] px-4 transition-colors focus-within:border-[#D9B76C]">
                  <Phone size={19} className="text-gray-500" />

                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    placeholder="Enter your mobile number"
                    autoComplete="tel"
                    minLength={7}
                    maxLength={15}
                    pattern="[0-9]{7,15}"
                    title="Enter a mobile number containing 7 to 15 digits."
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-gray-300"
                >
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#222222] px-4 transition-colors focus-within:border-[#D9B76C]">
                  <LockKeyhole size={19} className="text-gray-500" />

                  <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Create a password"
                    autoComplete="new-password"
                    minLength={8}
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold text-gray-300"
                >
                  Confirm Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#222222] px-4 transition-colors focus-within:border-[#D9B76C]">
                  <LockKeyhole size={19} className="text-gray-500" />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    minLength={8}
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Terms */}
              <label className="flex cursor-pointer items-start gap-3 py-2 text-xs leading-5 text-gray-400">
                <input
                  type="checkbox"
                  name="terms"
                  className="mt-1 h-4 w-4 shrink-0 accent-[#D9B76C]"
                />

                <span>
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    className="font-semibold text-[#D9B76C] hover:text-white"
                  >
                    Terms and Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    className="font-semibold text-[#D9B76C] hover:text-white"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {/* API Response Message */}
              {message && (
                <div
                  className={`rounded-xl border p-3 text-sm ${
                    messageType === "success"
                      ? "border-green-500/30 bg-green-500/10 text-green-400"
                      : "border-red-500/30 bg-red-500/10 text-red-400"
                  }`}
                >
                  {message}
                </div>
              )}

              {/* Signup Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9B76C] py-4 text-sm font-bold text-black transition-all hover:bg-[#e9ca82] hover:shadow-lg hover:shadow-[#D9B76C]/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account"}

                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-gray-500">OR SIGN UP WITH</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            {/* Google Signup */}
            <button
              type="button"
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#222222] py-3.5 text-sm font-semibold text-gray-300 transition-colors hover:border-[#D9B76C]/50 hover:text-white"
            >
              <FaGoogle className="text-lg" />
              Continue with Google
            </button>

            {/* Login Link */}
            <p className="mt-7 text-center text-sm text-gray-400">
              Already have an account?
              <Link
                href="/login"
                className="ml-1 font-bold text-[#D9B76C] hover:text-white"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
