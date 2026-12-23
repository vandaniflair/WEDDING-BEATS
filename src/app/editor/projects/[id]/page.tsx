
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    UserRound,
    Plus,
    Pencil,
    Trash2,
    Loader2,
    Save,
    X,
} from "lucide-react";

import { Music2 } from "lucide-react";

type Project = {
    id: string;
    projectName: string;
    weddingDate: string | null;
    weddingLocation: string | null;
    description: string | null;
    status: string;
    client: {
        id: string;
        name: string;
        email: string;
        phone?: string | null;
    };
};

type WeddingFunction = {
    id: string;
    functionName: string;
    functionDate: string | null;
    description: string | null;
};

function formatDate(date: string | null) {
    if (!date) return "Not scheduled";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export default function ProjectDetailsPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const projectId = params.id;

    const [project, setProject] = useState<Project | null>(null);
    const [functions, setFunctions] = useState<WeddingFunction[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [functionName, setFunctionName] = useState("");
    const [functionDate, setFunctionDate] = useState("");
    const [functionDescription, setFunctionDescription] = useState("");

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState("");
    const [editDate, setEditDate] = useState("");
    const [editDescription, setEditDescription] = useState("");

    const fetchProject = useCallback(async () => {
        const response = await fetch(`/api/editor/projects/${projectId}`);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to load project.");
        }

        setProject(result.project);
    }, [projectId]);

    const fetchFunctions = useCallback(async () => {
        const response = await fetch(
            `/api/editor/projects/${projectId}/functions`
        );
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to load functions.");
        }

        setFunctions(result.functions || []);
    }, [projectId]);

    const loadPage = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            await Promise.all([
                fetchProject(),
                fetchFunctions(),
            ]);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, [fetchProject, fetchFunctions]);

    useEffect(() => {
        loadPage();
    }, [loadPage]);

    const addFunction = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            const response = await fetch(
                `/api/editor/projects/${projectId}/functions`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        functionName,
                        functionDate: functionDate
                            ? new Date(functionDate).toISOString()
                            : null,
                        description: functionDescription || null,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to add function.");
            }

            setFunctionName("");
            setFunctionDate("");
            setFunctionDescription("");

            await fetchFunctions();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to add function."
            );
        } finally {
            setSaving(false);
        }
    };

    const startEditing = (item: WeddingFunction) => {
        setEditingId(item.id);
        setEditName(item.functionName);
        setEditDate(
            item.functionDate ? item.functionDate.slice(0, 10) : ""
        );
        setEditDescription(item.description || "");
    };

    const updateFunction = async (id: string) => {
        try {
            setSaving(true);
            setError("");

            const response = await fetch(`/api/editor/functions/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    functionName: editName,
                    functionDate: editDate
                        ? new Date(editDate).toISOString()
                        : null,
                    description: editDescription || null,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to update function.");
            }

            setEditingId(null);
            await fetchFunctions();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to update function."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteFunction = async (id: string) => {
        if (!window.confirm("Delete this wedding function?")) return;

        try {
            const response = await fetch(`/api/editor/functions/${id}`, {
                method: "DELETE",
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to delete function.");
            }

            setFunctions((previous) =>
                previous.filter((item) => item.id !== id)
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to delete function."
            );
        }
    };

    const updateProjectStatus = async (
        e: React.ChangeEvent<HTMLSelectElement>
    ) => {
        if (!project) return;

        const newStatus = e.target.value;

        try {
            const response = await fetch(`/api/editor/projects/${projectId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    status: newStatus,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to update status.");
            }

            setProject(result.project || {
                ...project,
                status: newStatus,
            });
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to update status."
            );
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center gap-3 text-[#D9B76C]">
                <Loader2 className="animate-spin" />
                Loading project...
            </div>
        );
    }

    if (!project) {
        return (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-red-400">
                {error || "Project not found."}
                <Link href="/editor/projects" className="ml-2 underline">
                    Back to Projects
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-7">
            <div>
                <Link
                    href="/editor/projects"
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[#D9B76C]"
                >
                    <ArrowLeft size={16} />
                    Back to Projects
                </Link>

                <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <h1 className="text-2xl font-bold">
                            {project.projectName}
                        </h1>
                        <p className="mt-2 text-sm text-gray-400">
                            Wedding project details and functions
                        </p>
                    </div>

                    <select
                        value={project.status}
                        onChange={updateProjectStatus}
                        className="rounded-xl border border-white/10 bg-[#1A1A1A] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                    >
                        <option value="PLANNING">Planning</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                </div>
            )}

            <section className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#1A1A1A] p-6">
                    <h2 className="mb-5 font-bold">Wedding Information</h2>

                    <div className="space-y-5">
                        <div className="flex gap-3">
                            <CalendarDays className="text-[#D9B76C]" />
                            <div>
                                <p className="text-xs text-gray-500">Wedding Date</p>
                                <p className="mt-1 text-sm">
                                    {formatDate(project.weddingDate)}
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <MapPin className="text-[#D9B76C]" />
                            <div>
                                <p className="text-xs text-gray-500">Location</p>
                                <p className="mt-1 text-sm">
                                    {project.weddingLocation || "Not provided"}
                                </p>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Description</p>
                            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-300">
                                {project.description || "No description provided."}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#1A1A1A] p-6">
                    <h2 className="mb-5 font-bold">Client Information</h2>

                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D9B76C]/10 text-[#D9B76C]">
                            <UserRound size={23} />
                        </div>
                        <div>
                            <p className="font-semibold">{project.client.name}</p>
                            <p className="text-sm text-gray-400">
                                {project.client.email}
                            </p>
                        </div>
                    </div>

                    {project.client.phone && (
                        <p className="mt-5 text-sm text-gray-400">
                            Phone: {project.client.phone}
                        </p>
                    )}
                </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
                {/* Add function */}
                <div className="h-fit rounded-2xl border border-white/10 bg-[#1A1A1A] p-6">
                    <h2 className="mb-5 font-bold">Add Wedding Function</h2>

                    <form onSubmit={addFunction} className="space-y-4">
                        <div>
                            <label className="mb-2 block text-sm">
                                Function Name *
                            </label>
                            <input
                                value={functionName}
                                onChange={(e) => setFunctionName(e.target.value)}
                                required
                                minLength={2}
                                placeholder="Example: Haldi Ceremony"
                                className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm">
                                Function Date
                            </label>
                            <input
                                type="date"
                                value={functionDate}
                                onChange={(e) => setFunctionDate(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm">
                                Description
                            </label>
                            <textarea
                                value={functionDescription}
                                onChange={(e) => setFunctionDescription(e.target.value)}
                                rows={3}
                                placeholder="Function details..."
                                className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-5 py-3 text-sm font-bold text-black hover:bg-[#c8a654] disabled:opacity-50"
                        >
                            {saving ? (
                                <Loader2 size={17} className="animate-spin" />
                            ) : (
                                <Plus size={17} />
                            )}
                            Add Function
                        </button>
                    </form>
                </div>

                {/* Functions list */}
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1A]">
                    <div className="border-b border-white/10 p-5">
                        <h2 className="font-bold">Wedding Functions</h2>
                        <p className="mt-1 text-xs text-gray-400">
                            {functions.length} function(s) added
                        </p>
                    </div>

                    {functions.length === 0 ? (
                        <div className="p-10 text-center text-sm text-gray-400">
                            No functions added yet.
                        </div>
                    ) : (
                        <div className="divide-y divide-white/10">
                            {functions.map((item) => (
                                <div key={item.id} className="p-5">
                                    {editingId === item.id ? (
                                        <div className="space-y-3">
                                            <input
                                                value={editName}
                                                onChange={(e) => setEditName(e.target.value)}
                                                className="w-full rounded-lg border border-white/10 bg-[#101010] px-3 py-2 text-sm"
                                            />

                                            <input
                                                type="date"
                                                value={editDate}
                                                onChange={(e) => setEditDate(e.target.value)}
                                                className="w-full rounded-lg border border-white/10 bg-[#101010] px-3 py-2 text-sm"
                                            />

                                            <textarea
                                                value={editDescription}
                                                onChange={(e) => setEditDescription(e.target.value)}
                                                rows={2}
                                                className="w-full rounded-lg border border-white/10 bg-[#101010] px-3 py-2 text-sm"
                                            />

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => updateFunction(item.id)}
                                                    disabled={saving}
                                                    className="inline-flex items-center gap-2 rounded-lg bg-[#D9B76C] px-3 py-2 text-xs font-bold text-black"
                                                >
                                                    <Save size={14} /> Save
                                                </button>

                                                <button
                                                    onClick={() => setEditingId(null)}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs"
                                                >
                                                    <X size={14} /> Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold">
                                                    {item.functionName}
                                                </h3>

                                                <p className="mt-2 flex items-center gap-2 text-xs text-[#D9B76C]">
                                                    <CalendarDays size={14} />
                                                    {formatDate(item.functionDate)}
                                                </p>

                                                {item.description && (
                                                    <p className="mt-2 text-sm text-gray-400">
                                                        {item.description}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex gap-2">

                                                {/* Manage Music */}
                                                <Link
                                                    href={`/editor/projects/${projectId}/functions/${item.id}/music`}
                                                    title="Manage Function Music"
                                                    className="inline-flex items-center gap-2 rounded-lg bg-[#D9B76C] px-3 py-2 text-xs font-bold text-black hover:bg-[#c8a654]"
                                                >
                                                    <Music2 size={15} />
                                                    Manage Music
                                                </Link>

                                                <button
                                                    onClick={() => startEditing(item)}
                                                    title="Edit function"
                                                    className="rounded-lg border border-white/10 p-2 text-[#D9B76C] hover:bg-white/10"
                                                >
                                                    <Pencil size={15} />
                                                </button>

                                                <button
                                                    onClick={() => deleteFunction(item.id)}
                                                    title="Delete function"
                                                    className="rounded-lg border border-white/10 p-2 text-red-400 hover:bg-red-500/10"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
