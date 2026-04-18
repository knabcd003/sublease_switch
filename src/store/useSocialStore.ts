"use client";
import { create } from "zustand";
import { RoommateGroup } from "@/types";
import { v4 as uuidv4 } from "uuid";

interface SocialState {
  groups: RoommateGroup[];
  hydrated: boolean;

  hydrate: () => void;
  createGroup: (group: Omit<RoommateGroup, "id" | "createdAt" | "isActive">) => RoommateGroup;
  joinGroup: (groupId: string, userId: string) => void;
  leaveGroup: (groupId: string, userId: string) => void;
  getGroupsByCity: (city: string) => RoommateGroup[];
}

const STORAGE_KEY = "ss_roommate_groups";

export const useSocialStore = create<SocialState>((set, get) => ({
  groups: [],
  hydrated: false,

  hydrate() {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        set({ groups: JSON.parse(stored), hydrated: true });
      } catch {
        set({ hydrated: true });
      }
    } else {
      set({ hydrated: true });
    }
  },

  createGroup(data) {
    const newGroup: RoommateGroup = {
      ...data,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      isActive: true,
    };
    const updated = [...get().groups, newGroup];
    set({ groups: updated });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return newGroup;
  },

  joinGroup(groupId, userId) {
    const updated = get().groups.map((g) => {
      if (g.id === groupId && !g.memberIds.includes(userId)) {
        return { ...g, memberIds: [...g.memberIds, userId] };
      }
      return g;
    });
    set({ groups: updated });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  leaveGroup(groupId, userId) {
    const updated = get().groups.map((g) => {
      if (g.id === groupId) {
        return { ...g, memberIds: g.memberIds.filter((id) => id !== userId) };
      }
      return g;
    });
    set({ groups: updated });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  getGroupsByCity(city) {
    return get().groups.filter((g) => g.targetCity.toLowerCase() === city.toLowerCase());
  },
}));
