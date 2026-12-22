import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TopographicPattern } from "@/components/topographic-pattern";
import {
  BLOG_NAME,
  BLOG_PATH,
  BLOG_TAGLINE,
  formatBlogDate,
  listPublishedBlogPosts,
} from "@/lib/blog";
import { pageShareMetadata } from "@/lib/site-metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = pageShareMetadata({
  title: BLOG_NAME,
  description: BLOG_TAGLINE,
  path: BLOG_PATH,
});

export default async function FlightEnvelopeIndexPage() {
  const { posts } = await listPublishedBlogPosts();

  return (
    <div className="flex min-h-full flex-col bg-[#1A2B3C]">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-[#C4A574]/25 bg-[#1A2B3C]">
          <TopographicPattern className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]" />
          <div className="relative mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
            <p className="text-xs font-semibold tracking-[0.28em] text-[#C4A574]">
              JOURNAL
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#F9F8F3] sm:text-5xl">
              {BLOG_NAME}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-[#F9F8F3]/75">
              {BLOG_TAGLINE} Daedalus told Icarus to fly neither so low that
              the sea dampened the feathers, nor so high that the sun melted
              the wax. These notes keep that same envelope in view for health
              systems adopting AI.
            </p>
          </div>
        </section>

        <section className="bg-[#F9F8F3]">
          <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
            {posts.length === 0 ? (
              <div className="rounded-sm border border-[#C4A574]/30 bg-[#F3EEE0]/55 px-6 py-10">
                <p className="font-serif text-2xl text-[#1A2B3C]">
                  The first notes are still on the bench.
                </p>
                <p className="mt-3 text-sm leading-7 text-[#1A2B3C]/70">
                  New essays will appear here as they are published. Return
                  from the home-screen legend whenever you want the latest
                  notes.
                </p>
              </div>
            ) : (
              <ul className="space-y-5">
                {posts.map((post) => (
                  <li key={post.id}>
                    <Link
                      href={`${BLOG_PATH}/${post.slug}`}
                      className="block rounded-sm border border-[#C4A574]/30 bg-[#F3EEE0]/55 px-6 py-7 transition hover:border-[#C4A574]"
                    >
                      <p className="text-xs font-semibold tracking-[0.18em] text-[#C4A574]">
                        {formatBlogDate(post.published_at ?? post.created_at)}
                      </p>
                      <h2 className="mt-2 font-serif text-2xl font-medium text-[#1A2B3C]">
                        {post.title}
                      </h2>
                      {post.excerpt ? (
                        <p className="mt-3 text-sm leading-7 text-[#1A2B3C]/70">
                          {post.excerpt}
                        </p>
                      ) : null}
                      <p className="mt-4 text-sm font-medium text-[#C4A574]">
                        Read the note →
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
