import { getAdminAccess } from "@/lib/admin-access";
import { BLOG_NAME, BLOG_PATH, formatBlogDate, listAdminBlogPosts } from "@/lib/blog";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: `Admin · ${BLOG_NAME}`,
};

export default async function AdminBlogPage() {
  const access = await getAdminAccess();
  if (access.status !== "ok") {
    redirect("/admin");
  }

  const { posts, tableMissing } = await listAdminBlogPosts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C4A574]">
            Public journal
          </span>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#F9F8F3]">
            {BLOG_NAME}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#F9F8F3]/70">
            Write, revise, and publish notes that visitors can read from the
            home-screen legend.
          </p>
        </div>
        <Link
          href="/admin/blog/new"
          className="rounded-sm bg-[#C4A574] px-4 py-2.5 text-sm font-medium text-[#1A2B3C] hover:bg-[#d4b888]"
        >
          Write a note
        </Link>
      </div>

      {tableMissing ? (
        <div className="mt-8 rounded-sm border border-[#C4A574]/50 bg-[#12202e] p-6 text-sm leading-6 text-[#F9F8F3]/80">
          The <code className="font-mono text-xs">blog_posts</code> table is not
          available yet. Run{" "}
          <code className="font-mono text-xs">
            supabase-migrations/010_blog_posts.sql
          </code>{" "}
          in the Supabase SQL Editor, then refresh this page.
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {posts.length === 0 ? (
            <p className="text-sm text-[#F9F8F3]/60">
              No notes yet. Write the first one for the public journal.
            </p>
          ) : (
            posts.map((post) => (
              <Link
                key={post.id}
                href={`/admin/blog/${post.id}`}
                className="block rounded-sm border border-[#1A2B3C]/15 bg-[#F9F8F3] p-5 transition hover:border-[#C4A574]/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-xl font-medium text-[#1A2B3C]">
                    {post.title}
                  </h2>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C4A574]">
                    {post.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#1A2B3C]/60">
                  {BLOG_PATH}/{post.slug}
                  {post.published_at
                    ? ` · ${formatBlogDate(post.published_at)}`
                    : ` · Updated ${formatBlogDate(post.updated_at)}`}
                </p>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
