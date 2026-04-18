"use client";
import { create } from "zustand";
import { User, VerificationRecord } from "@/types";
import {
  getUsers,
  getUserById,
  upsertUser,
  getCurrentUserId,
  setCurrentUserId,
  clearCurrentUserId,
} from "@/lib/storage/users";
import { v4 as uuidv4 } from "uuid";

interface AuthState {
  currentUser: User | null;
  isVerified: boolean;
  isOnboarded: boolean;
  hydrated: boolean;

  hydrate: () => void;
  createVerifiedUser: (verification: VerificationRecord) => User;
  completeOnboarding: (data: {
    displayName: string;
    avatarBase64?: string;
    bio: string;
    school: string;
    year: string;
    phone?: string;
    publicEmail?: string;
    homeCity: string;
    targetCity: string;
    preferredUnitType?: "entire_place" | "private_room" | "shared_room" | "bed";
    currentAddress?: string;
    destinationAddress?: string;
    moveReason?: import("@/types").MoveReason;
    otherMoveReason?: string;
    term?: import("@/types").MoveTerm;
    availableFrom: string;
    availableTo: string;
    subleaseFrom?: string;
    subleaseTo?: string;
    destinationOrg?: string;
    destinationRole?: string;
  }) => void;
  updateProfile: (partial: Partial<User>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  isVerified: false,
  isOnboarded: false,
  hydrated: false,

  hydrate() {
    const userId = getCurrentUserId();
    if (!userId) {
      set({ hydrated: true });
      return;
    }
    const user = getUserById(userId);
    if (!user) {
      set({ hydrated: true });
      return;
    }
    const isOnboarded =
      !!user.displayName && !!user.school && !!user.year;
    set({ currentUser: user, isVerified: true, isOnboarded, hydrated: true });
  },

  createVerifiedUser(verification) {
    const now = new Date().toISOString();
    const user: User = {
      id: uuidv4(),
      displayName: "",
      bio: "",
      homeCity: "",
      targetCity: "",
      availableFrom: "",
      availableTo: "",
      verification,
      createdAt: now,
      listingIds: [],
      isActive: true,
    };
    upsertUser(user);
    setCurrentUserId(user.id);
    set({ currentUser: user, isVerified: true, isOnboarded: false });
    return user;
  },

  completeOnboarding(data) {
    const { currentUser } = get();
    if (!currentUser) return;
    const updated: User = { ...currentUser, ...data };
    upsertUser(updated);
    set({ currentUser: updated, isOnboarded: true });
  },

  updateProfile(partial) {
    const { currentUser } = get();
    if (!currentUser) return;
    const updated: User = { ...currentUser, ...partial };
    upsertUser(updated);
    set({ currentUser: updated });
  },

  logout() {
    clearCurrentUserId();
    set({ currentUser: null, isVerified: false, isOnboarded: false });
  },
}));

// Selector helpers
export const selectCurrentUser = (s: AuthState) => s.currentUser;
export const selectIsVerified = (s: AuthState) => s.isVerified;
export const selectIsOnboarded = (s: AuthState) => s.isOnboarded;
