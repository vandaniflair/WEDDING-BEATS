
import type { LucideIcon } from "lucide-react";

interface AdminStatsCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
}

export default function AdminStatsCard({
  title,
  value,
  description,
  icon: Icon,
}: AdminStatsCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-white/10 dark:bg-[#1B1B1B]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {title}
        </p>

        <div className="rounded-xl bg-[#D9B76C]/15 p-3">
          <Icon className="h-5 w-5 text-[#A47D32] dark:text-[#D9B76C]" />
        </div>
      </div>

      <h2 className="mt-5 text-3xl font-bold text-gray-900 dark:text-white">
        {value}
      </h2>

      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
}
