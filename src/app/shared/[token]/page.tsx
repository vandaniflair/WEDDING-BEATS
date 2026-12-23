
import Link from "next/link";
export const instant = false;
import { connection } from "next/server";
import {
  CalendarDays,
  MapPin,
  Music2,
  Play,
  Heart,
  Music,
  ArrowLeft,
} from "lucide-react";
import {
    FaInstagram,
    FaFacebookF,
    FaYoutube,
} from "react-icons/fa";

type SharedMusic = {
  id: string;
  sortOrder: number;
  music: {
    id: string;
    musicName: string;
    youtubeUrl: string;
    youtubeVideoId: string;
    description: string | null;
    thumbnail: string | null;
    isPremium: boolean;
    category: {
      name: string;
      slug: string;
    };
    tags: {
      name: string;
      slug: string;
    }[];
  };
};

type SharedFunction = {
  id: string;
  functionName: string;
  functionDate: string | null;
  description: string | null;
  music: SharedMusic[];
};

type SharedProject = {
  id: string;
  projectName: string;
  weddingDate: string | null;
  weddingLocation: string | null;
  description: string | null;
  client: {
    name: string;
  };
  functions: SharedFunction[];
};

type ApiResponse = {
  success: boolean;
  message?: string;
  project?: SharedProject;
};

type PageProps = {
  params: Promise<{
    token: string;
  }>;
};

function formatDate(date: string | null) {
  if (!date) return "Date not announced";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getYouTubeId(url: string) {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname.includes("youtu.be")) {
      return parsedUrl.pathname.slice(1);
    }

    if (parsedUrl.pathname.includes("/shorts/")) {
      return parsedUrl.pathname.split("/shorts/")[1]?.split("/")[0];
    }

    if (parsedUrl.pathname.includes("/embed/")) {
      return parsedUrl.pathname.split("/embed/")[1]?.split("/")[0];
    }

    return parsedUrl.searchParams.get("v");
  } catch {
    return null;
  }
}

function getThumbnail(item: SharedMusic["music"]) {
  if (item.thumbnail) return item.thumbnail;

  const videoId =
    item.youtubeVideoId || getYouTubeId(item.youtubeUrl);

  return videoId
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : "/images/music-placeholder.png";
}

