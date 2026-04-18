import { Conversation, Message } from "@/types";
import { STORAGE_KEYS } from "./keys";
import { v4 as uuidv4 } from "uuid";

export function getConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
}

export function getConversationById(id: string): Conversation | null {
  return getConversations().find((c) => c.id === id) ?? null;
}

export function getOrCreateConversation(
  participantIds: [string, string],
  listingId?: string
): Conversation {
  const conversations = getConversations();
  const existing = conversations.find(
    (c) =>
      c.participantIds.includes(participantIds[0]) &&
      c.participantIds.includes(participantIds[1])
  );
  if (existing) return existing;

  const now = new Date().toISOString();
  const newConv: Conversation = {
    id: uuidv4(),
    participantIds,
    listingId,
    messages: [],
    createdAt: now,
    lastMessageAt: now,
  };
  saveConversations([...conversations, newConv]);
  return newConv;
}

export function appendMessage(
  conversationId: string,
  senderId: string,
  content: string
): Message {
  const conversations = getConversations();
  const idx = conversations.findIndex((c) => c.id === conversationId);
  if (idx < 0) throw new Error("Conversation not found");

  const now = new Date().toISOString();
  const message: Message = {
    id: uuidv4(),
    senderId,
    content,
    sentAt: now,
  };

  conversations[idx].messages.push(message);
  conversations[idx].lastMessageAt = now;
  saveConversations(conversations);
  return message;
}

export function markMessagesRead(conversationId: string, readerId: string): void {
  const conversations = getConversations();
  const idx = conversations.findIndex((c) => c.id === conversationId);
  if (idx < 0) return;

  const now = new Date().toISOString();
  conversations[idx].messages = conversations[idx].messages.map((m) =>
    m.senderId !== readerId && !m.readAt ? { ...m, readAt: now } : m
  );
  saveConversations(conversations);
}
