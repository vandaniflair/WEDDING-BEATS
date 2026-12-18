
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/categories";

type Category = (typeof categories)[number];

interface CategoryCardProps {
  category: Category;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  const Icon = category.icon;

  const colorStyles: Record<string, string> = {
    "traditional-video": "bg-orange-500/10 text-orange-400",
    "cinematic-video": "bg-purple-500/10 text-purple-400",
    "wedding-content-creator": "bg-pink-500/10 text-pink-400",
    "pre-wedding": "bg-rose-500/10 text-rose-400",
  };

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group rounded-2xl border border-white/10 bg-[#181818] p-6 transition-all duration-300 hover:-translate-y-2 hover:border-[#D9B76C]/50 hover:bg-[#202020]"
    >
      {/* Category Icon */}
      <div
        className={`mb-6 flex h-14 w-14 items-center justify-center rounded-xl ${
          colorStyles[category.slug] || "bg-[#D9B76C]/10 text-[#D9B76C]"
        }`}
      >
        <Icon size={27} />
      </div>

      {/* Category Information */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold text-white transition-colors group-hover:text-[#D9B76C]">
          {category.title}
        </h3>

        <ArrowUpRight
          size={20}
          className="shrink-0 text-gray-500 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#D9B76C]"
        />
      </div>

      <p className="mb-5 text-sm leading-6 text-gray-400">
        {category.description}
      </p>

      <div className="border-t border-white/10 pt-4">
        <span className="text-xs font-semibold tracking-wide text-[#D9B76C]">
          Explore Music
        </span>
      </div>
    </Link>
  );
}
