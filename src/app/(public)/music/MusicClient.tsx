
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Search,
    Music2,
    Play,
    Pause,
    SkipBack,
    SkipForward,
    X,
    Loader2,
    Headphones,
    SlidersHorizontal,
} from "lucide-react";
import { Crown } from "lucide-react";

type Tag = {
    id: string;
    name: string;
};

type Category = {
    id: string;
    name: string;
    parent: {
        id: string;
        name: string;
    } | null;
};

type MusicItem = {
    id: string;
    musicName: string;
    youtubeUrl: string;
    createdAt: string;
    category: Category | null;
    tags: Tag[];
    isPremium: boolean;
};

function getYouTubeId(url: string): string | null {
    try {
        const parsedUrl = new URL(url);
        const hostname = parsedUrl.hostname.replace(/^www\./, "");

        if (hostname === "youtu.be") {
            return parsedUrl.pathname.slice(1).split("/")[0] || null;
        }

        if (
            hostname === "youtube.com" ||
            hostname === "m.youtube.com" ||
            hostname === "music.youtube.com"
        ) {
            if (parsedUrl.pathname === "/watch") {
                return parsedUrl.searchParams.get("v");
            }

            const match = parsedUrl.pathname.match(
                /^\/(?:embed|shorts)\/([^/]+)/
            );

            return match?.[1] || null;
        }

        return null;
    } catch {
        return null;
    }
}

