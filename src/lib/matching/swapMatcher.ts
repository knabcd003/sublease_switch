import { differenceInDays, parseISO, max, min } from "date-fns";
import { Listing, SwapMatch, User } from "@/types";

const MIN_OVERLAP_DAYS = 7;
const MAX_RESULTS = 50;

const CITY_ALIASES: Record<string, string> = {
  nyc: "new york",
  "new york city": "new york",
  sf: "san francisco",
  "san fran": "san francisco",
  la: "los angeles",
  dc: "washington",
  "washington dc": "washington",
  "washington d.c.": "washington",
  chi: "chicago",
  philly: "philadelphia",
  bos: "boston",
  atl: "atlanta",
  hou: "houston",
  dal: "dallas",
  sea: "seattle",
  pdx: "portland",
  mia: "miami",
  min: "minneapolis",
  pgh: "pittsburgh",
  rdu: "raleigh",
};

export function normalizeCity(city: string): string {
  const cleaned = city
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ");
  return CITY_ALIASES[cleaned] ?? cleaned;
}

function recencyScore(createdAt: string): number {
  const days = differenceInDays(new Date(), parseISO(createdAt));
  return Math.max(0, 1 - days / 90);
}

function completenessScore(user: User, listing: Listing): number {
  let score = 0;
  if (user.bio.length > 20) score += 0.2;
  if (user.avatarBase64) score += 0.1;
  if ((listing.imageUrls?.length ?? 0) + listing.photos.length > 0) score += 0.2;
  if (user.destinationOrg) score += 0.2;
  if (user.currentAddress) score += 0.15;
  if (user.destinationAddress) score += 0.15;
  return score;
}

// Returns the "my place is available" window for a user.
// Prefers explicit subleaseFrom/subleaseTo, falls back to availableFrom/availableTo.
function getSubleasePeriod(user: User): { from: Date; to: Date } {
  const from = parseISO(user.subleaseFrom || user.availableFrom);
  const to = parseISO(user.subleaseTo || user.availableTo);
  return { from, to };
}

export function computeSwapMatches(
  viewer: User,
  allUsers: User[],
  allListings: Listing[]
): SwapMatch[] {
  // Viewer needs housing in targetCity during availableFrom → availableTo
  const viewerNeedFrom = parseISO(viewer.availableFrom);
  const viewerNeedTo = parseISO(viewer.availableTo);
  const viewerDuration = Math.max(differenceInDays(viewerNeedTo, viewerNeedFrom), 1);
  const viewerHome = normalizeCity(viewer.homeCity);
  const viewerTarget = normalizeCity(viewer.targetCity);

  const matches: SwapMatch[] = [];

  for (const candidate of allUsers) {
    if (candidate.id === viewer.id || !candidate.isActive) continue;
    if (!candidate.availableFrom || !candidate.availableTo) continue;

    const candHome = normalizeCity(candidate.homeCity);
    const candTarget = normalizeCity(candidate.targetCity);

    const directionConfirmed =
      candHome === viewerTarget && candTarget === viewerHome;
    const partialMatch = candHome === viewerTarget || candTarget === viewerHome;

    if (!directionConfirmed && !partialMatch) continue;

    // The candidate's place (in candHome = viewer's targetCity) is available during sublease period
    const { from: candSubleaseFrom, to: candSubleaseTo } = getSubleasePeriod(candidate);

    // Overlap: when viewer needs housing AND candidate's place is available
    const overlapStart = max([viewerNeedFrom, candSubleaseFrom]);
    const overlapEnd = min([viewerNeedTo, candSubleaseTo]);
    const overlapDays = differenceInDays(overlapEnd, overlapStart);

    if (overlapDays < MIN_OVERLAP_DAYS) continue;

    // Find candidate's best active listing in their home city
    const candidateListing = allListings
      .filter(
        (l) =>
          l.ownerId === candidate.id &&
          l.status === "active" &&
          normalizeCity(l.city) === candHome
      )
      .sort(
        (a, b) =>
          (b.imageUrls?.length ?? 0) + b.photos.length -
          ((a.imageUrls?.length ?? 0) + a.photos.length)
      )[0];

    if (!candidateListing) continue;

    // Score: overlap ratio (40) + direction (20) + listing (20) + recency (10) + completeness (10)
    const overlapRatio = Math.min(overlapDays / viewerDuration, 1);
    let score = 0;
    score += overlapRatio * 40;
    score += directionConfirmed ? 20 : 0;
    score += 20;
    score += recencyScore(candidate.createdAt) * 10;
    score += completenessScore(candidate, candidateListing) * 10;

    matches.push({
      user: candidate,
      listing: candidateListing,
      overlapDays,
      overlapStart: new Date(overlapStart).toISOString().split("T")[0],
      overlapEnd: new Date(overlapEnd).toISOString().split("T")[0],
      matchScore: Math.round(score),
      directionConfirmed,
    });
  }

  return matches.sort((a, b) => b.matchScore - a.matchScore).slice(0, MAX_RESULTS);
}
