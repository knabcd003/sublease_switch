"use client";
import { create } from "zustand";
import { Conversation, Message } from "@/types";
import {
  getConversations,
  getOrCreateConversation,
  appendMessage as storageAppend,
  markMessagesRead as storageMarkRead,
} from "@/lib/storage/messages";

interface MessagesState {
  conversations: Conversation[];
  hydrated: boolean;

  hydrate: () => void;
  startConversation: (
    participantIds: [string, string],
    listingId?: string
  ) => Conversation;
  sendMessage: (conversationId: string, senderId: string, content: string) => Message;
  markRead: (conversationId: string, userId: string) => void;
  refresh: () => void;
}

export const useMessagesStore = create<MessagesState>((set, get) => ({
  conversations: [],
  hydrated: false,

  hydrate() {
    set({ conversations: getConversations(), hydrated: true });
  },

  startConversation(participantIds, listingId) {
    const conv = getOrCreateConversation(participantIds, listingId);
    const existing = get().conversations.find((c) => c.id === conv.id);
    if (!existing) {
      set({ conversations: [...get().conversations, conv] });
    }
    return conv;
  },

  sendMessage(conversationId, senderId, content) {
    const msg = storageAppend(conversationId, senderId, content);
    get().refresh();
    return msg;
  },

  markRead(conversationId, userId) {
    storageMarkRead(conversationId, userId);
    get().refresh();
  },

  refresh() {
    set({ conversations: getConversations() });
  },
}));
