import {
  isBlogSlug,
  type BlogPost,
} from "@/lib/blog-shared";
import { createClient } from "@/lib/supabase/server";

export {
  BLOG_NAME,
  BLOG_PATH,
  BLOG_STATUSES,
  BLOG_TAGLINE,
  formatBlogDate,
  isBlogSlug,
  slugifyBlogTitle,
  type BlogPost,
  type BlogStatus,
} from "@/lib/blog-shared";

const POST_COLUMNS =
  "id, title, slug, excerpt, body, status, published_at, created_at, updated_at";

function isMissingTable(message: string): boolean {
  return /blog_posts|schema cache|PGRST205|fetch failed|ENOTFOUND|NXDOMAIN|timed out/i.test(
    message,
  );
}

async function withPublicTimeout<T>(
  work: PromiseLike<T>,
  ms = 2500,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(work),
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error("fetch failed: timed out")), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function listPublishedBlogPosts(): Promise<{
  posts: BlogPost[];
  tableMissing: boolean;
}> {
  try {
    const supabase = await createClient();
    const { data, error } = await withPublicTimeout(
      supabase
        .from("blog_posts")
        .select(POST_COLUMNS)
        .eq("status", "published")
        .order("published_at", { ascending: false, nullsFirst: false }),
    );

    if (error) {
      if (isMissingTable(error.message)) {
        return { posts: [], tableMissing: true };
      }
      throw new Error(error.message);
    }

    return { posts: (data ?? []) as BlogPost[], tableMissing: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (isMissingTable(message) || /fetch failed|ENOTFOUND/i.test(message)) {
      return { posts: [], tableMissing: true };
    }
    throw error;
  }
}

export async function getPublishedBlogPost(
  slug: string,
): Promise<BlogPost | null> {
  if (!isBlogSlug(slug)) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await withPublicTimeout(
      supabase
        .from("blog_posts")
        .select(POST_COLUMNS)
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle(),
    );

    if (error) {
      if (isMissingTable(error.message)) return null;
      throw new Error(error.message);
    }

    return (data as BlogPost | null) ?? null;
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (isMissingTable(message) || /fetch failed|ENOTFOUND/i.test(message)) {
      return null;
    }
    throw error;
  }
}

export async function listAdminBlogPosts(): Promise<{
  posts: BlogPost[];
  tableMissing: boolean;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blog_posts")
    .select(POST_COLUMNS)
    .order("updated_at", { ascending: false });

  if (error) {
    if (isMissingTable(error.message)) {
      return { posts: [], tableMissing: true };
    }
    throw new Error(error.message);
  }

  return { posts: (data ?? []) as BlogPost[], tableMissing: false };
}

export async function getAdminBlogPost(id: string): Promise<BlogPost | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blog_posts")
    .select(POST_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (isMissingTable(error.message)) return null;
    throw new Error(error.message);
  }

  return (data as BlogPost | null) ?? null;
}
