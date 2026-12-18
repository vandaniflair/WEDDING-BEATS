
import {
    Music2,
    Tags,
    Users,
    ListMusic,
    ArrowUpRight,
    Clock3,
  } from "lucide-react";
  
  import AdminStatsCard from "@/components/admin/AdminStatsCard";
  
  const stats = [
    {
      title: "Total Music",
      value: "—",
      description: "Music records will appear here",
      icon: Music2,
    },
    {
      title: "Categories",
      value: "—",
      description: "Available music categories",
      icon: Tags,
    },
    {
      title: "Registered Users",
      value: "—",
      description: "Total platform users",
      icon: Users,
    },
    {
      title: "Playlists",
      value: "—",
      description: "Created user playlists",
      icon: ListMusic,
    },
  ];
  
  export default function AdminDashboard() {
    return (
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl dark:text-white">
            Dashboard Overview
          </h1>
  
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Welcome to your WeddingBeats administration dashboard.
          </p>
        </div>
  
        {/* Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <AdminStatsCard
              key={item.title}
              {...item}
            />
          ))}
        </div>
  
        {/* Dashboard content */}
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm xl:col-span-2 dark:border-white/10 dark:bg-[#1B1B1B]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Recent Activity
                </h2>
  
                <p className="mt-1 text-sm text-gray-500">
                  Latest platform activities
                </p>
              </div>
  
              <Clock3 className="text-[#B8954F]" size={22} />
            </div>
  
            <div className="mt-8 flex min-h-40 flex-col items-center justify-center text-center">
              <div className="rounded-full bg-[#D9B76C]/15 p-4">
                <Music2 className="h-7 w-7 text-[#B8954F]" />
              </div>
  
              <h3 className="mt-4 font-medium text-gray-800 dark:text-white">
                No activity yet
              </h3>
  
              <p className="mt-2 text-sm text-gray-500">
                Recent music uploads and user registrations will appear here.
              </p>
            </div>
          </div>
  
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#1B1B1B]">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Quick Actions
            </h2>
  
            <p className="mt-1 text-sm text-gray-500">
              Manage your music platform
            </p>
  
            <div className="mt-6 space-y-3">
              {[
                { label: "Add New Music", href: "/admin/music" },
                { label: "Manage Categories", href: "/admin/categories" },
                { label: "View Users", href: "/admin/users" },
                { label: "Import Music", href: "/admin/import" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-xl border border-gray-200 p-4 text-sm font-medium text-gray-700 transition hover:border-[#D9B76C] hover:bg-[#D9B76C]/10 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                >
                  {item.label}
                  <ArrowUpRight size={17} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
  