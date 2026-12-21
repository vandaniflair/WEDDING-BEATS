
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Users,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Loader2,
    Mail,
    Phone,
    UserRound,
    RefreshCw,
} from "lucide-react";

type Client = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
};

type ClientForm = {
    name: string;
    email: string;
    phone: string;
    notes: string;
};

const initialForm: ClientForm = {
    name: "",
    email: "",
    phone: "",
    notes: "",
};

export default function EditorClientsPage() {
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [form, setForm] = useState<ClientForm>(initialForm);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch all clients
    const fetchClients = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch("/api/editor/clients");
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to fetch clients.");
            }

            setClients(result.clients || []);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    // Search clients
    const filteredClients = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        if (!searchText) return clients;

        return clients.filter((client) =>
            client.name.toLowerCase().includes(searchText) ||
            client.email.toLowerCase().includes(searchText) ||
            (client.phone || "").includes(searchText)
        );
    }, [clients, search]);

    // Open create modal
    const openAddModal = () => {
        setEditingClient(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
        setModalOpen(true);
    };

    // Open edit modal
    const openEditModal = (client: Client) => {
        setEditingClient(client);

        setForm({
            name: client.name,
            email: client.email,
            phone: client.phone || "",
            notes: client.notes || "",
        });

        setError("");
        setSuccess("");
        setModalOpen(true);
    };

    // Handle form inputs
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Create or update client
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const url = editingClient
                ? `/api/editor/clients/${editingClient.id}`
                : "/api/editor/clients";

            const response = await fetch(url, {
                method: editingClient ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: form.name.trim(),
                    email: form.email.trim().toLowerCase(),
                    phone: form.phone.trim() || null,
                    notes: form.notes.trim() || null,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to save client.");
            }

            setSuccess(
                editingClient
                    ? "Client updated successfully."
                    : "Client created successfully."
            );

            setModalOpen(false);
            setForm(initialForm);
            setEditingClient(null);

            await fetchClients();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete client
    const handleDelete = async (client: Client) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${client.name}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            const response = await fetch(
                `/api/editor/clients/${client.id}`,
                {
                    method: "DELETE",
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to delete client.");
            }

            setSuccess("Client deleted successfully.");
            await fetchClients();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        }
    };

    return (
        <div className="space-y-7">

            {/* Page heading */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#D9B76C]/10 p-3">
                            <Users className="text-[#D9B76C]" size={24} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold">
                                Client Management
                            </h1>
                            <p className="mt-1 text-sm text-gray-400">
                                Manage your wedding clients and their details.
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={openAddModal}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#c8a654]"
                >
                    <Plus size={18} />
                    Add New Client
                </button>
            </section>

            {/* Notifications */}
            {success && (
                <div className="flex items-center justify-between rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                    {success}
                    <button onClick={() => setSuccess("")} aria-label="Dismiss">
                        <X size={17} />
                    </button>
                </div>
            )}

            {error && !modalOpen && (
                <div className="flex items-center justify-between rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                    <button onClick={() => setError("")} aria-label="Dismiss">
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Client summary */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#1A1A1A] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-400">Total Clients</p>
                        <Users className="text-[#D9B76C]" size={21} />
                    </div>

                    <h2 className="mt-4 text-3xl font-bold">
                        {clients.length}
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                        Clients in your workspace
                    </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#1A1A1A] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-400">Search Results</p>
                        <Search className="text-[#D9B76C]" size={21} />
                    </div>

                    <h2 className="mt-4 text-3xl font-bold">
                        {filteredClients.length}
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                        Matching clients
                    </p>
                </div>
            </section>

            {/* Client table */}
            <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1A]">

                <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="font-bold">All Clients</h2>
                        <p className="mt-1 text-xs text-gray-400">
                            View and manage your client information.
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <div className="relative flex-1 sm:w-72">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                            />

                            <input
                                type="text"
                                placeholder="Search name, email or phone..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-[#101010] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#D9B76C]"
                            />
                        </div>

                        <button
                            onClick={fetchClients}
                            disabled={loading}
                            className="rounded-xl border border-white/10 p-3 text-gray-400 transition hover:bg-white/5 hover:text-white"
                            title="Refresh clients"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex min-h-60 items-center justify-center gap-3 text-[#D9B76C]">
                        <Loader2 size={23} className="animate-spin" />
                        Loading clients...
                    </div>
                ) : filteredClients.length === 0 ? (
                    <div className="flex min-h-60 flex-col items-center justify-center p-6 text-center">
                        <Users size={38} className="text-gray-600" />

                        <h3 className="mt-4 font-semibold">
                            {search ? "No matching clients" : "No clients yet"}
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            {search
                                ? "Try another search term."
                                : "Add your first wedding client to get started."}
                        </p>

                        {!search && (
                            <button
                                onClick={openAddModal}
                                className="mt-5 rounded-xl bg-[#D9B76C] px-5 py-2.5 text-sm font-bold text-black"
                            >
                                Add Client
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left">
                            <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-gray-500">
                                <tr>
                                    <th className="px-6 py-4">Client</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Phone</th>
                                    <th className="px-6 py-4">Added On</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-white/10">
                                {filteredClients.map((client) => (
                                    <tr
                                        key={client.id}
                                        className="transition hover:bg-white/[0.02]"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D9B76C]/10 text-[#D9B76C]">
                                                    <UserRound size={19} />
                                                </div>

                                                <div>
                                                    <p className="font-semibold">
                                                        {client.name}
                                                    </p>
                                                    <p className="mt-1 max-w-48 truncate text-xs text-gray-500">
                                                        {client.notes || "No notes"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-300">
                                            <span className="flex items-center gap-2">
                                                <Mail size={15} className="text-gray-500" />
                                                {client.email}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-300">
                                            <span className="flex items-center gap-2">
                                                <Phone size={15} className="text-gray-500" />
                                                {client.phone || "Not provided"}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-400">
                                            {new Date(client.createdAt).toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openEditModal(client)}
                                                    className="rounded-lg border border-white/10 p-2 text-blue-400 transition hover:bg-blue-500/10"
                                                    title="Edit client"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(client)}
                                                    className="rounded-lg border border-white/10 p-2 text-red-400 transition hover:bg-red-500/10"
                                                    title="Delete client"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && clients.length > 0 && (
                    <div className="border-t border-white/10 px-5 py-4 text-xs text-gray-500">
                        Showing {filteredClients.length} of {clients.length} clients
                    </div>
                )}
            </section>

            {/* Add/Edit Client Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#1A1A1A] shadow-2xl">

                        <div className="flex items-center justify-between border-b border-white/10 p-5">
                            <div>
                                <h2 className="text-lg font-bold">
                                    {editingClient ? "Edit Client" : "Add New Client"}
                                </h2>

                                <p className="mt-1 text-xs text-gray-400">
                                    Enter your client's contact information.
                                </p>
                            </div>

                            <button
                                onClick={() => setModalOpen(false)}
                                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-5">

                            {error && (
                                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Client Name *
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter client name"
                                    required
                                    minLength={2}
                                    className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#D9B76C]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Email Address *
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="client@example.com"
                                    required
                                    className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#D9B76C]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Phone Number
                                </label>

                                <input
                                    type="tel"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                    className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#D9B76C]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Notes
                                </label>

                                <textarea
                                    name="notes"
                                    value={form.notes}
                                    onChange={handleChange}
                                    rows={3}
                                    placeholder="Additional client information..."
                                    className="w-full resize-none rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#D9B76C]"
                                />
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-gray-300 hover:bg-white/5"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#c8a654] disabled:opacity-50"
                                >
                                    {saving && (
                                        <Loader2 size={17} className="animate-spin" />
                                    )}

                                    {saving
                                        ? "Saving..."
                                        : editingClient
                                            ? "Update Client"
                                            : "Create Client"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
