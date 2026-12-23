
import Link from "next/link";
import {
  Search,
  Music2,
  Play,
  ArrowRight,
  Sparkles,
  Headphones,
  TrendingUp,
  Heart,
  Disc3,
} from "lucide-react";

import CategoryCard from "@/components/home/CategoryCard";
import { categories } from "@/data/categories";

const featuredMusic = [
  {
    id: 1,
    title: "Royal Wedding Entry",
    category: "Traditional Wedding",
    description: "Perfect music for grand wedding entrances.",
    gradient: "from-amber-900 via-orange-800 to-yellow-700",
    icon: "👑",
  },
  {
    id: 2,
    title: "Romantic Love Story",
    category: "Pre-Wedding",
    description: "Beautiful melodies for romantic moments.",
    gradient: "from-rose-950 via-pink-900 to-purple-800",
    icon: "❤️",
  },
  {
    id: 3,
    title: "Cinematic Emotions",
    category: "Cinematic Video",
    description: "Emotional music for cinematic storytelling.",
    gradient: "from-indigo-950 via-purple-900 to-blue-800",
    icon: "🎬",
  },
];

const trendingMusic = [
  {
    id: 1,
    title: "Wedding Celebration",
    category: "Traditional Video",
    icon: "🎉",
  },
  {
    id: 2,
    title: "Beautiful Memories",
    category: "Cinematic Video",
    icon: "✨",
  },
  {
    id: 3,
    title: "Romantic Moments",
    category: "Pre-Wedding",
    icon: "💕",
  },
];

