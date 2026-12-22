import { getAdminAccess } from "@/lib/admin-access";
import { BLOG_NAME } from "@/lib/blog";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BlogEditor } from "../blog-editor";

export const metadata: Metadata = {
  title: `Admin · Write · ${BLOG_NAME}`,
};

export default async function NewBlogPostPage() {
  const access = await getAdminAccess();
  if (access.status !== "ok") {
    redirect("/admin");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/admin/blog"
        className="text-sm font-medium text-[#C4A574] hover:text-[#F9F8F3]"
      >
        ← {BLOG_NAME}
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-medium text-[#F9F8F3]">
        Write a note
      </h1>
      <p className="mt-3 text-sm leading-6 text-[#F9F8F3]/70">
        Save a draft while you work, then publish when the note is ready for
        visitors.
      </p>
      <div className="mt-8">
        <BlogEditor />
      </div>
    </div>
  );
}
