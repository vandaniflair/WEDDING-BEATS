
"use client";

import { useState, type FormEvent } from "react";
import {
  Mail,
  MessageSquare,
  Send,
  User,
  Loader2,
  CheckCircle2,
  Music2,
} from "lucide-react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    comment: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[]>
  >({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setFieldErrors({});
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");
    setFieldErrors({});

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Unable to submit your message.");
        setFieldErrors(data.errors || {});
        return;
      }

      setSuccess(data.message);

      setFormData({
        name: "",
        email: "",
        comment: "",
      });
    } catch (error) {
      console.error("Contact form error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#101010] text-white">
      {/* Hero */}
      <section className="border-b border-white/10 bg-gradient-to-br from-[#292216] via-[#171717] to-[#101010]">
        <div className="mx-auto max-w-7xl px-5 py-16 text-center md:py-20">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D9B76C]/30 bg-[#D9B76C]/10 px-4 py-2 text-sm text-[#D9B76C]">
            <MessageSquare size={16} />
            Contact Us
          </div>

          <h1 className="text-4xl font-bold md:text-5xl">
            Let's Start a
            <span className="text-[#D9B76C]"> Conversation</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-400 md:text-base">
            Have a question, suggestion or need assistance?
            We'd love to hear from you.
          </p>
        </div>
      </section>

      {/* Contact Form */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Information */}
          <div className="flex flex-col justify-center">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-[#D9B76C]/30 bg-[#D9B76C]/10">
              <Music2 className="text-[#D9B76C]" size={28} />
            </div>

            <h2 className="text-3xl font-bold">
              We'd love to hear from you.
            </h2>

            <p className="mt-5 text-sm leading-7 text-gray-400">
              WEDDINGBEATS is here to help wedding filmmakers
              discover the perfect music. Send us your questions,
              feedback or suggestions using the form.
            </p>

            <div className="mt-8 flex items-center gap-4 rounded-xl border border-white/10 bg-[#191919] p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#D9B76C]/10">
                <Mail className="text-[#D9B76C]" size={21} />
              </div>

              <div>
                <p className="text-sm font-semibold">Contact Support</p>
                <p className="mt-1 text-xs text-gray-500">
                  Submit your message through the form.
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="rounded-2xl border border-white/10 bg-[#191919] p-6 shadow-2xl md:p-8">
            <h2 className="text-2xl font-bold">Send Us a Message</h2>

            <p className="mt-2 text-sm text-gray-500">
              Fill in the details below.
            </p>

            {success && (
              <div className="mt-6 flex items-start gap-3 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                <CheckCircle2 size={20} className="shrink-0" />
                {success}
              </div>
            )}

            {error && (
              <div className="mt-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Name
                </label>

                <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#111111] px-4 focus-within:border-[#D9B76C]">
                  <User size={18} className="text-[#D9B76C]" />

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    maxLength={100}
                    required
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-gray-600"
                  />
                </div>

                {fieldErrors.name && (
                  <p className="mt-2 text-xs text-red-400">
                    {fieldErrors.name[0]}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#111111] px-4 focus-within:border-[#D9B76C]">
                  <Mail size={18} className="text-[#D9B76C]" />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    maxLength={150}
                    required
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-gray-600"
                  />
                </div>

                {fieldErrors.email && (
                  <p className="mt-2 text-xs text-red-400">
                    {fieldErrors.email[0]}
                  </p>
                )}
              </div>

              {/* Comment */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Comment
                </label>

                <textarea
                  name="comment"
                  value={formData.comment}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  rows={5}
                  maxLength={2000}
                  required
                  className="w-full resize-none rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#D9B76C]"
                />

                {fieldErrors.comment && (
                  <p className="mt-2 text-xs text-red-400">
                    {fieldErrors.comment[0]}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D9B76C] px-5 py-3.5 text-sm font-bold text-black transition hover:bg-[#C7A75B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Submit Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
