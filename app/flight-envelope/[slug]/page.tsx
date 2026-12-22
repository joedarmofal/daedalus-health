import { BlogBody } from "@/components/blog-body";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  BLOG_NAME,
  BLOG_PATH,
  formatBlogDate,
  getPublishedBlogPost,
} from "@/lib/blog";
import { pageShareMetadata } from "@/lib/site-metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPost(slug);
  if (!post) {
    return { title: BLOG_NAME };
  }

  const description = post.excerpt || `${post.title} · ${BLOG_NAME}`;

  return pageShareMetadata({
    title: post.title,
    description,
    path: `${BLOG_PATH}/${post.slug}`,
    type: "article",
    publishedTime: post.published_at ?? post.created_at,
  });
}

export default async function FlightEnvelopePostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedBlogPost(slug);
  if (!post) notFound();

  return (
    <div className="flex min-h-full flex-col bg-[#1A2B3C]">
      <SiteHeader />
      <main className="flex-1 border-t border-[#C4A574]/35 bg-[#F9F8F3]">
        <article className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
          <Link
            href={BLOG_PATH}
            className="text-sm font-medium text-[#C4A574] hover:text-[#1A2B3C]"
          >
            ← {BLOG_NAME}
          </Link>
          <p className="mt-8 text-xs font-semibold tracking-[0.28em] text-[#C4A574]">
            {formatBlogDate(post.published_at ?? post.created_at)}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#1A2B3C] sm:text-5xl">
            {post.title}
          </h1>
          {post.excerpt ? (
            <p className="mt-5 text-lg leading-8 text-[#1A2B3C]/70">
              {post.excerpt}
            </p>
          ) : null}
          <div className="mt-10 rounded-sm border border-[#C4A574]/30 bg-[#F3EEE0]/55 px-6 py-8 sm:px-8">
            <BlogBody body={post.body} />
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
