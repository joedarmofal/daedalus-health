"use server";

import { getAdminAccess } from "@/lib/admin-access";
import {
  BLOG_PATH,
  isBlogSlug,
  slugifyBlogTitle,
  type BlogStatus,
} from "@/lib/blog";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface BlogActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}

function revalidateBlogSurfaces(slug?: string) {
  revalidatePath("/admin/blog");
  revalidatePath("/admin");
  revalidatePath(BLOG_PATH);
  revalidatePath("/");
  if (slug) {
    revalidatePath(`${BLOG_PATH}/${slug}`);
  }
}

function missingTableMessage(message: string): string | null {
  if (/blog_posts|schema cache|PGRST205/i.test(message)) {
    return "The journal table is not in Supabase yet. Run supabase-migrations/010_blog_posts.sql in the SQL Editor.";
  }
  return null;
}

async function uniqueSlug(
  desired: string,
  excludeId?: string,
): Promise<string> {
  const supabase = await createClient();
  const base = desired || "note";
  let candidate = base;
  let suffix = 2;

  while (suffix < 50) {
    let query = supabase.from("blog_posts").select("id").eq("slug", candidate);
    if (excludeId) {
      query = query.neq("id", excludeId);
    }
    const { data, error } = await query.maybeSingle();
    if (error) return candidate;
    if (!data) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return `${base}-${Date.now()}`;
}

function readPostFields(formData: FormData): {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  status: BlogStatus;
} | { error: string } {
  const title = String(formData.get("title") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const statusValue = String(formData.get("status") ?? "draft").trim();
  const status: BlogStatus = statusValue === "published" ? "published" : "draft";
  const slug = slugifyBlogTitle(rawSlug || title);

  if (!title) {
    return { error: "Title is required." };
  }
  if (!body) {
    return { error: "Write the note before saving." };
  }
  if (!slug || !isBlogSlug(slug)) {
    return { error: "Use a simple URL slug with letters, numbers, and hyphens." };
  }

  return { title, slug, excerpt, body, status };
}

export async function saveBlogPost(
  formData: FormData,
): Promise<BlogActionResult> {
  const access = await getAdminAccess();
  if (access.status !== "ok") {
    return { ok: false, error: "Not authorized." };
  }

  const fields = readPostFields(formData);
  if ("error" in fields) {
    return { ok: false, error: fields.error };
  }

  const id = String(formData.get("id") ?? "").trim();
  const supabase = await createClient();
  const slug = await uniqueSlug(fields.slug, id || undefined);
  const publishedAt =
    fields.status === "published" ? new Date().toISOString() : null;

  if (id) {
    const { data: existing, error: existingError } = await supabase
      .from("blog_posts")
      .select("id, slug, status, published_at")
      .eq("id", id)
      .maybeSingle();

    if (existingError) {
      return {
        ok: false,
        error: missingTableMessage(existingError.message) ?? existingError.message,
      };
    }
    if (!existing) {
      return { ok: false, error: "That note could not be found." };
    }

    const nextPublishedAt =
      fields.status === "published"
        ? existing.published_at ?? publishedAt
        : existing.published_at;

    const { error } = await supabase
      .from("blog_posts")
      .update({
        title: fields.title,
        slug,
        excerpt: fields.excerpt,
        body: fields.body,
        status: fields.status,
        published_at: fields.status === "published" ? nextPublishedAt : existing.published_at,
      })
      .eq("id", id);

    if (error) {
      return {
        ok: false,
        error: missingTableMessage(error.message) ?? error.message,
      };
    }

    revalidateBlogSurfaces(existing.slug);
    revalidateBlogSurfaces(slug);
    return { ok: true, id };
  }

  const { data, error } = await supabase
    .from("blog_posts")
    .insert({
      title: fields.title,
      slug,
      excerpt: fields.excerpt,
      body: fields.body,
      status: fields.status,
      published_at: publishedAt,
    })
    .select("id")
    .single();

  if (error) {
    return {
      ok: false,
      error: missingTableMessage(error.message) ?? error.message,
    };
  }

  revalidateBlogSurfaces(slug);
  return { ok: true, id: data.id };
}

export async function deleteBlogPost(id: string): Promise<BlogActionResult> {
  const access = await getAdminAccess();
  if (access.status !== "ok") {
    return { ok: false, error: "Not authorized." };
  }
  if (!id) {
    return { ok: false, error: "Missing note." };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("blog_posts")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) {
    return {
      ok: false,
      error: missingTableMessage(error.message) ?? error.message,
    };
  }

  revalidateBlogSurfaces(existing?.slug);
  return { ok: true };
}
