
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Plus,
    Search,
    FolderKanban,
    CalendarDays,
    MapPin,
    UserRound,
    Eye,
    Trash2,
    Loader2,
    Share2,
    Copy,
    Check,
} from "lucide-react";

type Project = {
    id: string;
    projectName: string;
    weddingDate: string | null;
    weddingLocation: string | null;
    status: string;
    client: {
        id: string;
        name: string;
        email: string;
    };
    _count?: {
        functions: number;
    };
};

const statusStyles: Record<string, string> = {
    PLANNING: "bg-blue-500/10 text-blue-400",
    IN_PROGRESS: "bg-yellow-500/10 text-yellow-400",
    COMPLETED: "bg-green-500/10 text-green-400",
    CANCELLED: "bg-red-500/10 text-red-400",
};

function formatDate(date: string | null) {
    if (!date) return "Not scheduled";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [sharingProjectId, setSharingProjectId] = useState<string | null>(null);
    const [shareLinks, setShareLinks] = useState<Record<string, string>>({});
    const [copiedProjectId, setCopiedProjectId] = useState<string | null>(null);

    const [expiryOption, setExpiryOption] = useState("never");
    const [customExpiryDate, setCustomExpiryDate] = useState("");

    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch("/api/editor/projects");
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to fetch projects.");
            }

            setProjects(result.projects || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const filteredProjects = useMemo(() => {
        return projects.filter((project) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                project.projectName.toLowerCase().includes(searchValue) ||
                project.client?.name?.toLowerCase().includes(searchValue);

            const matchesStatus =
                status === "ALL" || project.status === status;

            return matchesSearch && matchesStatus;
        });
    }, [projects, search, status]);

    const deleteProject = async (id: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project? Its wedding functions will also be deleted."
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);

            const response = await fetch(`/api/editor/projects/${id}`, {
                method: "DELETE",
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to delete project.");
            }

            setProjects((previous) =>
                previous.filter((project) => project.id !== id)
            );
        } catch (err) {
            alert(
                err instanceof Error ? err.message : "Delete failed."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const generateShareLink = async (projectId: string) => {
        try {
            setSharingProjectId(projectId);
    
            let expiresAt: string | null = null;
    
            if (expiryOption === "1day") {
                const date = new Date();
                date.setDate(date.getDate() + 1);
                expiresAt = date.toISOString();
            } else if (expiryOption === "7days") {
                const date = new Date();
                date.setDate(date.getDate() + 7);
                expiresAt = date.toISOString();
            } else if (expiryOption === "30days") {
                const date = new Date();
                date.setDate(date.getDate() + 30);
                expiresAt = date.toISOString();
            } else if (expiryOption === "custom") {
                if (!customExpiryDate) {
                    alert("Please select a custom expiry date.");
                    return;
                }
    
                const date = new Date(`${customExpiryDate}T23:59:59`);
    
                if (date <= new Date()) {
                    alert("Please select a future expiry date.");
                    return;
                }
    
                expiresAt = date.toISOString();
            }
    
            const response = await fetch(
                `/api/editor/projects/${projectId}/shares`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ expiresAt }),
                }
            );
    
            const result = await response.json();
    
            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to generate sharing link."
                );
            }
    
            setShareLinks((previous) => ({
                ...previous,
                [projectId]: result.share.shareUrl,
            }));
    
        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Unable to generate sharing link."
            );
        } finally {
            setSharingProjectId(null);
        }
    };

    const copyShareLink = async (projectId: string) => {
        const link = shareLinks[projectId];

        if (!link) return;

        try {
            await navigator.clipboard.writeText(link);
            setCopiedProjectId(projectId);

            setTimeout(() => {
                setCopiedProjectId(null);
            }, 2000);
        } catch {
            alert("Unable to copy link. Please copy it manually.");
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center gap-3 text-[#D9B76C]">
                <Loader2 className="animate-spin" />
                Loading projects...
            </div>
        );
    }

    return (
        <div className="space-y-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold">Wedding Projects</h1>
                    <p className="mt-1 text-sm text-gray-400">
                        Manage your wedding projects and events.
                    </p>
                </div>

                <Link
                    href="/editor/projects/create"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-5 py-3 text-sm font-bold text-black hover:bg-[#c8a654]"
                >
                    <Plus size={18} />
                    Create Project
                </Link>
            </div>

            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                    <button
                        onClick={fetchProjects}
                        className="ml-3 underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    { label: "Total Projects", value: projects.length },
                    {
                        label: "Planning",
                        value: projects.filter(p => p.status === "PLANNING").length,
                    },
                    {
                        label: "In Progress",
                        value: projects.filter(p => p.status === "IN_PROGRESS").length,
                    },
                    {
                        label: "Completed",
                        value: projects.filter(p => p.status === "COMPLETED").length,
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-2xl border border-white/10 bg-[#1A1A1A] p-5"
                    >
                        <p className="text-sm text-gray-400">{item.label}</p>
                        <h2 className="mt-3 text-3xl font-bold">{item.value}</h2>
                    </div>
                ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                    <Search
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search project or client..."
                        className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#D9B76C]"
                    />
                </div>

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="rounded-xl border border-white/10 bg-[#1A1A1A] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                >
                    <option value="ALL">All Statuses</option>
                    <option value="PLANNING">Planning</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1A]">
                <div className="border-b border-white/10 p-5">
                    <h2 className="font-bold">All Projects</h2>
                    <p className="mt-1 text-xs text-gray-400">
                        {filteredProjects.length} project(s) found
                    </p>
                </div>

                {filteredProjects.length === 0 ? (
                    <div className="p-12 text-center">
                        <FolderKanban
                            size={40}
                            className="mx-auto text-gray-600"
                        />
                        <h3 className="mt-4 font-semibold">No projects found</h3>
                        <p className="mt-2 text-sm text-gray-400">
                            Create your first wedding project.
                        </p>
                        <Link
                            href="/editor/projects/create"
                            className="mt-5 inline-flex items-center gap-2 text-sm text-[#D9B76C]"
                        >
                            <Plus size={16} />
                            Create Project
                        </Link>
                    </div>
                ) : (
                    <div className="divide-y divide-white/10">
                        {filteredProjects.map((project) => (
                            <div
                                key={project.id}
                                className="flex flex-col justify-between gap-5 p-5 transition hover:bg-white/[0.02] lg:flex-row lg:items-center"
                            >
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-semibold">
                                        {project.projectName}
                                    </h3>

                                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-400">
                                        <span className="flex items-center gap-2">
                                            <UserRound size={14} />
                                            {project.client?.name || "No client"}
                                        </span>

                                        <span className="flex items-center gap-2">
                                            <CalendarDays size={14} />
                                            {formatDate(project.weddingDate)}
                                        </span>

                                        {project.weddingLocation && (
                                            <span className="flex items-center gap-2">
                                                <MapPin size={14} />
                                                {project.weddingLocation}
                                            </span>
                                        )}

                                        <span>
                                            {project._count?.functions ?? 0} functions
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[project.status] ||
                                            "bg-gray-500/10 text-gray-400"
                                            }`}
                                    >
                                        {project.status.replace("_", " ")}
                                    </span>
                                    <div className="flex flex-col gap-2">
    <label className="text-xs font-medium text-gray-400">
        Link Expiry
    </label>

    <select
        value={expiryOption}
        onChange={(e) => setExpiryOption(e.target.value)}
        className="rounded-lg border border-white/10 bg-[#202020] px-3 py-2 text-sm text-white outline-none focus:border-[#D9B76C]"
    >
        <option value="never">Never expire</option>
        <option value="1day">1 day</option>
        <option value="7days">7 days</option>
        <option value="30days">30 days</option>
        <option value="custom">Custom date</option>
    </select>

    {expiryOption === "custom" && (
        <input
            type="date"
            value={customExpiryDate}
            min={new Date().toLocaleDateString("en-CA")}
            onChange={(e) => setCustomExpiryDate(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#202020] px-3 py-2 text-sm text-white"
        />
    )}
</div>
                                    <button
                                        onClick={() => generateShareLink(project.id)}
                                        disabled={sharingProjectId === project.id}
                                        title="Generate client sharing link"
                                        className="inline-flex items-center gap-2 rounded-lg border border-[#D9B76C]/30 px-3 py-2 text-xs font-semibold text-[#D9B76C] hover:bg-[#D9B76C]/10 disabled:opacity-50"
                                    >
                                        {sharingProjectId === project.id ? (
                                            <Loader2 size={15} className="animate-spin" />
                                        ) : (
                                            <Share2 size={15} />
                                        )}
                                        Share
                                    </button>

                                    {shareLinks[project.id] && (
                                        <button
                                            onClick={() => copyShareLink(project.id)}
                                            className="inline-flex items-center gap-2 rounded-lg bg-[#D9B76C] px-3 py-2 text-xs font-bold text-black hover:bg-[#c8a654]"
                                        >
                                            {copiedProjectId === project.id ? (
                                                <>
                                                    <Check size={15} />
                                                    Copied
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={15} />
                                                    Copy Link
                                                </>
                                            )}
                                        </button>
                                    )}

                                    <Link
                                        href={`/editor/projects/${project.id}`}
                                        title="View project"
                                        className="rounded-lg border border-white/10 p-2 text-[#D9B76C] hover:bg-white/10"
                                    >
                                        <Eye size={17} />
                                    </Link>

                                    <button
                                        onClick={() => deleteProject(project.id)}
                                        disabled={deletingId === project.id}
                                        title="Delete project"
                                        className="rounded-lg border border-white/10 p-2 text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                                    >
                                        {deletingId === project.id ? (
                                            <Loader2 size={17} className="animate-spin" />
                                        ) : (
                                            <Trash2 size={17} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
