
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Music2,
  Tags,
  Users,
  ListMusic,
  Upload,
  Settings,
  X,
} from "lucide-react";
import { MessageSquare } from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    name: "Music Library",
    href: "/admin/music",
    icon: Music2,
  },
  {
    name: "Categories",
    href: "/admin/categories",
    icon: Tags,
  },
  {
    name: "Tags",
    href: "/admin/tags",
    icon: ListMusic,
  },
  {
    name: "Bulk Import",
    href: "/admin/import",
    icon: Upload,
  },
  {
    name: "Contact Messages",
    href: "/admin/contact-messages",
    icon: MessageSquare,
  },
  {
    name: "Users",
    href: "/admin/users",
    icon: Users,
  },
];

interface AdminSidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({
  mobileOpen,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-gray-200 bg-white transition-transform duration-300 dark:border-white/10 dark:bg-[#171717] ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-gray-200 px-6 dark:border-white/10">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9B76C]/15">
              <Music2 className="h-6 w-6 text-[#B8954F]" />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-wide text-gray-900 dark:text-white">
                WEDDINGBEATS
              </h2>
              <p className="text-xs tracking-widest text-[#B8954F]">
                ADMIN PANEL
              </p>
            </div>
          </Link>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
            Main Menu
          </p>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#D9B76C]/15 text-[#A47D32] dark:text-[#D9B76C]"
                      : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                  }`}
                >
                  <Icon size={19} />
                  <span>{item.name}</span>

                  {isActive && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-[#D9B76C]" />
                  )}
                </Link>
              );
            })}
          </nav>

          <p className="mb-4 mt-9 px-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
            General
          </p>

          <Link
            href="/admin/settings"
            onClick={onClose}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
              pathname.startsWith("/admin/settings")
                ? "bg-[#D9B76C]/15 text-[#A47D32] dark:text-[#D9B76C]"
                : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
            }`}
          >
            <Settings size={19} />
            Settings
          </Link>
        </div>

        {/* Sidebar footer */}
        <div className="border-t border-gray-200 p-5 dark:border-white/10">
          <div className="rounded-xl bg-gray-50 p-4 dark:bg-white/5">
            <p className="text-sm font-semibold text-gray-800 dark:text-white">
              WeddingBeats
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Music for every celebration.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
