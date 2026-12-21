
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
    ArrowLeft,
    Search,
    Music2,
    Plus,
    Trash2,
    Play,
    Pause,
    Loader2,
    CheckCircle2,
    X,
} from "lucide-react";

import {
    FaInstagram,
    FaFacebookF,
    FaYoutube,
} from "react-icons/fa";

type MusicItem = {
    id: string;
    musicName: string;
    youtubeUrl: string;
    youtubeVideoId: string;
    thumbnail?: string | null;
    isPremium: boolean;
    category?: {
        id: string;
        name: string;
        parent?: {
            id: string;
            name: string;
        } | null;
    } | null;
    tags: {
        id: string;
        name: string;
    }[];
};

type FunctionMusicItem = {
    id: string;
    functionId: string;
    musicId: string;
    sortOrder: number;
    music: MusicItem;
};

type WeddingFunction = {
    id: string;
    functionName: string;
};

export default function FunctionMusicPage() {
    const params = useParams<{
        id: string;
        functionId: string;
    }>();



    const projectId = params.id;
    const functionId = params.functionId;

    const [libraryMusic, setLibraryMusic] = useState<MusicItem[]>([]);
    const [functionMusic, setFunctionMusic] = useState<FunctionMusicItem[]>([]);
    const [weddingFunction, setWeddingFunction] =
        useState<WeddingFunction | null>(null);

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [addingId, setAddingId] = useState<string | null>(null);
    const [removingId, setRemovingId] = useState<string | null>(null);
    const [playingId, setPlayingId] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch music library, function details and selected songs
    const fetchPageData = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [libraryResponse, functionResponse, selectedResponse] =
                await Promise.all([
                    fetch("/api/music"),
                    fetch(`/api/editor/functions/${functionId}`),
                    fetch(`/api/editor/functions/${functionId}/music`),
                ]);

            const [libraryData, functionData, selectedData] =
                await Promise.all([
                    libraryResponse.json(),
                    functionResponse.json(),
                    selectedResponse.json(),
                ]);

            if (!libraryResponse.ok || !libraryData.success) {
                throw new Error(
                    libraryData.message || "Unable to load music library"
                );
            }

            if (!functionResponse.ok || !functionData.success) {
                throw new Error(
                    functionData.message || "Unable to load wedding function"
                );
            }

            if (!selectedResponse.ok || !selectedData.success) {
                throw new Error(
                    selectedData.message || "Unable to load selected music"
                );
            }

            setLibraryMusic(libraryData.music || []);
            setWeddingFunction(functionData.function);
            setFunctionMusic(selectedData.music || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }, [functionId]);

    useEffect(() => {
        fetchPageData();
    }, [fetchPageData]);

    // Search music by name, category and tags
    const filteredMusic = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        if (!searchText) return libraryMusic;

        return libraryMusic.filter((item) => {
            const searchableText = [
                item.musicName,
                item.category?.name || "",
                item.category?.parent?.name || "",
                ...item.tags.map((tag) => tag.name),
            ]
                .join(" ")
                .toLowerCase();

            return searchableText.includes(searchText);
        });
    }, [libraryMusic, search]);

    console.log("filter music", filteredMusic);

    const getYouTubeVideoId = (url: string) => {
        try {
            const parsedUrl = new URL(url);

            if (parsedUrl.hostname.includes("youtu.be")) {
                return parsedUrl.pathname.slice(1);
            }

            return parsedUrl.searchParams.get("v");
        } catch {
            return null;
        }
    };

    // IDs of songs already added to this function
    const addedMusicIds = useMemo(() => {
        return new Set(functionMusic.map((item) => item.musicId));
    }, [functionMusic]);

    // Add music to function
    const handleAddMusic = async (musicId: string) => {
        try {
            setAddingId(musicId);
            setError("");
            setSuccess("");

            const response = await fetch(
                `/api/editor/functions/${functionId}/music`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ musicId }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to add music");
            }

            setFunctionMusic((previous) => [
                ...previous,
                data.functionMusic,
            ]);

            setSuccess("Music added to function successfully!");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to add music"
            );
        } finally {
            setAddingId(null);
        }
    };

    // Remove music from function
    const handleRemoveMusic = async (musicId: string) => {
        try {
            setRemovingId(musicId);
            setError("");
            setSuccess("");

            const response = await fetch(
                `/api/editor/functions/${functionId}/music/${musicId}`,
                {
                    method: "DELETE",
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to remove music");
            }

            setFunctionMusic((previous) =>
                previous.filter((item) => item.musicId !== musicId)
            );

            if (playingId === musicId) {
                setPlayingId(null);
            }

            setSuccess("Music removed successfully!");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to remove music"
            );
        } finally {
            setRemovingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="animate-spin text-[#D9B76C]" size={35} />
            </div>
        );
    }

    if (!weddingFunction && error) {
        return (
            <div className="p-6">
                <p className="text-red-400">{error}</p>
                <button
                    onClick={fetchPageData}
                    className="mt-4 rounded-lg bg-[#D9B76C] px-5 py-2 text-black"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-7 p-4 md:p-7">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <Link
                        href={`/editor/projects/${projectId}`}
                        className="mb-3 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[#D9B76C]"
                    >
                        <ArrowLeft size={16} />
                        Back to Project
                    </Link>

                    <h1 className="text-2xl font-bold text-white md:text-3xl">
                        Manage Function Music
                    </h1>

                    <p className="mt-2 text-gray-400">
                        Add and manage songs for{" "}
                        <span className="font-semibold text-[#D9B76C]">
                            {weddingFunction?.functionName}
                        </span>
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-[#D9B76C]/20 bg-[#D9B76C]/10 px-4 py-3">
                    <Music2 className="text-[#D9B76C]" size={22} />
                    <div>
                        <p className="text-xs text-gray-400">Selected Songs</p>
                        <p className="text-lg font-bold text-white">
                            {functionMusic.length}
                        </p>
                    </div>
                </div>
            </div>

            {/* Notifications */}
            {error && (
                <div className="flex items-center justify-between rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                    <button onClick={() => setError("")}>
                        <X size={18} />
                    </button>
                </div>
            )}

            {success && (
                <div className="flex items-center justify-between rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400">
                    {success}
                    <button onClick={() => setSuccess("")}>
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Selected Function Playlist */}
            <section className="rounded-2xl border border-white/10 bg-[#171717] p-5">
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-white">
                            Function Playlist
                        </h2>
                        <p className="mt-1 text-sm text-gray-400">
                            Songs currently selected for this function
                        </p>
                    </div>

                    <Music2 className="text-[#D9B76C]" size={25} />
                </div>

                {functionMusic.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
                        <Music2
                            size={38}
                            className="mx-auto mb-3 text-gray-600"
                        />
                        <p className="font-medium text-gray-300">
                            No songs added yet
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Select songs from the music library below.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {functionMusic.map((item, index) => (
                            <div
                                key={item.id}
                                className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#202020] p-3 sm:flex-row sm:items-center"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-6 text-sm text-gray-500">
                                        {index + 1}.
                                    </span>

                                    <img
                                        src={
                                            item.music.thumbnail ||
                                            `https://img.youtube.com/vi/${item.music.youtubeVideoId}/mqdefault.jpg`
                                        }
                                        alt={item.music.musicName}
                                        className="h-16 w-24 rounded-lg object-cover"
                                    />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h3 className="font-medium text-white">
                                        {item.music.musicName}
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-400">
                                        {item.music.category?.name || "Uncategorized"}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() =>
                                            setPlayingId(
                                                playingId === item.musicId
                                                    ? null
                                                    : item.musicId
                                            )
                                        }
                                        className="rounded-lg border border-white/10 p-2 text-gray-300 hover:border-[#D9B76C] hover:text-[#D9B76C]"
                                        title="Preview song"
                                    >
                                        {playingId === item.musicId ? (
                                            <Pause size={17} />
                                        ) : (
                                            <Play size={17} />
                                        )}
                                    </button>

                                    <button
                                        onClick={() => handleRemoveMusic(item.musicId)}
                                        disabled={removingId === item.musicId}
                                        className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                                        title="Remove song"
                                    >
                                        {removingId === item.musicId ? (
                                            <Loader2 size={17} className="animate-spin" />
                                        ) : (
                                            <Trash2 size={17} />
                                        )}
                                    </button>
                                </div>

                                {playingId === item.musicId && (
                                    <div className="w-full sm:hidden">
                                        <iframe
                                            src={`https://www.youtube.com/embed/${item.music.youtubeVideoId}?autoplay=1`}
                                            title={item.music.musicName}
                                            className="aspect-video w-full rounded-lg"
                                            allow="autoplay; encrypted-media"
                                            allowFullScreen
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Desktop YouTube preview */}
                {playingId && (
                    <div className="mt-5 hidden sm:block">
                        {(() => {
                            const selected = functionMusic.find(
                                (item) => item.musicId === playingId
                            );

                            if (!selected) return null;

                            return (
                                <iframe
                                    src={`https://www.youtube.com/embed/${selected.music.youtubeVideoId}?autoplay=1`}
                                    title={selected.music.musicName}
                                    className="aspect-video w-full max-w-2xl rounded-xl"
                                    allow="autoplay; encrypted-media"
                                    allowFullScreen
                                />
                            );
                        })()}
                    </div>
                )}
            </section>

            {/* Music Library */}
            <section className="space-y-5">
                <div>
                    <h2 className="text-xl font-semibold text-white">
                        Music Library
                    </h2>
                    <p className="mt-1 text-sm text-gray-400">
                        Search your existing music collection and add songs to this function.
                    </p>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search
                        size={20}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search music, categories or tags..."
                        className="w-full rounded-xl border border-white/10 bg-[#171717] py-3 pl-12 pr-4 text-white outline-none placeholder:text-gray-500 focus:border-[#D9B76C]"
                    />
                </div>

                {/* Music Cards */}
                {filteredMusic.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#171717] py-12 text-center">
                        <Music2 className="mx-auto mb-3 text-gray-600" size={35} />
                        <p className="text-gray-400">No music found.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {filteredMusic.map((item) => {
                            const isAdded = addedMusicIds.has(item.id);
                            const isAdding = addingId === item.id;
                            const videoId = getYouTubeVideoId(item.youtubeUrl);
                            return (
                                <div
                                    key={item.id}
                                    className="overflow-hidden rounded-xl border border-white/10 bg-[#171717] transition hover:border-[#D9B76C]/40"
                                >
                                    <div className="relative">
                                        <img
                                            src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                                            alt={item.musicName}
                                            className="h-44 w-full object-cover rounded-lg"
                                            onError={(e) => {
                                                const img = e.currentTarget;

                                                if (!img.src.includes("hqdefault.jpg")) {
                                                    img.src = `https://img.youtube.com/vi/${item.youtubeVideoId}/hqdefault.jpg`;
                                                }
                                            }}
                                        />


                                        {item.isPremium && (
                                            <span className="absolute right-3 top-3 rounded-full bg-[#D9B76C] px-3 py-1 text-xs font-bold text-black">
                                                PREMIUM
                                            </span>
                                        )}

                                        <a
                                            href={item.youtubeUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="absolute bottom-3 right-3 rounded-full bg-black/70 p-2 text-white hover:text-[#D9B76C]"
                                            title="Open on YouTube"
                                        >
                                            <FaYoutube size={20} />
                                        </a>
                                    </div>

                                    <div className="space-y-3 p-4">
                                        <h3 className="line-clamp-2 font-semibold text-white">
                                            {item.musicName}
                                        </h3>

                                        <p className="text-xs text-gray-400">
                                            {item.category?.parent?.name
                                                ? `${item.category.parent.name} / `
                                                : ""}
                                            {item.category?.name || "Uncategorized"}
                                        </p>

                                        <div className="flex flex-wrap gap-1">
                                            {item.tags.slice(0, 3).map((tag) => (
                                                <span
                                                    key={tag.id}
                                                    className="rounded-full bg-white/5 px-2 py-1 text-xs text-gray-400"
                                                >
                                                    {tag.name}
                                                </span>
                                            ))}
                                        </div>

                                        <button
                                            onClick={() => handleAddMusic(item.id)}
                                            disabled={isAdded || isAdding}
                                            className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${isAdded
                                                ? "cursor-not-allowed bg-green-500/10 text-green-400"
                                                : "bg-[#D9B76C] text-black hover:bg-[#c9a65a]"
                                                }`}
                                        >
                                            {isAdding ? (
                                                <>
                                                    <Loader2 size={17} className="animate-spin" />
                                                    Adding...
                                                </>
                                            ) : isAdded ? (
                                                <>
                                                    <CheckCircle2 size={17} />
                                                    Added to Function
                                                </>
                                            ) : (
                                                <>
                                                    <Plus size={17} />
                                                    Add to Function
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
