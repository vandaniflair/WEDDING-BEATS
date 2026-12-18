
"use client";

import { useEffect, useState } from "react";
import {
  MessageSquare,
  Mail,
  User,
  CalendarDays,
  Loader2,
  RefreshCw,
  Inbox,
  Trash2,
  CheckSquare,
} from "lucide-react";
import { toast } from "sonner";

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  comment: string;
  status: string;
  createdAt: string;
};

export default function ContactMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleting, setDeleting] = useState(false);

  // Fetch contact messages
  async function fetchMessages() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/contact-messages");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to fetch messages.");
      }

      setMessages(data.messages);
      setSelectedIds([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMessages();
  }, []);

  // Select or unselect an individual message
  const toggleSelect = (id: string) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((selectedId) => selectedId !== id)
        : [...previous, id]
    );
  };

  // Select or unselect all messages
  const toggleSelectAll = () => {
    if (
      messages.length > 0 &&
      selectedIds.length === messages.length
    ) {
      setSelectedIds([]);
    } else {
      setSelectedIds(messages.map((message) => message.id));
    }
  };

  // Delete selected messages
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) {
      toast.error("Please select at least one message.")
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedIds.length} selected message(s)? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      const response = await fetch("/api/admin/contact-messages", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ids: selectedIds,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete messages.");
      }

      toast.success(data.message || "Messages deleted successfully!");
      // Remove deleted messages from the current page
      setMessages((previous) =>
        previous.filter(
          (message) => !selectedIds.includes(message.id)
        )
      );

      setSelectedIds([]);

      
    } catch (err) {
      console.error("Bulk delete error:", err);

      toast.error("Unable to delete messages.");
    } finally {
      setDeleting(false);
    }
  };

  const allSelected =
    messages.length > 0 && selectedIds.length === messages.length;

  return (
    <div className="space-y-7">

      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Contact Messages
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            View and manage messages submitted through your contact form.
          </p>
        </div>

        <button
          onClick={fetchMessages}
          disabled={loading || deleting}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#191919]">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Messages
            </p>
            <MessageSquare className="text-[#D9B76C]" size={22} />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
            {messages.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#191919]">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              New Messages
            </p>
            <Inbox className="text-[#D9B76C]" size={22} />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
            {messages.filter((message) => message.status === "NEW").length}
          </p>
        </div>

      </div>

      {/* Bulk Delete Toolbar */}
      {!loading && !error && messages.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#191919]">

          <div className="flex flex-wrap items-center gap-4">

            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                disabled={deleting}
                className="h-4 w-4 cursor-pointer accent-[#D9B76C]"
              />

              Select All
            </label>

            <span className="text-sm text-gray-500 dark:text-gray-400">
              {selectedIds.length} of {messages.length} selected
            </span>

          </div>

          <button
            type="button"
            onClick={handleBulkDelete}
            disabled={selectedIds.length === 0 || deleting}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {deleting ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Trash2 size={17} />
            )}

            {deleting
              ? "Deleting..."
              : `Delete Selected (${selectedIds.length})`}
          </button>

        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex min-h-48 items-center justify-center">
          <Loader2 className="animate-spin text-[#D9B76C]" size={32} />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-500">
          {error}
        </div>
      )}

      {/* Messages */}
      {!loading && !error && messages.length > 0 && (
        <div className="space-y-4">

          {messages.map((message) => {
            const isSelected = selectedIds.includes(message.id);

            return (
              <div
                key={message.id}
                className={`rounded-xl border bg-white p-5 transition md:p-6 dark:bg-[#191919] ${
                  isSelected
                    ? "border-[#D9B76C] ring-1 ring-[#D9B76C]/20"
                    : "border-gray-200 dark:border-white/10"
                }`}
              >

                {/* Message Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">

                  <div className="flex items-center gap-3">

                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(message.id)}
                      disabled={deleting}
                      aria-label={`Select message from ${message.name}`}
                      className="h-4 w-4 cursor-pointer accent-[#D9B76C]"
                    />

                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D9B76C]/15 text-[#B8954C]">
                      <User size={21} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {message.name}
                      </h3>

                      <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                        <Mail size={13} />
                        {message.email}
                      </div>
                    </div>

                  </div>

                  <span className="rounded-full border border-[#D9B76C]/30 bg-[#D9B76C]/10 px-3 py-1 text-xs font-medium text-[#B8954C]">
                    {message.status}
                  </span>

                </div>

                {/* Message Comment */}
                <div className="mt-5 rounded-lg bg-gray-50 p-4 dark:bg-[#111111]">
                  <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-600 dark:text-gray-300">
                    {message.comment}
                  </p>
                </div>

                {/* Date */}
                <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                  <CalendarDays size={14} />
                  {new Date(message.createdAt).toLocaleString()}
                </div>

              </div>
            );
          })}

        </div>
      )}

      {/* Empty State */}
      {!loading && !error && messages.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white py-20 text-center dark:border-white/10 dark:bg-[#191919]">

          <MessageSquare
            size={42}
            className="mx-auto text-[#D9B76C]"
          />

          <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
            No Messages Yet
          </h3>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Contact form submissions will appear here.
          </p>

        </div>
      )}

    </div>
  );
}
