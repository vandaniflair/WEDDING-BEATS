"use client";

import Link from "next/link";
import {
  Music2,
  Search,
  UserRound,
  Menu,
  ChevronDown,
  LogOut,
  Heart,
  Settings,
  CircleUserRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Cookie } from "next/font/google";



interface User {
  id?: string;
  fullName: string;
  email: string;
  role: string;
  profileImage: string | null;
}

export default function Header() {

  
  const { user, isLoading, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Get logged-in user
  // useEffect(() => {
  //   const storedUser =
  //     localStorage.getItem("weddingbeats_user") ||
  //     sessionStorage.getItem("weddingbeats_user");
  
  //   if (storedUser) {
  //     try {
  //       const parsedUser = JSON.parse(storedUser);
  //       setUser(parsedUser);
  //     } catch (error) {
  //       console.error("Invalid user data:", error);
  //     }
  //   }
  
  // }, []);

  // Logout function

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.message || "Logout failed.");
      }
  
      // Clear cached user information
      localStorage.removeItem("weddingbeats_user");
      sessionStorage.removeItem("weddingbeats_user");
  
      // Redirect to login page
      window.location.href = "/login";
      setIsProfileOpen(false);
    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to log out. Please try again.");
    }
  };
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#101010]/95 backdrop-blur-lg">
      <div className="mx-auto flex min-h-[76px] max-w-[1200px] items-center justify-between gap-6 px-5">

        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-1 text-xl font-extrabold tracking-tight text-white"
        >
          WEDDING
          <span className="text-[#D9B76C]">BEATS</span>
          <Music2 size={21} className="ml-1 text-[#D9B76C]" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className="text-sm font-medium text-[#D9B76C] transition-colors hover:text-white"
          >
            Home
          </Link>

          <Link
            href="/music"
            className="text-sm font-medium text-gray-300 transition-colors hover:text-[#D9B76C]"
          >
            Explore Music
          </Link>

          <Link
            href="/pricing"
            className="text-sm font-medium text-gray-300 transition-colors hover:text-[#D9B76C]"
          >
            Pricing
          </Link>

          <Link
            href="/contact"
            className="text-sm font-medium text-gray-300 transition-colors hover:text-[#D9B76C]"
          >
            Contact
          </Link>
        </nav>

        {/* Header Actions */}
        <div className="flex shrink-0 items-center gap-4">

          <Link
            href="/search"
            aria-label="Search music"
            className="text-gray-300 transition-colors hover:text-[#D9B76C]"
          >
            <Search size={21} />
          </Link>

          {/* Logged In User */}
          { isLoading ? (
          <div className="h-10 w-24 animate-pulse rounded-lg bg-white/10" />
          ) : user ? (
            <div
              className="relative hidden sm:block"
              onMouseEnter={() => setIsProfileOpen(true)}
              onMouseLeave={() => setIsProfileOpen(false)}
            >
              {/* Profile Button */}
              <button
                type="button"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 rounded-full border border-[#D9B76C]/40 p-1.5 pr-3 text-white hover:bg-white/5"
                aria-expanded={isProfileOpen}
              >
                {user.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user.fullName}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D9B76C] text-black font-bold">
                    {user.fullName?.charAt(0).toUpperCase()}
                  </div>
                )}

                <span className="text-sm font-semibold">
                  {user.fullName}
                </span>

                <ChevronDown
                  size={16}
                  className={`text-[#D9B76C] transition-transform ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown */}
              {isProfileOpen && (
                <div className="absolute right-0 top-full z-50 w-60 pt-3">
                  <div className="overflow-hidden rounded-xl border border-white/10 bg-[#1A1A1A] shadow-2xl">

                    {/* User Information */}
                    <div className="border-b border-white/10 px-4 py-4">
                      <p className="font-semibold text-white">
                        {user.fullName}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {user.email}
                      </p>

                      <span className="mt-2 inline-block rounded-full bg-[#D9B76C]/10 px-2 py-1 text-xs text-[#D9B76C]">
                        {user.role}
                      </span>
                    </div>

                    {/* Dropdown Links */}
                    <div className="p-2">
                      <Link
                        href="/profile"
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 hover:bg-white/5 hover:text-[#D9B76C]"
                      >
                        <CircleUserRound size={17} />
                        My Profile
                      </Link>

                      <Link
                        href="/favorites"
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 hover:bg-white/5 hover:text-[#D9B76C]"
                      >
                        <Heart size={17} />
                        My Favorites
                      </Link>

                      <Link
                        href="/settings"
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 hover:bg-white/5 hover:text-[#D9B76C]"
                      >
                        <Settings size={17} />
                        Settings
                      </Link>
                    </div>

                    {/* Logout */}
                    <div className="border-t border-white/10 p-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
                      >
                        <LogOut size={17} />
                        Logout
                      </button>
                    </div>

                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden items-center gap-2 rounded-lg border border-[#D9B76C]/50 px-4 py-2 text-sm font-semibold text-[#D9B76C] hover:bg-[#D9B76C] hover:text-black sm:flex"
            >
              <UserRound size={17} />
              Login
            </Link>
          )}

          {/* Mobile Menu Icon */}
          <button
            type="button"
            aria-label="Open navigation menu"
            className="text-white transition-colors hover:text-[#D9B76C] md:hidden"
          >
            <Menu size={25} />
          </button>

        </div>
      </div>
    </header>
  );
}
