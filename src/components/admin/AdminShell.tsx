
"use client";

import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

interface AdminShellProps {
  children: React.ReactNode;
  user: {
    fullName: string;
    email: string;
  };
}

export default function AdminShell({
  children,
  user,
}: AdminShellProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("weddingbeats_admin_theme");

    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
      document.documentElement.classList.toggle(
        "dark",
        savedTheme === "dark"
      );
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";

    setTheme(nextTheme);

    localStorage.setItem("weddingbeats_admin_theme", nextTheme);

    document.documentElement.classList.toggle(
      "dark",
      nextTheme === "dark"
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 transition-colors dark:bg-[#111111] dark:text-white">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-h-screen lg:pl-[260px]">
        <AdminHeader
          theme={theme}
          toggleTheme={toggleTheme}
          onMenuClick={() => setMobileOpen(true)}
          fullName={user.fullName}
          email={user.email}
        />

        <main className="min-h-[calc(100vh-80px)] p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
