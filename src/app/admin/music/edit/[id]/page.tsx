
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Music2,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Crown,
} from "lucide-react";

import { FaYoutube } from "react-icons/fa";

type Category = {
  id: string;
  name: string;
  parentId: string | null;
  children?: Category[];
};

type Tag = {
  id: string;
  name: string;
};

type MusicData = {
  id: string;
  musicName: string;
  youtubeUrl: string;
  categoryId: string;
  tags: { id: string; name: string }[];
  isPremium: boolean;
};

export default function EditMusicPage() {
  const params = useParams();
  const router = useRouter();

  const musicId = params.id as string;

  const [musicName, setMusicName] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isPremium, setIsPremium] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  const [mainCategoryId, setMainCategoryId] = useState("");
  const [childCategoryId, setChildCategoryId] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedMainCategory = categories.find(
    (category) => category.id === mainCategoryId
  );

  const childCategories = selectedMainCategory?.children || [];

  // ==========================================
  // LOAD MUSIC, CATEGORIES AND TAGS
  // ==========================================

  useEffect(() => {
    if (!musicId) return;

    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [musicResponse, categoryResponse, tagResponse] =
          await Promise.all([
            fetch(`/api/admin/music/${musicId}`, {
              cache: "no-store",
            }),
            fetch("/api/admin/categories", {
              cache: "no-store",
            }),
            fetch("/api/admin/tags", {
              cache: "no-store",
            }),
          ]);

        const [musicResult, categoryResult, tagResult] =
          await Promise.all([
            musicResponse.json(),
            categoryResponse.json(),
            tagResponse.json(),
          ]);

        if (!musicResponse.ok || !musicResult.success) {
          throw new Error(
            musicResult.message || "Unable to load music."
          );
        }

        if (!categoryResponse.ok || !categoryResult.success) {
          throw new Error(
            categoryResult.message || "Unable to load categories."
          );
        }

        if (!tagResponse.ok || !tagResult.success) {
          throw new Error(
            tagResult.message || "Unable to load tags."
          );
        }

        const music: MusicData = musicResult.music;

        const loadedCategories: Category[] =
          categoryResult.categories || [];

        setCategories(loadedCategories);
        setTags(tagResult.tags || []);

        // Load existing music details
        setMusicName(music.musicName);
        setYoutubeUrl(music.youtubeUrl);

        // Load existing premium status
        setIsPremium(music.isPremium ?? false);

        // Find selected category and its parent
        const selectedCategory = loadedCategories
          .flatMap((category) => [
            category,
            ...(category.children || []),
          ])
          .find((category) => category.id === music.categoryId);

        if (selectedCategory) {
          if (selectedCategory.parentId) {
            setMainCategoryId(selectedCategory.parentId);
            setChildCategoryId(selectedCategory.id);
          } else {
            setMainCategoryId(selectedCategory.id);
            setChildCategoryId("");
          }
        }

        setSelectedTags(music.tags.map((tag) => tag.id));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [musicId]);

  // ==========================================
  // HANDLE TAG SELECTION
  // ==========================================

  const handleTagChange = (tagId: string) => {
    setSelectedTags((previous) =>
      previous.includes(tagId)
        ? previous.filter((id) => id !== tagId)
        : [...previous, tagId]
    );
  };

  // ==========================================
  // UPDATE MUSIC
  // ==========================================

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!musicName.trim()) {
      setError("Please enter the music name.");
      return;
    }

    if (!youtubeUrl.trim()) {
      setError("Please enter the YouTube URL.");
      return;
    }

    if (!mainCategoryId) {
      setError("Please select a main category.");
      return;
    }

    const finalCategoryId = childCategoryId || mainCategoryId;

    try {
      setSaving(true);

      const response = await fetch(`/api/admin/music/${musicId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          musicName: musicName.trim(),
          youtubeUrl: youtubeUrl.trim(),
          categoryId: finalCategoryId,
          tagIds: selectedTags,

          // Send premium status to API
          isPremium,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update music.");
      }

      setSuccess("Music updated successfully.");

      setTimeout(() => {
        router.push("/admin/music");
        router.refresh();
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 className="animate-spin text-[#D9B76C]" size={32} />
      </div>
    );
  }

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Heading */}

      <div>
        <Link
          href="/admin/music"
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#D9B76C] dark:text-gray-400"
        >
          <ArrowLeft size={17} />
          Back to Music Library
        </Link>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#D9B76C]/15 p-3 text-[#D9B76C]">
            <Music2 size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Edit Music
            </h1>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Update music details, categories, tags and subscription access.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-[#171717] sm:p-7"
      >
        {/* Error */}

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {/* Success */}

        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {/* Music Name */}

        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            Music Name *
          </label>

          <input
            type="text"
            value={musicName}
            onChange={(e) => setMusicName(e.target.value)}
            placeholder="Enter music name"
            required
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#D9B76C] dark:border-gray-700 dark:bg-[#202020] dark:text-white"
          />
        </div>

        {/* YouTube URL */}

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
            <FaYoutube size={18} className="text-red-500" />
            YouTube URL *
          </label>

          <input
            type="url"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            required
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#D9B76C] dark:border-gray-700 dark:bg-[#202020] dark:text-white"
          />

          {youtubeUrl && (
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-red-500 hover:underline"
            >
              <FaYoutube size={14} />
              Open YouTube link
            </a>
          )}
        </div>

        {/* Premium Music */}

        <div className="rounded-xl border border-[#D9B76C]/40 bg-[#D9B76C]/5 p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={isPremium}
              onChange={(e) => setIsPremium(e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#D9B76C]"
            />

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Crown size={19} className="text-[#D9B76C]" />

                <span className="font-semibold text-gray-900 dark:text-white">
                  Premium Music
                </span>

                {isPremium && (
                  <span className="rounded-full bg-[#D9B76C]/20 px-2.5 py-1 text-xs font-bold text-[#A78235] dark:text-[#D9B76C]">
                    PREMIUM
                  </span>
                )}

                {!isPremium && (
                  <span className="rounded-full bg-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                    FREE
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Enable this option to make this music available only to
                Premium and Studio subscribers.
              </p>
            </div>
          </label>
        </div>

        {/* Categories */}

        <div className="space-y-4">
          <h2 className="border-b border-gray-200 pb-3 font-semibold text-gray-900 dark:border-gray-800 dark:text-white">
            Music Categories
          </h2>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              Main Category *
            </label>

            <select
              value={mainCategoryId}
              onChange={(e) => {
                setMainCategoryId(e.target.value);
                setChildCategoryId("");
              }}
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#D9B76C] dark:border-gray-700 dark:bg-[#202020] dark:text-white"
            >
              <option value="">Select main category</option>

              {categories
                .filter((category) => !category.parentId)
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </select>
          </div>

          {childCategories.length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                Child Category
              </label>

              <select
                value={childCategoryId}
                onChange={(e) => setChildCategoryId(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#D9B76C] dark:border-gray-700 dark:bg-[#202020] dark:text-white"
              >
                <option value="">Use main category</option>

                {childCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Tags */}

        <div className="space-y-3">
          <div className="border-b border-gray-200 pb-3 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Music Tags
            </h2>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Select one or more existing tags.
            </p>
          </div>

          {tags.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => {
                const checked = selectedTags.includes(tag.id);

                return (
                  <label
                    key={tag.id}
                    className={`cursor-pointer rounded-lg border px-3 py-2 text-sm transition ${
                      checked
                        ? "border-[#D9B76C] bg-[#D9B76C]/15 text-[#a17b32] dark:text-[#D9B76C]"
                        : "border-gray-200 text-gray-600 hover:border-[#D9B76C] dark:border-gray-700 dark:text-gray-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleTagChange(tag.id)}
                      className="sr-only"
                    />

                    {checked ? "✓ " : ""}
                    {tag.name}
                  </label>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No tags available. Create tags from the Tags management page.
            </p>
          )}
        </div>

        {/* Buttons */}

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-800 sm:flex-row">
          <Link
            href="/admin/music"
            className="rounded-xl border border-gray-300 px-5 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-6 py-3 text-sm font-semibold text-black hover:bg-[#c9a557] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save size={17} />
                Update Music
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
