"use client";

import {
  BLOG_PATH,
  BLOG_STATUSES,
  slugifyBlogTitle,
  type BlogPost,
  type BlogStatus,
} from "@/lib/blog-shared";
import { useRouter } from "next/navigation";
import {
  useState,
  type ClipboardEvent,
  type FormEvent,
} from "react";
import { deleteBlogPost, saveBlogPost } from "./actions";

const inputClass =
  "mt-1.5 w-full rounded-sm border border-[#1A2B3C]/20 bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#1A2B3C] outline-none placeholder:text-[#1A2B3C]/40 focus:border-[#C4A574] focus:ring-2 focus:ring-[#C4A574]/20";

function valueAfterPaste(
  event: ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>,
): string {
  const field = event.currentTarget;
  const pasted = event.clipboardData.getData("text");
  const start = field.selectionStart ?? field.value.length;
  const end = field.selectionEnd ?? field.value.length;
  return field.value.slice(0, start) + pasted + field.value.slice(end);
}

export function BlogEditor({ post }: { post?: BlogPost }) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post?.slug));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [status, setStatus] = useState<BlogStatus>(post?.status ?? "draft");
  const [saveState, setSaveState] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveState("loading");
    setError(null);
    setMessage(null);

    const fields = new FormData(event.currentTarget);
    const nextTitle = String(fields.get("title") ?? "");
    const nextSlug = String(fields.get("slug") ?? "");
    const nextExcerpt = String(fields.get("excerpt") ?? "");
    const nextBody = String(fields.get("body") ?? "");
    const nextStatus =
      String(fields.get("status") ?? "draft") === "published"
        ? "published"
        : "draft";

    const formData = new FormData();
    if (post?.id) formData.set("id", post.id);
    formData.set("title", nextTitle);
    formData.set("slug", nextSlug || slugifyBlogTitle(nextTitle));
    formData.set("excerpt", nextExcerpt);
    formData.set("body", nextBody);
    formData.set("status", nextStatus);

    const result = await saveBlogPost(formData);
    setSaveState("idle");

    if (!result.ok) {
      setError(result.error ?? "Could not save the note.");
      return;
    }

    setMessage(nextStatus === "published" ? "Published." : "Draft saved.");
    if (!post?.id && result.id) {
      router.push(`/admin/blog/${result.id}`);
      router.refresh();
      return;
    }
    router.refresh();
  }

  async function handleDelete() {
    if (!post?.id) return;
    if (!window.confirm(`Delete “${post.title}”? This cannot be undone.`)) {
      return;
    }

    setSaveState("loading");
    setError(null);
    const result = await deleteBlogPost(post.id);
    setSaveState("idle");
    if (!result.ok) {
      setError(result.error ?? "Could not delete the note.");
      return;
    }
    router.push("/admin/blog");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-sm border border-[#1A2B3C]/15 bg-[#F9F8F3] p-6 shadow-[0_24px_60px_-36px_rgba(26,43,60,0.4)] sm:p-8"
    >
      {error ? (
        <p className="mb-5 rounded-sm border border-red-800/30 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="mb-5 rounded-sm border border-[#C4A574]/25 bg-[#C4A574]/10 px-3 py-2 text-sm text-[#1A2B3C]">
          {message}
        </p>
      ) : null}

      <div className="grid gap-4">
        <label className="block">
          <span className="text-sm font-medium text-[#1A2B3C]">Title</span>
          <input
            id="title"
            name="title"
            value={title}
            onChange={(event) => {
              const next = event.target.value;
              setTitle(next);
              if (!slugTouched) {
                setSlug(slugifyBlogTitle(next));
              }
            }}
            onPaste={(event) => {
              event.preventDefault();
              const next = valueAfterPaste(event);
              setTitle(next);
              if (!slugTouched) {
                setSlug(slugifyBlogTitle(next));
              }
            }}
            required
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-[#1A2B3C]">URL slug</span>
          <input
            id="slug"
            name="slug"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
            onPaste={(event) => {
              event.preventDefault();
              setSlugTouched(true);
              setSlug(valueAfterPaste(event));
            }}
            placeholder="the-note-title"
            className={inputClass}
          />
          <span className="mt-1 block text-xs text-[#1A2B3C]/50">
            Public address: {BLOG_PATH}/{slug || "your-slug"}
          </span>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-[#1A2B3C]">Excerpt</span>
          <textarea
            id="excerpt"
            name="excerpt"
            value={excerpt}
            onChange={(event) => setExcerpt(event.target.value)}
            onPaste={(event) => {
              event.preventDefault();
              setExcerpt(valueAfterPaste(event));
            }}
            rows={3}
            className={inputClass}
            placeholder="A short summary for the journal index."
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-[#1A2B3C]">Note</span>
          <textarea
            id="body"
            name="body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onPaste={(event) => {
              event.preventDefault();
              setBody(valueAfterPaste(event));
            }}
            required
            rows={16}
            className={inputClass}
            placeholder={
              "Write in plain paragraphs.\n\n## A heading\n\nUse **bold** for emphasis, and start lines with - for a list."
            }
          />
        </label>
        <label className="block sm:max-w-xs">
          <span className="text-sm font-medium text-[#1A2B3C]">Status</span>
          <select
            id="status"
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value as BlogStatus)}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text").trim().toLowerCase();
              if (pasted === "draft" || pasted === "published") {
                event.preventDefault();
                setStatus(pasted);
              }
            }}
            className={inputClass}
          >
            {BLOG_STATUSES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saveState === "loading"}
          className="rounded-sm bg-[#1A2B3C] px-5 py-2.5 text-sm font-medium text-[#F9F8F3] transition hover:bg-[#C4A574] disabled:opacity-60"
        >
          {saveState === "loading"
            ? "Saving…"
            : status === "published"
              ? "Publish note"
              : "Save draft"}
        </button>
        {post?.status === "published" ? (
          <a
            href={`${BLOG_PATH}/${post.slug}`}
            className="text-sm font-medium text-[#C4A574] hover:text-[#1A2B3C]"
          >
            View public note →
          </a>
        ) : null}
        {post?.id ? (
          <button
            type="button"
            disabled={saveState === "loading"}
            onClick={handleDelete}
            className="ml-auto text-sm font-medium text-red-800/80 hover:text-red-900 disabled:opacity-60"
          >
            Delete
          </button>
        ) : null}
      </div>
    </form>
  );
}
