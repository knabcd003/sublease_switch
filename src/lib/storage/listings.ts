import { Listing } from "@/types";
import { STORAGE_KEYS } from "./keys";

export function getListings(): Listing[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LISTINGS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveListings(listings: Listing[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(listings));
}

export function getListingById(id: string): Listing | null {
  return getListings().find((l) => l.id === id) ?? null;
}

export function upsertListing(listing: Listing): void {
  const listings = getListings();
  const idx = listings.findIndex((l) => l.id === listing.id);
  if (idx >= 0) {
    listings[idx] = listing;
  } else {
    listings.push(listing);
  }
  saveListings(listings);
}

export function deleteListing(id: string): void {
  const listings = getListings().filter((l) => l.id !== id);
  saveListings(listings);
}
