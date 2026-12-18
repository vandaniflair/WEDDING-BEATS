
"use client";

import {
  Menu,
  Sun,
  Moon,
  LogOut,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface AdminHeaderProps {
  theme: "light" | "dark";
  toggleTheme: () => void;
  onMenuClick: () => void;
  fullName: string;
  email: string;
}

export default function AdminHeader({
  theme,
  toggleTheme,
  onMenuClick,
  fullName,
  email,
}: AdminHeaderProps) {
  const router = useRouter();

  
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
  } catch (error) {
    console.error("Logout error:", error);
    alert("Unable to log out. Please try again.");
  }
};


  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white/95 px-4 backdrop-blur md:px-8 dark:border-white/10 dark:bg-[#171717]/95">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
            Administration
          </h1>
          <p className="hidden text-xs text-gray-500 sm:block">
            Manage your WeddingBeats platform
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title="Toggle theme"
          className="rounded-xl border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-100 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/10"
        >
          {theme === "light" ? (
            <Moon size={19} />
          ) : (
            <Sun size={19} />
          )}
        </button>

        <div className="hidden items-center gap-3 border-l border-gray-200 pl-4 sm:flex dark:border-white/10">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D9B76C]/20 text-[#A47D32] dark:text-[#D9B76C]">
            <UserRound size={20} />
          </div>

          <div className="max-w-[150px]">
            <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
              {fullName}
            </p>
            <p className="truncate text-xs text-gray-500">
              {email}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Logout"
          className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-white/10 dark:text-gray-300 dark:hover:bg-red-500/10 dark:hover:text-red-400"
        >
          <LogOut size={17} />
          <span className="hidden md:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
