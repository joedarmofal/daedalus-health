import type { SupabaseClient, User } from "@supabase/supabase-js";

const RESERVED_SLUGS = new Set([
  "admin",
  "login",
  "auth",
  "privacy",
  "about",
  "services",
  "api",
  "legal",
  "request-information",
  "accreditation",
  "emergency-services",
  "trust",
  "security",
  "blog",
  "middle-course",
  "flight-envelope",
]);

export function isReservedOrgSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug);
}

export function parseOrgSlug(value: unknown): string | null {
  return asSlug(value);
}

function asSlug(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const slug = value.trim().toLowerCase();
  if (!slug || RESERVED_SLUGS.has(slug) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return null;
  }

  return slug;
}

function slugFromUser(user: User): string | null {
  return (
    asSlug(user.app_metadata.org_slug) ??
    asSlug(user.app_metadata.organization_slug) ??
    asSlug(user.user_metadata.org_slug) ??
    asSlug(user.user_metadata.organization_slug)
  );
}

export async function resolveOrgSlug(
  supabase: SupabaseClient,
  user: User | null,
): Promise<string | null> {
  if (!user) {
    return null;
  }

  const { data: memberships } = await supabase
    .from("organization_members")
    .select("organizations(slug)")
    .eq("user_id", user.id);

  const slugs = (memberships ?? [])
    .map((row) => {
      const organization = row.organizations as
        | { slug?: unknown }
        | { slug?: unknown }[]
        | null;
      const nested = Array.isArray(organization) ? organization[0] : organization;
      return asSlug(nested?.slug);
    })
    .filter((slug): slug is string => Boolean(slug));

  const fromMetadata = slugFromUser(user);
  if (fromMetadata && slugs.includes(fromMetadata)) {
    return fromMetadata;
  }

  if (slugs[0]) {
    return slugs[0];
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("org_slug")
    .eq("id", user.id)
    .maybeSingle();

  return asSlug(profile?.org_slug);
}
