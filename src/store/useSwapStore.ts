"use client";
import { create } from "zustand";
import { SwapMatch, User, Listing } from "@/types";
import { computeSwapMatches } from "@/lib/matching/swapMatcher";

interface SwapState {
  matches: SwapMatch[];
  lastComputedAt: string | null;

  compute: (viewer: User, allUsers: User[], allListings: Listing[]) => void;
  clear: () => void;
}

export const useSwapStore = create<SwapState>((set) => ({
  matches: [],
  lastComputedAt: null,

  compute(viewer, allUsers, allListings) {
    const matches = computeSwapMatches(viewer, allUsers, allListings);
    set({ matches, lastComputedAt: new Date().toISOString() });
  },

  clear() {
    set({ matches: [], lastComputedAt: null });
  },
}));
