import type { HealthcareNewsItem } from "@/lib/healthcare-news-types";

export type { HealthcareNewsItem };

export const HEALTHCARE_NEWS_FEEDS = [
  {
    source: "Google News",
    url: "https://news.google.com/rss/search?q=%22healthcare%20AI%22%20OR%20%22medical%20AI%22%20OR%20%22clinical%20AI%22&hl=en-US&gl=US&ceid=US:en",
    requirePublisherUrl: true,
  },
  {
    source: "STAT News",
    url: "https://www.statnews.com/category/health-tech/feed/",
    requirePublisherUrl: false,
  },
  {
    source: "Fierce Healthcare",
    url: "https://www.fiercehealthcare.com/rss/xml",
    requirePublisherUrl: false,
  },
  {
    source: "MedPage Today",
    url: "https://www.medpagetoday.com/rss/headlines.xml",
    requirePublisherUrl: false,
  },
] as const;

const US_PUBLISHER_TLDS = [".gov", ".mil", ".edu", ".us"] as const;

const US_PUBLISHER_DOMAINS = [
  "aaai.org",
  "advisory.com",
  "aha.org",
  "ama-assn.org",
  "apnews.com",
  "axios.com",
  "bain.com",
  "bankinfosecurity.com",
  "beckershospitalreview.com",
  "benefitspro.com",
  "bipartisanpolicy.org",
  "bloomberg.com",
  "cbsnews.com",
  "childrensnational.org",
  "clarkhill.com",
  "cnbc.com",
  "cnn.com",
  "ebglaw.com",
  "endpoints.news",
  "fiercehealthcare.com",
  "forbes.com",
  "hcinnovationgroup.com",
  "healthaffairs.org",
  "healthcare-brew.com",
  "healthcaredive.com",
  "healthcarefinancenews.com",
  "healthcareitnews.com",
  "healthdatamanagement.com",
  "healthleadersmedia.com",
  "healthexec.com",
  "himss.org",
  "hipaajournal.com",
  "hlth.com",
  "hoover.org",
  "hospitalogy.com",
  "hpcwire.com",
  "ibtimes.com",
  "ieee.org",
  "jointcommission.org",
  "kff.org",
  "kffhealthnews.org",
  "medcitynews.com",
  "medpagetoday.com",
  "medscape.com",
  "menlovc.com",
  "mobihealthnews.com",
  "modernhealthcare.com",
  "nbcnews.com",
  "newswise.com",
  "nextgov.com",
  "npr.org",
  "nytimes.com",
  "politico.com",
  "rand.org",
  "statnews.com",
  "telehealth.org",
  "thehastingscenter.org",
  "thehill.com",
  "usatoday.com",
  "vumc.org",
  "washingtonpost.com",
  "wsj.com",
  "yalejournal.org",
] as const;

const GOOGLE_NEWS_HOSTS = ["news.google.com"] as const;

const AI_PATTERN =
  /\b(ai|a\.i\.|artificial intelligence|machine learning|llm|llms|generative ai|clinical ai|medical ai|healthcare ai)\b/i;

const FETCH_TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 60 * 60 * 1000;
const MAX_ITEMS = 20;

let memoryCache: { items: HealthcareNewsItem[]; expiresAt: number } | null =
  null;

