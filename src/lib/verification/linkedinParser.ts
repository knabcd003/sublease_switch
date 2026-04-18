export interface LinkedInParseResult {
  valid: boolean;
  profileType: "personal" | "company" | "unknown";
  slug: string;
  displayName: string;
}

export function parseLinkedInUrl(url: string): LinkedInParseResult {
  const invalid: LinkedInParseResult = {
    valid: false,
    profileType: "unknown",
    slug: "",
    displayName: "",
  };

  let normalized = url.trim();
  if (!normalized.startsWith("http")) normalized = "https://" + normalized;

  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return invalid;
  }

  if (!parsed.hostname.includes("linkedin.com")) return invalid;

  const parts = parsed.pathname.replace(/\/$/, "").split("/").filter(Boolean);
  // /in/slug → personal
  // /company/slug → company
  if (parts[0] === "in" && parts[1]) {
    const slug = parts[1];
    return {
      valid: true,
      profileType: "personal",
      slug,
      displayName: slugToTitle(slug),
    };
  }
  if (parts[0] === "company" && parts[1]) {
    const slug = parts[1];
    return {
      valid: true,
      profileType: "company",
      slug,
      displayName: slugToTitle(slug),
    };
  }

  return invalid;
}

function slugToTitle(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
