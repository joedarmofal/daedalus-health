import { BLOG_PATH } from "@/lib/blog";
import { redirect } from "next/navigation";

export default async function MiddleCoursePostRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`${BLOG_PATH}/${slug}`);
}