interface ParsedNewsItem extends HealthcareNewsItem {
  publisherUrl: string;
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function innerTag(block: string, name: string): string {
  const match = block.match(
    new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"),
  );
  return match ? decodeXml(match[1]) : "";
}

function hrefAttr(block: string, name: string): string {
  const match = block.match(
    new RegExp(`<${name}[^>]*href=["']([^"']+)["'][^>]*/?>`, "i"),
  );
  return match ? decodeXml(match[1]) : "";
}

function sourceUrlAttr(block: string): string {
  const match = block.match(/<source[^>]*\surl=["']([^"']+)["'][^>]*>/i);
  return match ? decodeXml(match[1]) : "";
}

function parseHttpsUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

function hostnameOf(url: URL): string {
  return url.hostname.toLowerCase().replace(/\.$/, "");
}

function hostMatchesDomain(hostname: string, domain: string): boolean {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

function isUsPublisherHost(hostname: string): boolean {
  if (US_PUBLISHER_TLDS.some((tld) => hostname.endsWith(tld))) return true;
  return US_PUBLISHER_DOMAINS.some((domain) =>
    hostMatchesDomain(hostname, domain),
  );
}

function isGoogleNewsHost(hostname: string): boolean {
  return GOOGLE_NEWS_HOSTS.some((domain) => hostMatchesDomain(hostname, domain));
}

function isUsHttpsPublisherUrl(value: string): boolean {
  const url = parseHttpsUrl(value);
  if (!url) return false;
  return isUsPublisherHost(hostnameOf(url));
}

export function isAllowedHealthcareNewsLink(
  link: string,
  publisherUrl = "",
): boolean {
  const articleUrl = parseHttpsUrl(link);
  if (!articleUrl) return false;

  const articleHost = hostnameOf(articleUrl);
  if (isGoogleNewsHost(articleHost)) {
    return isUsHttpsPublisherUrl(publisherUrl);
  }

  return isUsPublisherHost(articleHost);
}

function isAllowedFeedUrl(value: string): boolean {
  const url = parseHttpsUrl(value);
  if (!url) return false;
  const hostname = hostnameOf(url);
  return isGoogleNewsHost(hostname) || isUsPublisherHost(hostname);
}

function parseRss(xml: string, fallbackSource: string): ParsedNewsItem[] {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].map((block) => {
    const rawTitle = innerTag(block[1], "title");
    const sourceFromFeed = innerTag(block[1], "source");
    const title = rawTitle.replace(/\s+-\s+[^-]+$/, "").trim() || rawTitle;
    return {
      title,
      link: innerTag(block[1], "link") || innerTag(block[1], "guid"),
      source: sourceFromFeed || fallbackSource,
      publishedAt: innerTag(block[1], "pubDate") || null,
      publisherUrl: sourceUrlAttr(block[1]),
    };
  });

  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/gi)].map(
    (block) => {
      const title = innerTag(block[1], "title");
      return {
        title,
        link: hrefAttr(block[1], "link") || innerTag(block[1], "id"),
        source: innerTag(block[1], "author") || fallbackSource,
        publishedAt:
          innerTag(block[1], "published") ||
          innerTag(block[1], "updated") ||
          null,
        publisherUrl: hrefAttr(block[1], "link") || innerTag(block[1], "id"),
      };
    },
  );

  return [...items, ...entries].filter((item) => item.title && item.link);
}

function mentionsAi(item: HealthcareNewsItem): boolean {
  return AI_PATTERN.test(`${item.title} ${item.source}`);
}

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

function toTime(value: string | null): number {
  if (!value) return 0;
  const time = Date.parse(value);
  return Number.isNaN(time) ? 0 : time;
}

function toPublicItem(item: ParsedNewsItem): HealthcareNewsItem {
  return {
    title: item.title,
    link: item.link,
    source: item.source,
    publishedAt: item.publishedAt,
  };
}

function isAllowedParsedItem(
  item: ParsedNewsItem,
  feed: (typeof HEALTHCARE_NEWS_FEEDS)[number],
): boolean {
  if (feed.requirePublisherUrl) {
    return isAllowedHealthcareNewsLink(item.link, item.publisherUrl);
  }

  const publisherUrl = item.publisherUrl || item.link;
  return (
    isAllowedHealthcareNewsLink(item.link, publisherUrl) &&
    isUsHttpsPublisherUrl(publisherUrl)
  );
}

async function fetchFeed(
  feed: (typeof HEALTHCARE_NEWS_FEEDS)[number],
): Promise<ParsedNewsItem[]> {
  if (!isAllowedFeedUrl(feed.url)) return [];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(feed.url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; DaedalusHealth/1.0; +https://daedalushealth.ai)",
        Accept: "application/rss+xml, application/xml, text/xml, */*",
      },
      next: { revalidate: 3600 },
    });
    if (!response.ok) return [];
    if (response.url && !parseHttpsUrl(response.url)) return [];
    const xml = await response.text();
    if (!xml.includes("<rss") && !xml.includes("<feed")) return [];
    return parseRss(xml, feed.source).filter((item) =>
      isAllowedParsedItem(item, feed),
    );
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchHealthcareAiNews(): Promise<HealthcareNewsItem[]> {
  if (memoryCache && memoryCache.expiresAt > Date.now()) {
    return memoryCache.items;
  }

  const results = await Promise.all(
    HEALTHCARE_NEWS_FEEDS.map((feed) => fetchFeed(feed)),
  );

  const seenLinks = new Set<string>();
  const seenTitles = new Set<string>();
  const items = results
    .flat()
    .filter(mentionsAi)
    .sort((a, b) => toTime(b.publishedAt) - toTime(a.publishedAt))
    .filter((item) => {
      const linkKey = item.link.split("?")[0].toLowerCase();
      const titleKey = normalizeTitle(item.title);
      if (seenLinks.has(linkKey) || seenTitles.has(titleKey)) return false;
      seenLinks.add(linkKey);
      seenTitles.add(titleKey);
      return true;
    })
    .slice(0, MAX_ITEMS)
    .map(toPublicItem)
    .filter((item) => parseHttpsUrl(item.link));

  memoryCache = {
    items,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return items;
}
