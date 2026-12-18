
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Music2,
  FolderPlus,
  Tag as TagIcon,
  Plus,
  X,
  Loader2,
  Save,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";
import {
  FaInstagram,
  FaFacebookF,
  FaYoutube,
} from "react-icons/fa";

type Category = {
  id: string;
  name: string;
  parentId: string | null;
  isActive: boolean;
  children?: Category[];
};

type Tag = {
  id: string;
  name: string;
};

function getYouTubeId(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase();

    if (
      ![
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "music.youtube.com",
        "youtu.be",
        "www.youtu.be",
      ].includes(host)
    ) {
      return null;
    }

    let id: string | null = null;

    if (host.includes("youtu.be")) {
      id = url.pathname.split("/").filter(Boolean)[0] || null;
    } else if (url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else {
      id =
        url.pathname.match(
          /^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/
        )?.[1] || null;
    }

    return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export default function AddMusicPage() {
  const router = useRouter();

  const [musicName, setMusicName] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [description, setDescription] = useState("");
  const [isPremium, setIsPremium] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  const [mainCategoryId, setMainCategoryId] = useState("");
  const [childCategoryId, setChildCategoryId] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);

  const [categoryModal, setCategoryModal] = useState(false);
  const [tagModal, setTagModal] = useState(false);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryParentId, setNewCategoryParentId] = useState("");
  const [newTagName, setNewTagName] = useState("");

  const [creatingCategory, setCreatingCategory] = useState(false);
  const [creatingTag, setCreatingTag] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  const videoId = useMemo(
    () => getYouTubeId(youtubeUrl),
    [youtubeUrl]
  );

  const selectedMainCategory = categories.find(
    (category) => category.id === mainCategoryId
  );

  const childCategories = selectedMainCategory?.children ?? [];

  // ========================================
  // LOAD CATEGORIES AND TAGS
  // ========================================

  async function loadFormData() {
    setLoadingData(true);

    try {
      const [categoryResponse, tagResponse] = await Promise.all([
        fetch("/api/admin/categories"),
        fetch("/api/admin/tags"),
      ]);

      const categoryData = await categoryResponse.json();
      const tagData = await tagResponse.json();

      if (!categoryResponse.ok || !categoryData.success) {
        throw new Error(categoryData.message || "Unable to load categories.");
      }

      if (!tagResponse.ok || !tagData.success) {
        throw new Error(tagData.message || "Unable to load tags.");
      }

      setCategories(categoryData.categories || []);
      setTags(tagData.tags || []);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to load form data."
      );
      setMessageType("error");
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => {
    loadFormData();
  }, []);

  // ========================================
  // SHOW NOTIFICATION
  // ========================================

  function showMessage(
    text: string,
    type: "success" | "error" = "success"
  ) {
    setMessage(text);
    setMessageType(type);
  }

  // ========================================
  // CREATE CATEGORY
  // ========================================

  async function handleCreateCategory() {
    if (newCategoryName.trim().length < 2) {
      showMessage("Please enter a category name.", "error");
      return;
    }

    setCreatingCategory(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCategoryName.trim(),
          parentId: newCategoryParentId || null,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to create category.");
      }

      await loadFormData();

      if (newCategoryParentId) {
        setMainCategoryId(newCategoryParentId);
        setChildCategoryId(data.category.id);
      } else {
        setMainCategoryId(data.category.id);
        setChildCategoryId("");
      }

      setNewCategoryName("");
      setNewCategoryParentId("");
      setCategoryModal(false);

      showMessage(
        data.alreadyExists
          ? "Existing category selected."
          : "Category created successfully."
      );
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Unable to create category.",
        "error"
      );
    } finally {
      setCreatingCategory(false);
    }
  }

  // ========================================
  // CREATE TAG
  // ========================================

  async function handleCreateTag() {
    if (newTagName.trim().length < 2) {
      showMessage("Please enter a tag name.", "error");
      return;
    }

    setCreatingTag(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTagName.trim() }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to create tag.");
      }

      await loadFormData();

      setSelectedTagIds((current) =>
        current.includes(data.tag.id)
          ? current
          : [...current, data.tag.id]
      );

      setNewTagName("");
      setTagModal(false);

      showMessage(
        data.alreadyExists
          ? "Existing tag selected."
          : "Tag created successfully."
      );
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Unable to create tag.",
        "error"
      );
    } finally {
      setCreatingTag(false);
    }
  }

  // ========================================
  // SELECT / REMOVE TAGS
  // ========================================

  function toggleTag(tagId: string) {
    setSelectedTagIds((current) =>
      current.includes(tagId)
        ? current.filter((id) => id !== tagId)
        : [...current, tagId]
    );
  }

  // ========================================
  // SAVE MUSIC
  // ========================================

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!musicName.trim()) {
      showMessage("Please enter the music name.", "error");
      return;
    }

    if (!videoId) {
      showMessage("Please enter a valid YouTube video URL.", "error");
      return;
    }

    const categoryId = childCategoryId || mainCategoryId;

    if (!categoryId) {
      showMessage("Please select a category.", "error");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/admin/music", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          musicName: musicName.trim(),
          youtubeUrl: youtubeUrl.trim(),
          categoryId,
          tagIds: selectedTagIds,
          description: description.trim() || null,
          isPremium,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save music.");
      }

      showMessage("Music added successfully!");

      setMusicName("");
      setYoutubeUrl("");
      setDescription("");
      setMainCategoryId("");
      setChildCategoryId("");
      setSelectedTagIds([]);
      setIsPremium(false);

      router.push("/admin/music");
      router.refresh();
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Unable to save music.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  // ========================================
  // LOADING SCREEN
  // ========================================

  if (loadingData) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D9B76C]" />
      </div>
    );
  }

  // ========================================
  // PAGE UI
  // ========================================

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#D9B76C] focus:ring-2 focus:ring-[#D9B76C]/20 dark:border-white/10 dark:bg-[#171717] dark:text-white";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200";

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/music"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#B9954D] dark:text-gray-400"
          >
            <ArrowLeft size={16} />
            Back to Music Library
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Add New Music
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Add a YouTube music link to your wedding music library.
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D9B76C]/15 text-[#B9954D]">
          <Music2 size={25} />
        </div>
      </div>

      {/* NOTIFICATION */}

      {message && (
        <div
          className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${messageType === "success"
              ? "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400"
              : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400"
            }`}
        >
          {messageType === "success" ? (
            <CheckCircle2 size={19} />
          ) : (
            <AlertCircle size={19} />
          )}
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* MUSIC DETAILS */}

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#202020] sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#D9B76C]/15 p-3 text-[#B9954D]">
              <Music2 size={21} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">
                Music Details
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Basic information about the song.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>
                Music Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={musicName}
                onChange={(e) => setMusicName(e.target.value)}
                placeholder="e.g. Kesariya - Brahmastra"
                maxLength={150}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                YouTube Music URL <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <FaYoutube
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500"
                />
                <input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className={`${inputClass} pl-11`}
                  required
                />
              </div>

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                You can paste a YouTube video, Shorts, or youtu.be link.
              </p>
            </div>

            {/* YOUTUBE PREVIEW */}

            {youtubeUrl.trim() && (
              <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-white/10">
                {videoId ? (
                  <div className="grid gap-4 p-3 sm:grid-cols-[180px_1fr] sm:p-4">
                    <img
                      src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
                      alt="YouTube video thumbnail"
                      className="aspect-video w-full rounded-lg object-cover"
                    />
                    <div className="flex flex-col justify-center">
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400">
                        <CheckCircle2 size={17} />
                        Valid YouTube URL format
                      </div>
                      <p className="break-all text-xs text-gray-500 dark:text-gray-400">
                        Video ID: {videoId}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-4 text-sm text-red-500">
                    <AlertCircle size={18} />
                    Please enter a valid YouTube video URL.
                  </div>
                )}
              </div>
            )}

            <div>
              <label className={labelClass}>Description (Optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter a short description about this music..."
                rows={4}
                maxLength={1000}
                className={inputClass}
              />
            </div>
            {/* PREMIUM MUSIC OPTION */}

            <div className="rounded-xl border border-[#D9B76C]/40 bg-[#D9B76C]/5 p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={isPremium}
                  onChange={(e) => setIsPremium(e.target.checked)}
                  className="mt-1 h-5 w-5 accent-[#D9B76C]"
                />

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Premium Music
                    </span>

                    <span className="rounded-full bg-[#D9B76C]/20 px-2.5 py-1 text-xs font-bold text-[#A78235]">
                      PREMIUM
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Enable this option if this music should only be accessible
                    to Premium and Studio subscribers.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </section>

        {/* CATEGORY SECTION */}

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#202020] sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#D9B76C]/15 p-3 text-[#B9954D]">
                <FolderPlus size={21} />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white">
                  Music Category
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Choose a main category and its child category.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCategoryModal(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D9B76C]/50 px-3 py-2 text-xs font-semibold text-[#B9954D] transition hover:bg-[#D9B76C]/10"
            >
              <Plus size={15} />
              Add Category
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                Main Category <span className="text-red-500">*</span>
              </label>

              <select
                value={mainCategoryId}
                onChange={(e) => {
                  setMainCategoryId(e.target.value);
                  setChildCategoryId("");
                }}
                className={inputClass}
                required
              >
                <option value="">Select main category</option>
                {categories
                  .filter((category) => category.isActive)
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Child Category</label>

              <select
                value={childCategoryId}
                onChange={(e) => setChildCategoryId(e.target.value)}
                disabled={!mainCategoryId || childCategories.length === 0}
                className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <option value="">
                  {mainCategoryId
                    ? childCategories.length
                      ? "Select child category (optional)"
                      : "No child categories available"
                    : "Select main category first"}
                </option>

                {childCategories
                  .filter((category) => category.isActive)
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {mainCategoryId && (
            <button
              type="button"
              onClick={() => {
                setNewCategoryParentId(mainCategoryId);
                setCategoryModal(true);
              }}
              className="mt-4 text-xs font-semibold text-[#B9954D] hover:underline"
            >
              + Create child category under this main category
            </button>
          )}
        </section>

        {/* TAG SECTION */}

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#202020] sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#D9B76C]/15 p-3 text-[#B9954D]">
                <TagIcon size={21} />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white">
                  Music Tags
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Select multiple languages, moods and styles.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTagModal(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D9B76C]/50 px-3 py-2 text-xs font-semibold text-[#B9954D] transition hover:bg-[#D9B76C]/10"
            >
              <Plus size={15} />
              Add Tag
            </button>
          </div>

          {tags.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => {
                const selected = selectedTagIds.includes(tag.id);

                return (
                  <button
                    type="button"
                    key={tag.id}
                    onClick={() => toggleTag(tag.id)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${selected
                        ? "border-[#D9B76C] bg-[#D9B76C]/15 text-[#A78235] dark:text-[#E6C77D]"
                        : "border-gray-200 bg-gray-50 text-gray-600 hover:border-[#D9B76C] dark:border-white/10 dark:bg-[#171717] dark:text-gray-300"
                      }`}
                  >
                    {selected && <span className="mr-1">✓</span>}
                    {tag.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center dark:border-white/10">
              <TagIcon className="mx-auto mb-2 text-gray-400" size={25} />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No tags created yet.
              </p>
              <button
                type="button"
                onClick={() => setTagModal(true)}
                className="mt-2 text-sm font-semibold text-[#B9954D]"
              >
                Create your first tag
              </button>
            </div>
          )}

          <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
            {selectedTagIds.length} tag(s) selected
          </p>
        </section>

        {/* FORM ACTIONS */}

        <div className="flex flex-wrap justify-end gap-3">
          <Link
            href="/admin/music"
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving || !videoId || !mainCategoryId}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D9B76C] px-6 py-3 text-sm font-bold text-[#201A0D] shadow-sm transition hover:bg-[#C9A557] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Music
              </>
            )}
          </button>
        </div>
      </form>

      {/* CREATE CATEGORY MODAL */}

      {categoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#202020]">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Create Category
              </h3>
              <button
                type="button"
                onClick={() => setCategoryModal(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Category Name *</label>
                <input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Haldi Songs"
                  className={inputClass}
                  autoFocus
                />
              </div>

              <div>
                <label className={labelClass}>Parent Category</label>
                <select
                  value={newCategoryParentId}
                  onChange={(e) => setNewCategoryParentId(e.target.value)}
                  className={inputClass}
                >
                  <option value="">None – Create Main Category</option>
                  {categories
                    .filter((category) => category.isActive)
                    .map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                </select>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Choose a parent to create a child category.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCreateCategory}
                disabled={creatingCategory}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-4 py-3 text-sm font-bold text-[#201A0D] disabled:opacity-50"
              >
                {creatingCategory ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Plus size={17} />
                )}
                {creatingCategory ? "Creating..." : "Save Category"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE TAG MODAL */}

      {tagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#202020]">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Create New Tag
              </h3>
              <button
                type="button"
                onClick={() => setTagModal(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Tag Name *</label>
                <input
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="e.g. Gujarati"
                  className={inputClass}
                  autoFocus
                />
              </div>

              <button
                type="button"
                onClick={handleCreateTag}
                disabled={creatingTag}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-4 py-3 text-sm font-bold text-[#201A0D] disabled:opacity-50"
              >
                {creatingTag ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Plus size={17} />
                )}
                {creatingTag ? "Creating..." : "Save Tag"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
