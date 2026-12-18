
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Music2,
    Plus,
    Search,
    Upload,
    Pencil,
    ExternalLink,
    Filter,
    Music,
    FolderOpen,
    RefreshCw,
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
    createdAt: string;
    isPremium: boolean;
    category?: {
        id: string;
        name: string;
        parentId?: string | null;
        parent?: {
            id: string;
            name: string;
        } | null;
    } | null;
};

export default function MusicLibraryPage() {
    const [musicList, setMusicList] = useState<MusicItem[]>([]);
    const [search, setSearch] = useState("");
    
    const [categoryFilter, setCategoryFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchMusic = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch("/api/admin/music", {
                method: "GET",
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to load music.");
            }

            setMusicList(result.music || []);
        } catch (err) {
            console.error("Fetch music error:", err);
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMusic();
    }, []);

    const categories = useMemo(() => {
        return Array.from(
            new Map(
                musicList
                    .filter((music) => music.category)
                    .map((music) => [
                        music.category!.id,
                        music.category!,
                    ])
            ).values()
        );
    }, [musicList]);

    const filteredMusic = musicList.filter((music) => {
        const matchesSearch = music.musicName
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
            categoryFilter === "ALL" ||
            music.category?.id === categoryFilter;

        return matchesSearch && matchesCategory;
    });

    return (
        <div className="space-y-6">
            {/* Heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <Music2 size={16} />
                        <span>Music Management</span>
                        <span>/</span>
                        <span className="text-[#D9B76C]">All Music</span>
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                        Music Library
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Manage your wedding music collection and YouTube links.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={fetchMusic}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <Link
                        href="/admin/import"
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                        <Upload size={17} />
                        Bulk Import
                    </Link>

                    <Link
                        href="/admin/music/add"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#D9B76C] px-4 py-2.5 text-sm font-semibold text-black hover:bg-[#c9a557]"
                    >
                        <Plus size={18} />
                        Add Music
                    </Link>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    title="Total Music"
                    value={musicList.length}
                    icon={<Music size={21} />}
                />

                <StatCard
                    title="Categories Used"
                    value={categories.length}
                    icon={<FolderOpen size={21} />}
                />

                <StatCard
                    title="YouTube Links"
                    value={musicList.filter((item) => item.youtubeUrl).length}
                    icon={<FaYoutube size={21} />}
                />
            </div>

            {/* Search and Filter */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-[#171717]">
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={19}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search music by name..."
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-[#D9B76C] dark:border-gray-700 dark:bg-[#202020] dark:text-white"
                        />
                    </div>

                    <div className="relative">
                        <Filter
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 py-3 pl-9 pr-9 text-sm text-gray-700 outline-none focus:border-[#D9B76C] dark:border-gray-700 dark:bg-[#202020] dark:text-gray-200 sm:w-56"
                        >
                            <option value="ALL">All Categories</option>

                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                </div>
            )}

            {/* Music Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-[#171717]">
                <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800">
                    <div>
                        <h2 className="font-semibold text-gray-900 dark:text-white">
                            All Music
                        </h2>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {filteredMusic.length} music records found
                        </p>
                    </div>

                    <Music2 className="text-[#D9B76C]" size={22} />
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <RefreshCw className="mb-3 animate-spin text-[#D9B76C]" size={28} />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Loading music...
                        </p>
                    </div>
                ) : filteredMusic.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left text-sm">
                            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-[#202020] dark:text-gray-400">
                                <tr>
                                    <th className="px-5 py-4">Music Name</th>
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Premium Music</th>
                                    <th className="px-5 py-4">YouTube</th>
                                    <th className="px-5 py-4">Date Added</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {filteredMusic.map((music) => (
                                    <tr
                                        key={music.id}
                                        className="transition hover:bg-gray-50 dark:hover:bg-[#202020]"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D9B76C]/15 text-[#D9B76C]">
                                                    <Music2 size={20} />
                                                </div>

                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {music.musicName}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            {music.category ? (
                                                <div className="space-y-1">
                                                    <p className="font-semibold text-gray-900 dark:text-white">
                                                        {music.category.parent?.name || music.category.name}
                                                    </p>

                                                    {music.category.parent && (
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                                            Child: {music.category.name}
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-gray-400">Uncategorized</span>
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            {music.isPremium ? (
                                                <span className="inline-flex items-center rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800 dark:bg-yellow-500/15 dark:text-yellow-400">
                                                    YES
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                                    NO
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            <a
                                                href={music.youtubeUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 text-red-500 hover:underline"
                                            >
                                                <FaYoutube size={17} />
                                                Open YouTube
                                                <ExternalLink size={13} />
                                            </a>
                                        </td>

                                        <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                                            {new Date(music.createdAt).toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end">
                                                <Link
                                                    href={`/admin/music/edit/${music.id}`}
                                                    title="Edit music"
                                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:border-[#D9B76C] hover:text-[#D9B76C] dark:border-gray-700 dark:text-gray-300"
                                                >
                                                    <Pencil size={16} />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#D9B76C]/10 text-[#D9B76C]">
                            <Music2 size={38} />
                        </div>

                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {search || categoryFilter !== "ALL"
                                ? "No music found"
                                : "Your music library is empty"}
                        </h3>

                        <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
                            {search || categoryFilter !== "ALL"
                                ? "Try changing your search or category filter."
                                : "Start building your wedding music collection by adding YouTube music links."}
                        </p>

                        {!search && categoryFilter === "ALL" && (
                            <Link
                                href="/admin/music/add"
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D9B76C] px-5 py-3 text-sm font-semibold text-black hover:bg-[#c9a557]"
                            >
                                <Plus size={17} />
                                Add Your First Music
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

function StatCard({
    title,
    value,
    icon,
}: {
    title: string;
    value: number;
    icon: React.ReactNode;
}) {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-[#171717]">
            <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    {title}
                </p>

                <div className="rounded-xl bg-[#D9B76C]/15 p-2.5 text-[#D9B76C]">
                    {icon}
                </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-gray-900 dark:text-white">
                {value}
            </p>
        </div>
    );
}