export default function MusicPage() {
    const [music, setMusic] = useState<MusicItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [selectedMainCategory, setSelectedMainCategory] =
        useState("all");
    const [selectedChildCategory, setSelectedChildCategory] =
        useState("all");
    const [selectedTag, setSelectedTag] = useState("all");

    const [currentMusic, setCurrentMusic] =
        useState<MusicItem | null>(null);
    const [playerOpen, setPlayerOpen] = useState(false);

    // Fetch music from the database
    useEffect(() => {
        async function fetchMusic() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch("/api/music");
                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Unable to load music.");
                }

                setMusic(data.music);
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchMusic();
    }, []);

    // Get unique main categories
    const mainCategories = useMemo(() => {
        const names = music
            .map((item) => item.category?.parent?.name)
            .filter((name): name is string => Boolean(name));

        return [...new Set(names)].sort();
    }, [music]);

    // Get child categories for selected main category
    const childCategories = useMemo(() => {
        const children = music
            .filter(
                (item) =>
                    selectedMainCategory === "all" ||
                    item.category?.parent?.name === selectedMainCategory
            )
            .map((item) => item.category?.name)
            .filter((name): name is string => Boolean(name));

        return [...new Set(children)].sort();
    }, [music, selectedMainCategory]);

    // Get unique tags
    const allTags = useMemo(() => {
        const names = music.flatMap((item) =>
            item.tags.map((tag) => tag.name)
        );

        return [...new Set(names)].sort();
    }, [music]);

    // Filter music
    const filteredMusic = useMemo(() => {
        return music.filter((item) => {
            const searchText = search.toLowerCase().trim();

            const matchesSearch =
                !searchText ||
                item.musicName.toLowerCase().includes(searchText) ||
                item.tags.some((tag) =>
                    tag.name.toLowerCase().includes(searchText)
                ) ||
                item.category?.name.toLowerCase().includes(searchText) ||
                item.category?.parent?.name.toLowerCase().includes(searchText);

            const matchesMainCategory =
                selectedMainCategory === "all" ||
                item.category?.parent?.name === selectedMainCategory;

            const matchesChildCategory =
                selectedChildCategory === "all" ||
                item.category?.name === selectedChildCategory;

            const matchesTag =
                selectedTag === "all" ||
                item.tags.some((tag) => tag.name === selectedTag);

            return (
                matchesSearch &&
                matchesMainCategory &&
                matchesChildCategory &&
                matchesTag
            );
        });
    }, [
        music,
        search,
        selectedMainCategory,
        selectedChildCategory,
        selectedTag,
    ]);

    function playMusic(item: MusicItem) {
        if (!getYouTubeId(item.youtubeUrl)) {
            setError("This music has an invalid YouTube URL.");
            return;
        }

        setCurrentMusic(item);
        setPlayerOpen(true);
    }

    function playNext() {
        if (!currentMusic || filteredMusic.length === 0) return;

        const currentIndex = filteredMusic.findIndex(
            (item) => item.id === currentMusic.id
        );

        const nextIndex =
            currentIndex === -1
                ? 0
                : (currentIndex + 1) % filteredMusic.length;

        setCurrentMusic(filteredMusic[nextIndex]);
        setPlayerOpen(true);
    }

    function playPrevious() {
        if (!currentMusic || filteredMusic.length === 0) return;

        const currentIndex = filteredMusic.findIndex(
            (item) => item.id === currentMusic.id
        );

        const previousIndex =
            currentIndex <= 0
                ? filteredMusic.length - 1
                : currentIndex - 1;

        setCurrentMusic(filteredMusic[previousIndex]);
        setPlayerOpen(true);
    }

    function closePlayer() {
        setPlayerOpen(false);
        setCurrentMusic(null);
    }

    const youtubeId = currentMusic
        ? getYouTubeId(currentMusic.youtubeUrl)
        : null;

    return (
        <main className="min-h-screen bg-[#101010] pb-44 text-white">
            {/* Hero */}
            <section className="border-b border-white/10 bg-gradient-to-br from-[#242016] via-[#151515] to-[#101010]">
                <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
                    <div className="mb-4 flex items-center gap-2 text-sm text-[#D9B76C]">
                        <Headphones size={18} />
                        <span>WEDDINGBEATS MUSIC LIBRARY</span>
                    </div>

                    <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
                        Find the perfect music for your
                        <span className="text-[#D9B76C]"> wedding films.</span>
                    </h1>

                    <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-400 md:text-base">
                        Explore wedding songs, cinematic tracks, traditional music,
                        romantic melodies and more.
                    </p>

                    {/* Search */}
                    <div className="mt-9 flex max-w-2xl items-center gap-3 rounded-xl border border-white/10 bg-[#1C1C1C] px-4 py-4 focus-within:border-[#D9B76C]">
                        <Search className="shrink-0 text-[#D9B76C]" size={21} />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search music, categories or tags..."
                            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
                        />
                    </div>
                </div>
            </section>

            {/* Music Library */}
            <section className="mx-auto max-w-7xl px-5 py-10 md:px-8">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold">Explore Music</h2>
                        <p className="mt-1 text-sm text-gray-500">
                            {filteredMusic.length} music tracks available
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <SlidersHorizontal size={17} />
                        Filter music
                    </div>
                </div>

                {/* Filters */}
                <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <select
                        value={selectedMainCategory}
                        onChange={(e) => {
                            setSelectedMainCategory(e.target.value);
                            setSelectedChildCategory("all");
                        }}
                        className="rounded-lg border border-white/10 bg-[#1C1C1C] px-4 py-3 text-sm text-white outline-none focus:border-[#D9B76C]"
                    >
                        <option value="all">All Main Categories</option>
                        {mainCategories.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>

                    <select
                        value={selectedChildCategory}
                        onChange={(e) => setSelectedChildCategory(e.target.value)}
                        className="rounded-lg border border-white/10 bg-[#1C1C1C] px-4 py-3 text-sm text-white outline-none focus:border-[#D9B76C]"
                    >
                        <option value="all">All Subcategories</option>
                        {childCategories.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>

                    <select
                        value={selectedTag}
                        onChange={(e) => setSelectedTag(e.target.value)}
                        className="rounded-lg border border-white/10 bg-[#1C1C1C] px-4 py-3 text-sm text-white outline-none focus:border-[#D9B76C]"
                    >
                        <option value="all">All Tags</option>
                        {allTags.map((tag) => (
                            <option key={tag} value={tag}>
                                {tag}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="flex min-h-60 items-center justify-center">
                        <Loader2 className="animate-spin text-[#D9B76C]" size={36} />
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
                        {error}
                    </div>
                )}

                {/* Music Cards */}
                {!loading && !error && filteredMusic.length > 0 && (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {filteredMusic.map((item) => {
                            const videoId = getYouTubeId(item.youtubeUrl);
                            const isPlaying = currentMusic?.id === item.id && playerOpen;

                            return (
                                <article
                                    key={item.id}
                                    className="group overflow-hidden rounded-xl border border-white/10 bg-[#191919] transition hover:-translate-y-1 hover:border-[#D9B76C]/50"
                                >
                                    {/* Thumbnail */}
                                    <div className="relative aspect-video overflow-hidden bg-[#252525]">
                                        {item.isPremium && (
                                            <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#D9B76C]/50 bg-black/85 px-3 py-1.5 text-xs font-bold tracking-wide text-[#D9B76C] shadow-lg backdrop-blur-sm">
                                                <Crown size={14} fill="currentColor" />
                                                PREMIUM
                                            </span>
                                        )}
                                        {videoId ? (
                                            <img
                                                src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
                                                alt={item.musicName}
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <Music2 size={42} className="text-[#D9B76C]" />
                                            </div>
                                        )}

                                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition group-hover:opacity-100">
                                            <button
                                                onClick={() => playMusic(item)}
                                                className="flex h-14 w-14 items-center justify-center rounded-full bg-[#D9B76C] text-black shadow-xl transition hover:scale-110"
                                                aria-label={`Play ${item.musicName}`}
                                            >
                                                {isPlaying ? (
                                                    <Pause size={24} />
                                                ) : (
                                                    <Play size={24} fill="currentColor" />
                                                )}
                                            </button>
                                        </div>

                                        {isPlaying && (
                                            <span className="absolute left-3 top-3 rounded-full bg-[#D9B76C] px-3 py-1 text-xs font-semibold text-black">
                                                Now Playing
                                            </span>
                                        )}
                                    </div>

                                    {/* Card Content */}
                                    <div className="p-4">
                                        <h3 className="truncate font-semibold text-white">
                                            {item.musicName}
                                        </h3>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {item.category?.parent?.name || "Uncategorized"}
                                            {item.category?.parent && item.category.name
                                                ? ` • ${item.category.name}`
                                                : ""}
                                        </p>

                                        <div className="mt-4 flex min-h-7 flex-wrap gap-2">
                                            {item.tags.slice(0, 3).map((tag) => (
                                                <span
                                                    key={tag.id}
                                                    className="rounded-full border border-[#D9B76C]/20 bg-[#D9B76C]/10 px-2.5 py-1 text-[10px] text-[#D9B76C]"
                                                >
                                                    {tag.name}
                                                </span>
                                            ))}
                                        </div>

                                        <button
                                            onClick={() => playMusic(item)}
                                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-[#D9B76C]/40 py-2.5 text-sm font-medium text-[#D9B76C] transition hover:bg-[#D9B76C] hover:text-black"
                                        >
                                            <Play size={16} fill="currentColor" />
                                            Play Music
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* Empty */}
                {!loading && !error && filteredMusic.length === 0 && (
                    <div className="rounded-xl border border-white/10 bg-[#191919] py-20 text-center">
                        <Music2 className="mx-auto text-[#D9B76C]" size={42} />
                        <h3 className="mt-4 text-lg font-semibold">No music found</h3>
                        <p className="mt-2 text-sm text-gray-500">
                            Try changing your search or filters.
                        </p>
                    </div>
                )}
            </section>

            {/* Bottom YouTube Player */}
            {playerOpen && currentMusic && youtubeId && (
                <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#D9B76C]/30 bg-[#171717] shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
                    <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-5 md:px-8">
                        {/* YouTube Video */}
                        <div className="flex w-full items-center gap-3 sm:w-auto">
                            <div className="aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-black sm:w-36">
                                <iframe
                                    key={currentMusic.id}
                                    src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&controls=1&rel=0&playsinline=1`}
                                    title={currentMusic.musicName}
                                    allow="autoplay; encrypted-media; picture-in-picture"
                                    allowFullScreen
                                    className="h-full w-full"
                                />
                            </div>

                            <div className="min-w-0 flex-1 sm:w-48">
                                <p className="truncate text-sm font-semibold text-white">
                                    {currentMusic.musicName}
                                </p>
                                <p className="mt-1 truncate text-xs text-gray-500">
                                    {currentMusic.category?.name || "Wedding Music"}
                                </p>
                            </div>

                            <button
                                onClick={closePlayer}
                                className="rounded-full p-2 text-gray-400 hover:bg-white/10 hover:text-white sm:hidden"
                                aria-label="Close player"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Track Controls */}
                        <div className="flex flex-1 items-center justify-center gap-7">
                            <button
                                onClick={playPrevious}
                                className="text-gray-300 transition hover:text-[#D9B76C]"
                                aria-label="Previous track"
                            >
                                <SkipBack size={22} />
                            </button>

                            <span className="text-xs text-gray-400">
                                Use the YouTube player to play or pause
                            </span>

                            <button
                                onClick={playNext}
                                className="text-gray-300 transition hover:text-[#D9B76C]"
                                aria-label="Next track"
                            >
                                <SkipForward size={22} />
                            </button>
                        </div>

                        <button
                            onClick={closePlayer}
                            className="hidden rounded-full p-2 text-gray-400 transition hover:bg-white/10 hover:text-white sm:block"
                            aria-label="Close player"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
}
