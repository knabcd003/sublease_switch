import { Listing } from "@/types";

export interface PriceAnalysis {
  verdict: "below" | "fair" | "above";
  summary: string;
  details: string;
}

export interface LocationFitAnalysis {
  commuteSummary: string;
  neighborhoodFit: string;
  overallVerdict: string;
  score: number; // 1–10
}

export async function analyzePricing(listing: Listing): Promise<PriceAnalysis> {
  await new Promise(r => setTimeout(r, 1200));
  const isNYC = listing.city.toLowerCase().includes("new york");

  if (isNYC) {
    if (listing.monthlyRent < 2000) return { verdict: "below", summary: "Steal for Manhattan!", details: "Most studios in this area average $2,800. This is significantly below market value for mid-summer." };
    if (listing.monthlyRent > 3500) return { verdict: "above", summary: "Premium Pricing", details: "While the amenities are great, $3.5k+ is at the top end for a sublease in this neighborhood. You may be able to negotiate down." };
    return { verdict: "fair", summary: "Standard NYC Summer Rate", details: "Fairly priced for a short-term Manhattan sublease. Comparable listings on StreetEasy in this zip code are running $2,800–$3,400/mo." };
  }

  if (listing.city.toLowerCase().includes("austin")) {
    if (listing.monthlyRent < 1200) return { verdict: "below", summary: "Below Austin Market", details: `At $${listing.monthlyRent.toLocaleString()}/mo, this is noticeably under market for West Campus / SoCo. Comparable units average $1,500–$1,800.` };
    if (listing.monthlyRent > 2000) return { verdict: "above", summary: "Above Market for Austin", details: "Austin short-term subleases in this area typically run $1,400–$1,800. You're paying a premium." };
    return { verdict: "fair", summary: "Competitive Austin Rate", details: `At $${listing.monthlyRent.toLocaleString()}/mo, this is well-aligned with the current Austin sublease market for summer 2026.` };
  }

  return {
    verdict: "fair",
    summary: "Market Aligned",
    details: `The pricing of $${listing.monthlyRent.toLocaleString()} is consistent with similar ${listing.bedroomCount || 1}BR units in ${listing.city}.`,
  };
}

export async function analyzeLocationFit(
  listing: Listing,
  workOrSchoolLocation: string
): Promise<LocationFitAnalysis> {
  await new Promise(r => setTimeout(r, 1200));

  const loc = workOrSchoolLocation.toLowerCase();
  const addr = (listing.address ?? "").toLowerCase();
  const city = listing.city.toLowerCase();

  const isJPMC = loc.includes("jpmorgan") || loc.includes("jp morgan") || loc.includes("383 madison") || loc.includes("chase");
  const isGoldman = loc.includes("goldman") || loc.includes("200 west");
  const isNYC = city.includes("new york");
  const isAustin = city.includes("austin");
  const isWestVillage = addr.includes("10th") || addr.includes("west village") || addr.includes("washington sq");
  const isMurrayHill = addr.includes("35th") || addr.includes("murray hill");
  const isEastVillage = addr.includes("10th st") || addr.includes("east village") || addr.includes("10003");
  const isGramercy = addr.includes("gramercy");

  if (isNYC && isJPMC) {
    if (isWestVillage) return {
      commuteSummary: "About 15 min door-to-door — take the 1 train to Times Sq or the F/M from W 4th. Easy reverse commute, almost no crowds heading uptown in the morning.",
      neighborhoodFit: "West Village is peak NYC for young professionals — top-tier restaurants, walkable parks, vibrant nightlife, and a tight-knit community feel. You'll never run out of things to do.",
      overallVerdict: "Highly recommended — best neighborhood in the city for your JPMC summer.",
      score: 9.4,
    };
    if (isMurrayHill) return {
      commuteSummary: "Walking distance — 383 Madison Ave is literally 8 blocks north. You could walk to work in under 12 minutes.",
      neighborhoodFit: "Murray Hill is a classic NYC intern neighborhood: tons of young professionals, great bars on 3rd Ave, and close to Grand Central. Very safe and convenient.",
      overallVerdict: "Perfect location — zero commute stress, right in the JPMC corridor.",
      score: 9.6,
    };
    if (isGramercy) return {
      commuteSummary: "About 15-20 min by subway (6 train from 23rd St to 51st St). Or a scenic 25-min walk up Park Ave.",
      neighborhoodFit: "Gramercy is one of NYC's most prestigious and peaceful neighborhoods — tree-lined streets, great coffee, low foot traffic. A nice contrast to the intensity of Midtown.",
      overallVerdict: "Great fit — quiet, upscale, and a smooth commute to 383 Madison.",
      score: 8.8,
    };
    if (isEastVillage) return {
      commuteSummary: "About 25 min by subway — take the L to Union Sq then the 4/5/6 up to 51st St. Very reliable route.",
      neighborhoodFit: "East Village is the most fun neighborhood in Manhattan for a 20-something. Incredible bar scene, diverse food, NYU energy without being a campus bubble.",
      overallVerdict: "Slightly longer commute but the lifestyle payoff is massive — highly recommended.",
      score: 8.5,
    };
    return {
      commuteSummary: "Expect a 20-30 min subway commute to 383 Madison Ave depending on exact location.",
      neighborhoodFit: "NYC neighborhoods near the listing offer solid access to restaurants, transit, and the intern social scene.",
      overallVerdict: "Good fit for your JPMC summer internship.",
      score: 8.0,
    };
  }

  if (isNYC && isGoldman) return {
    commuteSummary: "Goldman's 200 West St is in FiDi — about 25 min by subway from Midtown areas, or 15 min from the West Village via the A/C/E.",
    neighborhoodFit: "West Village and Lower Manhattan are ideal for Goldman interns — walkable to the office and the best after-work spots in the city.",
    overallVerdict: "Strong fit for your Goldman summer.",
    score: 8.7,
  };

  if (isAustin) return {
    commuteSummary: "Austin is very car-friendly but bike-able in West Campus. Most internship sites (Dell, Apple, Tesla Gigafactory) are 15-35 min depending on traffic.",
    neighborhoodFit: "West Campus and SoCo are the best Austin neighborhoods for students and young interns — walkable, tons of live music, great food trucks, and a strong community vibe.",
    overallVerdict: "Great base for your Austin summer — you'll love it.",
    score: 8.3,
  };

  return {
    commuteSummary: "Commute time depends on exact transit options in the area. Plan for 20-30 min during peak hours.",
    neighborhoodFit: "The listing is in a well-connected area suitable for a summer internship stay.",
    overallVerdict: "Solid fit for the summer.",
    score: 7.5,
  };
}
