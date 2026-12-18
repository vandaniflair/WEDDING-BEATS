
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Music2,
  Mail,
  LockKeyhole,
  ArrowRight,
  Headphones,
  Sparkles,
} from "lucide-react";
import { FaGoogle } from "react-icons/fa";
import { useAuth } from "@/context/AuthContext";


export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");
  const { setUser } = useAuth();


  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;

    setMessage("");
    setMessageType("");

    const formData = new FormData(form);

    const email = (formData.get("email") as string).trim();
    const password = formData.get("password") as string;
    const rememberMe = formData.get("rememberMe") === "on";

    try {
      setLoading(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          email,
          password,
          rememberMe,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Unable to log in.");
        setMessageType("error");
        return;
      }

      if (!result.user) {
        setMessage("User information was not returned by the server.");
        setMessageType("error");
        return;
      }

      // Store basic user information only.
      const userData = {
        id: result.user.id,
        fullName: result.user.fullName,
        email: result.user.email,
        role: result.user.role,
        profileImage: result.user.profileImage,
      };

      // Remove any previous user information.
      localStorage.removeItem("weddingbeats_user");
      sessionStorage.removeItem("weddingbeats_user");

      // Save user information according to Remember Me.
      if (rememberMe) {
        localStorage.setItem(
          "weddingbeats_user",
          JSON.stringify(userData)
        );
      } else {
        sessionStorage.setItem(
          "weddingbeats_user",
          JSON.stringify(userData)
        );
      }

      // Update Header immediately
      setUser(userData);
      
      form.reset();

      setMessage("Logged in successfully. Redirecting...");
      setMessageType("success");

      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 1000);

    } catch (error) {
      console.error("Login error:", error);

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

          <Link href="/" className="relative flex items-center gap-2 text-xl font-extrabold text-white">
            WEDDING<span className="text-[#D9B76C]">BEATS</span>
            <Music2 size={22} className="text-[#D9B76C]" />
          </Link>

          <div className="relative">
            <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9B76C]/30 bg-[#D9B76C]/10">
              <Headphones size={32} className="text-[#D9B76C]" />
            </div>

            <h1 className="text-4xl font-extrabold leading-tight text-white">
              Every Great
              <span className="block text-[#D9B76C]">
                Wedding Story
              </span>
              Starts With Music.
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-7 text-gray-400">
              Discover beautiful wedding melodies, cinematic music,
              and unforgettable soundtracks for your creative journey.
            </p>

            <div className="mt-10 flex items-center gap-3">
              <Sparkles size={18} className="text-[#D9B76C]" />
              <span className="text-sm font-medium text-[#D9B76C]">
                Find your perfect soundtrack.
              </span>
            </div>
          </div>

          <p className="relative text-xs text-gray-500">
            Your wedding music collection starts here.
          </p>
        </div>

        {/* Login Form */}
        <div className="flex items-center justify-center p-7 sm:p-12 lg:p-14">

          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <Link href="/" className="mb-10 flex items-center justify-center gap-2 text-xl font-extrabold text-white lg:hidden">
              WEDDING<span className="text-[#D9B76C]">BEATS</span>
              <Music2 size={22} className="text-[#D9B76C]" />
            </Link>

            <div className="mb-9">
              <span className="text-xs font-bold uppercase tracking-[3px] text-[#D9B76C]">
                Welcome Back
              </span>

              <h2 className="mt-3 text-3xl font-extrabold text-white">
                Login to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                Welcome back! Please enter your details to continue.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">

              {/* Email */}
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-300">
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
                    required
                    className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="password" className="text-sm font-semibold text-gray-300">
                    Password
                  </label>

                  <Link href="/forgot-password" className="text-xs font-semibold text-[#D9B76C] hover:text-white">
                    Forgot Password?
                  </Link>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#222222] px-4 transition-colors focus-within:border-[#D9B76C]">
                  <LockKeyhole size={19} className="text-gray-500" />

                  <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    minLength={8}
                    className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-400">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    className="h-4 w-4 accent-[#D9B76C]"
                  />
                  Remember me
                </label>
              </div>

              {message && (
                <div
                  className={`rounded-xl border p-3 text-sm ${messageType === "success"
                      ? "border-green-500/30 bg-green-500/10 text-green-400"
                      : "border-red-500/30 bg-red-500/10 text-red-400"
                    }`}
                >
                  {message}
                </div>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9B76C] py-4 text-sm font-bold text-black transition-all hover:bg-[#e9ca82] hover:shadow-lg hover:shadow-[#D9B76C]/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login to Account"}
                {!loading && <ArrowRight size={18} />}
              </button>

            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-gray-500">OR CONTINUE WITH</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            {/* Google Login */}
            <button
              type="button"
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#222222] py-3.5 text-sm font-semibold text-gray-300 transition-colors hover:border-[#D9B76C]/50 hover:text-white"
            >
              <FaGoogle className="text-lg" />
              Continue with Google
            </button>

            {/* Signup Link */}
            <p className="mt-8 text-center text-sm text-gray-400">
              Don't have an account?
              <Link href="/signup" className="ml-1 font-bold text-[#D9B76C] hover:text-white">
                Sign Up
              </Link>
            </p>

          </div>
        </div>
      </div>
    </main>
  );
}
