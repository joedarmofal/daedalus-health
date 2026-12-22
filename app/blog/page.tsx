import { BLOG_PATH } from "@/lib/blog";
import { redirect } from "next/navigation";

export default function BlogRedirectPage() {
  redirect(BLOG_PATH);
}
