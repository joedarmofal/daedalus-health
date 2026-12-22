import type { Metadata } from "next";
import { publicAppUrl } from "@/lib/public-url";

export const SITE_NAME = "Daedalus Health";
export const SITE_TITLE = "Daedalus Health — AI Leadership for Life";
export const SITE_DESCRIPTION =
  "Guiding health system executives and clinical leaders through AI governance, augmented intelligence, and safe clinical integration.";

export function publicPageUrl(path = "/"): string {
  const origin = publicAppUrl();
  if (!path || path === "/") return origin;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageShareMetadata(input: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string | null;
}): Metadata {
  const url = publicPageUrl(input.path);
  const type = input.type ?? "website";
  const image = {
    url: publicPageUrl("/opengraph-image"),
    width: 1200,
    height: 630,
    alt: SITE_TITLE,
  };

  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      images: [image],
      ...(type === "article" && input.publishedTime
        ? { publishedTime: input.publishedTime }
        : {}),
    },
  };
}
