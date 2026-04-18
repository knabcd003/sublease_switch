"use client";
import { create } from "zustand";
import { Listing } from "@/types";
import {
  getListings,
  saveListings,
  upsertListing,
  deleteListing as storageDelete,
} from "@/lib/storage/listings";
import { v4 as uuidv4 } from "uuid";

interface ListingsState {
  listings: Listing[];
  hydrated: boolean;

  hydrate: () => void;
  createListing: (data: Omit<Listing, "id" | "createdAt" | "updatedAt" | "status">) => Listing;
  updateListing: (id: string, partial: Partial<Listing>) => void;
  deleteListing: (id: string) => void;
}

export const useListingsStore = create<ListingsState>((set, get) => ({
  listings: [],
  hydrated: false,

  hydrate() {
    const listings = getListings();
    set({ listings, hydrated: true });
  },

  createListing(data) {
    const now = new Date().toISOString();
    const listing: Listing = {
      ...data,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
      status: "active",
    };
    upsertListing(listing);
    set({ listings: [...get().listings, listing] });
    return listing;
  },

  updateListing(id, partial) {
    const listings = get().listings.map((l) =>
      l.id === id ? { ...l, ...partial, updatedAt: new Date().toISOString() } : l
    );
    saveListings(listings);
    set({ listings });
  },

  deleteListing(id) {
    storageDelete(id);
    set({ listings: get().listings.filter((l) => l.id !== id) });
  },
}));
