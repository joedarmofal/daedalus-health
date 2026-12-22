export const BLOG_NAME = "The Daedalus Flight Envelope";
export const BLOG_PATH = "/flight-envelope";
export const BLOG_TAGLINE =
  "Notes on the safe operating limits of clinical AI — the ceiling, the floor, and the human hand that keeps the work inside them.";

export const BLOG_STATUSES = [
  { id: "draft", label: "Draft" },
  { id: "published", label: "Published" },
] as const;

export type BlogStatus = (typeof BLOG_STATUSES)[number]["id"];

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  status: BlogStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export function slugifyBlogTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function isBlogSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export function formatBlogDate(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
