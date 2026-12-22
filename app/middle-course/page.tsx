import { BLOG_PATH } from "@/lib/blog";
import { redirect } from "next/navigation";

export default function MiddleCourseRedirectPage() {
  redirect(BLOG_PATH);
}
