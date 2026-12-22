import { getAdminAccess } from "@/lib/admin-access";
import { BLOG_NAME, getAdminBlogPost } from "@/lib/blog";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BlogEditor } from "../blog-editor";

export const metadata: Metadata = {
  title: `Admin · Edit · ${BLOG_NAME}`,
};

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  const access = await getAdminAccess();
  if (access.status !== "ok") {
    redirect("/admin");
  }

  const { postId } = await params;
  const post = await getAdminBlogPost(postId);
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/admin/blog"
        className="text-sm font-medium text-[#C4A574] hover:text-[#F9F8F3]"
      >
        ← {BLOG_NAME}
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-medium text-[#F9F8F3]">
        Edit note
      </h1>
      <div className="mt-8">
        <BlogEditor post={post} />
      </div>
    </div>
  );
}