export default function Home() {
  return (
    <main className="overflow-hidden">

      {/* ================= HERO SECTION ================= */}
      <section className="relative border-b border-white/10 bg-[#101010]">
        {/* Background Effects */}
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#D9B76C]/10 blur-[120px]" />
        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-purple-600/10 blur-[120px]" />

        <div className="relative mx-auto grid max-w-[1200px] items-center gap-14 px-5 py-20 md:grid-cols-2 md:py-28 md:px-0">

          {/* Hero Content */}
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#D9B76C]/30 bg-[#D9B76C]/10 px-4 py-2">
              <Sparkles size={15} className="text-[#D9B76C]" />
              <span className="text-xs font-semibold tracking-wider text-[#D9B76C]">
                MUSIC FOR EVERY WEDDING STORY
              </span>
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              The Perfect Music for
              <span className="block text-[#D9B76C]">
                Every Wedding Story.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-gray-400 md:text-lg">
              Discover beautiful wedding songs, cinematic background scores,
              trending reels music, and unforgettable melodies for your
              creative projects.
            </p>

            {/* Search Form */}
            <form
              action="/search"
              method="GET"
              className="mt-9 flex max-w-xl flex-col gap-3 rounded-2xl border border-white/10 bg-[#1b1b1b] p-3 shadow-2xl sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-3 px-3">
                <Search size={21} className="shrink-0 text-[#D9B76C]" />

                <input
                  type="search"
                  name="q"
                  placeholder="Search songs, artists, moods..."
                  className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
                />
              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-7 py-3 text-sm font-bold text-black transition-all hover:bg-[#e9ca82]"
              >
                Search Music
                <ArrowRight size={17} />
              </button>
            </form>

            {/* Hero Highlights */}
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <Headphones size={17} className="text-[#D9B76C]" />
                Wedding Music
              </div>

              <div className="flex items-center gap-2">
                <Music2 size={17} className="text-[#D9B76C]" />
                Cinematic Sounds
              </div>

              <div className="flex items-center gap-2">
                <Sparkles size={17} className="text-[#D9B76C]" />
                Trending Tracks
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative mx-auto w-full md:max-w-md">
            <div className="absolute inset-0 rounded-[40px] bg-gradient-to-br from-[#D9B76C]/20 to-purple-900/20 blur-3xl" />

            <div className="relative overflow-hidden rounded-[30px] border border-[#D9B76C]/20 bg-gradient-to-br from-[#292319] via-[#191919] to-[#111111] p-7 shadow-2xl sm:p-10">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[3px] text-[#D9B76C]">
                    Your Music Collection
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-white">
                    Feel Every Moment
                  </h2>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D9B76C]/30 bg-[#D9B76C]/10">
                  <Music2 size={24} className="text-[#D9B76C]" />
                </div>
              </div>

              {/* Decorative Music Visual */}
              <div className="my-12 flex h-36 items-center justify-center gap-2">
                <div className="h-10 w-2 rounded-full bg-[#D9B76C]/40" />
                <div className="h-20 w-2 rounded-full bg-[#D9B76C]/60" />
                <div className="h-14 w-2 rounded-full bg-[#D9B76C]/80" />
                <div className="h-28 w-2 rounded-full bg-[#D9B76C]" />
                <div className="h-16 w-2 rounded-full bg-[#D9B76C]/80" />
                <div className="h-32 w-2 rounded-full bg-[#D9B76C]" />
                <div className="h-20 w-2 rounded-full bg-[#D9B76C]/70" />
                <div className="h-12 w-2 rounded-full bg-[#D9B76C]/50" />
                <div className="h-24 w-2 rounded-full bg-[#D9B76C]/80" />
                <div className="h-14 w-2 rounded-full bg-[#D9B76C]/60" />
                <div className="h-8 w-2 rounded-full bg-[#D9B76C]/40" />
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-amber-700 to-yellow-900">
                    <Disc3 size={30} className="text-white" />
                  </div>

                  <div className="flex-1">
                    <p className="font-semibold text-white">
                      Your Next Wedding Film
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Starts with the perfect soundtrack.
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D9B76C]">
                    <Play size={17} fill="black" className="text-black" />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between text-xs text-gray-500">
                <span>Discover your next favourite track</span>
                <Heart size={17} className="text-[#D9B76C]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CATEGORY SECTION ================= */}
      <section className="bg-[#141414] px-5 py-20 md:py-24">
        <div className="mx-auto max-w-[1200px]">

          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[3px] text-[#D9B76C]">
                Explore Collections
              </span>

              <h2 className="mt-3 text-3xl font-extrabold text-white md:text-4xl">
                Music for Every Occasion
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-gray-400">
                Find the perfect soundtrack for every celebration,
                wedding film, and unforgettable moment.
              </p>
            </div>

            <Link
              href="/categories"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#D9B76C] transition-colors hover:text-white"
            >
              View All Categories
              <ArrowRight size={17} />
            </Link>
          </div>

          {/* Category Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURED MUSIC SECTION ================= */}
      <section className="bg-[#101010] px-5 py-20 md:py-24">
        <div className="mx-auto max-w-[1200px]">

          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[3px] text-[#D9B76C]">
                Handpicked Collection
              </span>

              <h2 className="mt-3 text-3xl font-extrabold text-white md:text-4xl">
                Featured Music
              </h2>

              <p className="mt-4 text-sm leading-7 text-gray-400">
                Discover music ideas for your next creative project.
              </p>
            </div>

            <Link
              href="/search"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#D9B76C] transition-colors hover:text-white"
            >
              Explore All Music
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredMusic.map((music) => (
              <Link
                href="/search"
                key={music.id}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#181818] transition-all duration-300 hover:-translate-y-1 hover:border-[#D9B76C]/40"
              >
                <div className={`relative flex h-52 items-center justify-center bg-gradient-to-br ${music.gradient}`}>
                  <span className="text-7xl transition-transform duration-300 group-hover:scale-110">
                    {music.icon}
                  </span>

                  <div className="absolute inset-0 bg-black/10" />

                  <div className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#D9B76C] text-black transition-transform group-hover:scale-110">
                    <Play size={19} fill="black" />
                  </div>
                </div>

                <div className="p-6">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#D9B76C]">
                    {music.category}
                  </span>

                  <h3 className="mt-3 text-xl font-bold text-white">
                    {music.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-400">
                    {music.description}
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-white transition-colors group-hover:text-[#D9B76C]">
                    Discover Music
                    <ArrowRight size={16} />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <p className="mt-5 text-xs text-gray-500">
            These are sample promotional cards. Real music tracks and YouTube
            playback will be connected when we implement the music database.
          </p>
        </div>
      </section>

      {/* ================= TRENDING SECTION ================= */}
      <section className="border-y border-white/10 bg-[#171717] px-5 py-20 md:py-24">
        <div className="mx-auto max-w-[1200px]">

          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9B76C]/10">
              <TrendingUp size={24} className="text-[#D9B76C]" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-[2px] text-[#D9B76C]">
                Popular Collection
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-white md:text-3xl">
                Trending Music
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {trendingMusic.map((music) => (
              <Link
                href="/search"
                key={music.id}
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-[#202020] p-5 transition-all hover:border-[#D9B76C]/40 hover:bg-[#262626]"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#D9B76C]/10 text-2xl">
                  {music.icon}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-bold text-white group-hover:text-[#D9B76C]">
                    {music.title}
                  </h3>
                  <p className="mt-1 text-xs text-gray-400">
                    {music.category}
                  </p>
                </div>

                <ArrowRight
                  size={19}
                  className="shrink-0 text-gray-500 transition-all group-hover:translate-x-1 group-hover:text-[#D9B76C]"
                />
              </Link>
            ))}
          </div>

          <p className="mt-5 text-xs text-gray-500">
            Trending examples are placeholders until real track popularity
            data is available.
          </p>
        </div>
      </section>

      {/* ================= CTA SECTION ================= */}
      <section className="bg-[#101010] px-5 py-20 md:py-24">
        <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[30px] border border-[#D9B76C]/30 bg-gradient-to-br from-[#302719] via-[#211d17] to-[#171717] px-6 py-14 text-center md:px-16 md:py-20">

          <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#D9B76C]/10 blur-3xl" />

          <div className="relative">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9B76C]/30 bg-[#D9B76C]/10">
              <Music2 size={30} className="text-[#D9B76C]" />
            </div>

            <h2 className="mx-auto mt-7 max-w-2xl text-3xl font-extrabold leading-tight text-white md:text-5xl">
              Make Every Wedding Story
              <span className="block text-[#D9B76C]">
                Sound Unforgettable.
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-400 md:text-base">
              Explore a world of beautiful wedding music and find the
              perfect soundtrack for your next creative masterpiece.
            </p>

            <Link
              href="/search"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-8 py-4 text-sm font-bold text-black transition-all hover:bg-[#e9ca82]"
            >
              Explore Music Library
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
