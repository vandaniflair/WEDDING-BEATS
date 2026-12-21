
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";

type Client = {
    id: string;
    name: string;
    email: string;
};

export default function CreateProjectPage() {
    const router = useRouter();

    const [clients, setClients] = useState<Client[]>([]);
    const [loadingClients, setLoadingClients] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        projectName: "",
        clientId: "",
        weddingDate: "",
        weddingLocation: "",
        description: "",
        status: "PLANNING",
    });

    useEffect(() => {
        const fetchClients = async () => {
            try {
                const response = await fetch("/api/editor/clients");
                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Unable to load clients.");
                }

                setClients(result.clients || []);
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Unable to load clients."
                );
            } finally {
                setLoadingClients(false);
            }
        };

        fetchClients();
    }, []);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            if (!form.clientId) {
                throw new Error("Please select a client.");
            }

            const payload = {
                ...form,
                weddingDate: form.weddingDate
                    ? new Date(form.weddingDate).toISOString()
                    : null,
                weddingLocation: form.weddingLocation || null,
                description: form.description || null,
            };

            const response = await fetch("/api/editor/projects", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to create project.");
            }

            router.push(`/editor/projects/${result.project.id}`);
            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="mx-auto max-w-3xl space-y-7">
            <div>
                <Link
                    href="/editor/projects"
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[#D9B76C]"
                >
                    <ArrowLeft size={16} />
                    Back to Projects
                </Link>

                <h1 className="mt-5 text-2xl font-bold">Create Wedding Project</h1>
                <p className="mt-1 text-sm text-gray-400">
                    Add a new wedding project and assign it to a client.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-2xl border border-white/10 bg-[#1A1A1A] p-6 md:p-8"
            >
                {error && (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                        {error}
                    </div>
                )}

                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Project Name *
                    </label>
                    <input
                        name="projectName"
                        value={form.projectName}
                        onChange={handleChange}
                        required
                        minLength={2}
                        placeholder="Example: Rahul & Priya Wedding"
                        className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Select Client *
                    </label>

                    <select
                        name="clientId"
                        value={form.clientId}
                        onChange={handleChange}
                        required
                        disabled={loadingClients}
                        className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                    >
                        <option value="">
                            {loadingClients ? "Loading clients..." : "Select a client"}
                        </option>

                        {clients.map((client) => (
                            <option key={client.id} value={client.id}>
                                {client.name} ({client.email})
                            </option>
                        ))}
                    </select>

                    {!loadingClients && clients.length === 0 && (
                        <p className="mt-2 text-xs text-yellow-400">
                            No clients found. Please create a client first.
                            {" "}
                            <Link href="/editor/clients" className="underline">
                                Manage Clients
                            </Link>
                        </p>
                    )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Wedding Date
                        </label>
                        <input
                            type="date"
                            name="weddingDate"
                            value={form.weddingDate}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Project Status
                        </label>
                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                        >
                            <option value="PLANNING">Planning</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Wedding Location
                    </label>
                    <input
                        name="weddingLocation"
                        value={form.weddingLocation}
                        onChange={handleChange}
                        placeholder="Example: Pune, Maharashtra"
                        className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Project Description
                    </label>
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        rows={4}
                        placeholder="Add details about this wedding project..."
                        className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm outline-none focus:border-[#D9B76C]"
                    />
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                    <Link
                        href="/editor/projects"
                        className="rounded-xl border border-white/10 px-5 py-3 text-center text-sm font-medium hover:bg-white/5"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={saving || loadingClients || clients.length === 0}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-6 py-3 text-sm font-bold text-black hover:bg-[#c8a654] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? (
                            <Loader2 size={18} className="animate-spin" />
                        ) : (
                            <Save size={18} />
                        )}
                        {saving ? "Creating..." : "Create Project"}
                    </button>
                </div>
            </form>
        </div>
    );
}