export default async function SharedProjectPage({
  params,
}: PageProps) {
  const { token } = await params;

  // Render this page at request time because its data depends on the share token.
  await connection();

  let project: SharedProject | null = null;
  let errorMessage = "";

  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const response = await fetch(
      `${baseUrl.replace(/\/$/, "")}/api/shared/${encodeURIComponent(token)}`,
      {
        cache: "no-store",
      }
    );

    const result: ApiResponse = await response.json();

    if (!response.ok || !result.success || !result.project) {
      errorMessage =
        result.message || "Unable to load this wedding project.";
    } else {
      project = result.project;
    }
  } catch (error) {
    console.error("Shared project page error:", error);
    errorMessage = "Something went wrong while loading this project.";
  }

  if (!project) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090909] px-5 py-12 text-white">
        <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#141414] p-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
            <Music2 className="text-red-400" size={30} />
          </div>

          <h1 className="text-2xl font-bold">
            Wedding Link Unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-400">
            {errorMessage}
          </p>

          <Link
            href="/"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#D9B76C] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#c8a654]"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  const totalMusic = project.functions.reduce(
    (total, weddingFunction) =>
      total + weddingFunction.music.length,
    0
  );

  return (
    <main className="min-h-screen bg-[#090909] text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#101010]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2">
            <Music2 className="text-[#D9B76C]" size={27} />
            <span className="text-xl font-extrabold tracking-wide">
              WEDDING<span className="text-[#D9B76C]">BEATS</span>
            </span>
          </Link>

          <span className="rounded-full border border-[#D9B76C]/30 bg-[#D9B76C]/10 px-4 py-2 text-xs font-semibold text-[#D9B76C]">
            Shared Wedding Playlist
          </span>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#19160f] via-[#101010] to-[#090909]">
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-[#D9B76C]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="mb-5 flex items-center gap-2 text-sm text-[#D9B76C]">
            <Heart size={16} />
            Your Wedding Music Collection
          </div>

          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            {project.projectName}
          </h1>

          {project.description && (
            <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-400 sm:text-base">
              {project.description}
            </p>
          )}

          <div className="mt-9 flex flex-wrap gap-5">
            <div className="flex items-center gap-3">
              <CalendarDays className="text-[#D9B76C]" size={20} />
              <div>
                <p className="text-xs text-gray-500">Wedding Date</p>
                <p className="mt-1 text-sm font-semibold">
                  {formatDate(project.weddingDate)}
                </p>
              </div>
            </div>

            {project.weddingLocation && (
              <div className="flex items-center gap-3">
                <MapPin className="text-[#D9B76C]" size={20} />
                <div>
                  <p className="text-xs text-gray-500">Location</p>
                  <p className="mt-1 text-sm font-semibold">
                    {project.weddingLocation}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Music className="text-[#D9B76C]" size={20} />
              <div>
                <p className="text-xs text-gray-500">Total Music</p>
                <p className="mt-1 text-sm font-semibold">
                  {totalMusic} Tracks
                </p>
              </div>
            </div>
          </div>

          <p className="mt-8 text-sm text-gray-400">
            Prepared for{" "}
            <span className="font-semibold text-white">
              {project.client.name}
            </span>
          </p>
        </div>
      </section>

      {/* Functions */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D9B76C]">
            Your Special Moments
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            Wedding Functions & Music
          </h2>

          <p className="mt-3 text-sm text-gray-400">
            Explore the music selected for each wedding function.
          </p>
        </div>

        {project.functions.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#141414] px-6 py-16 text-center">
            <Music2
              className="mx-auto mb-4 text-[#D9B76C]"
              size={40}
            />
            <h3 className="text-lg font-bold">
              No Functions Available
            </h3>
            <p className="mt-2 text-sm text-gray-400">
              Wedding functions have not been added yet.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {project.functions.map((item, index) => (
              <section key={item.id}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9B76C]/30 bg-[#D9B76C]/10 font-bold text-[#D9B76C]">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold">
                        {item.functionName}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        {formatDate(item.functionDate)}
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-300">
                    {item.music.length} Tracks
                  </span>
                </div>

                {item.description && (
                  <p className="mb-4 text-sm text-gray-400">
                    {item.description}
                  </p>
                )}

                {item.music.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-gray-500">
                    No music added to this function yet.
                  </div>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {item.music.map((entry) => {
                      const music = entry.music;

                      return (
                        <article
                          key={entry.id}
                          className="group overflow-hidden rounded-xl border border-white/10 bg-[#141414] transition hover:-translate-y-1 hover:border-[#D9B76C]/40"
                        >
                          <a
                            href={music.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative block aspect-video overflow-hidden bg-[#202020]"
                          >
                            <img
                              src={getThumbnail(music)}
                              alt={music.musicName}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />

                            <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
                              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D9B76C] text-black">
                                <Play size={20} fill="currentColor" />
                              </div>
                            </div>

                            {music.isPremium && (
                              <span className="absolute right-3 top-3 rounded-full bg-[#D9B76C] px-3 py-1 text-[10px] font-bold uppercase text-black">
                                Premium
                              </span>
                            )}
                          </a>

                          <div className="p-4">
                            <h4 className="line-clamp-2 font-bold">
                              {music.musicName}
                            </h4>

                            <p className="mt-2 text-xs text-gray-500">
                              {music.category.name}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">
                              {music.tags.map((tag) => (
                                <span
                                  key={tag.slug}
                                  className="rounded-full border border-white/10 px-2 py-1 text-[10px] text-gray-400"
                                >
                                  {tag.name}
                                </span>
                              ))}
                            </div>

                            <a
                              href={music.youtubeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#D9B76C] py-2.5 text-xs font-bold text-black transition hover:bg-[#c8a654]"
                            >
                              <FaYoutube size={16} />
                              Watch on YouTube
                            </a>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#101010] px-5 py-8 text-center">
        <Link href="/" className="text-sm font-bold tracking-wide">
          WEDDING<span className="text-[#D9B76C]">BEATS</span>
        </Link>

        <p className="mt-3 text-xs text-gray-500">
          Making every wedding moment more memorable with music.
        </p>
      </footer>
    </main>
  );
}
