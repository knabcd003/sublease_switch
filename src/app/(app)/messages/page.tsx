"use client";
import { useEffect, useState } from "react";
import { MessageSquare, Users, ChevronDown } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useMessagesStore } from "@/store/useMessagesStore";
import { getUsers } from "@/lib/storage/users";
import ConversationList from "@/components/messages/ConversationList";
import Avatar from "@/components/ui/Avatar";
import { Conversation, User } from "@/types";
import { truncate } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import Link from "next/link";

function CommunityConvPreview({ conv, users }: { conv: Conversation; users: User[] }) {
  const [open, setOpen] = useState(false);
  const [userA, userB] = conv.participantIds.map((id) => users.find((u) => u.id === id));
  const lastMsg = conv.messages[conv.messages.length - 1];
  const lastSender = lastMsg ? users.find((u) => u.id === lastMsg.senderId) : null;

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-white hover:bg-gray-50 transition-colors text-left"
      >
        <div className="flex -space-x-2">
          <Avatar name={userA?.displayName ?? "?"} size="sm" className="ring-2 ring-white" />
          <Avatar name={userB?.displayName ?? "?"} size="sm" className="ring-2 ring-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800 truncate">
            {userA?.displayName ?? "?"} &amp; {userB?.displayName ?? "?"}
          </p>
          {lastMsg && (
            <p className="text-xs text-gray-400 truncate">
              {lastSender?.displayName?.split(" ")[0]}: {truncate(lastMsg.content, 45)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {lastMsg && (
            <span className="text-[10px] text-gray-400">{format(parseISO(lastMsg.sentAt), "MMM d")}</span>
          )}
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </div>
      </button>
      {open && (
        <div className="bg-gray-50 border-t border-gray-100 px-4 py-3 space-y-2 max-h-64 overflow-y-auto">
          {conv.messages.map((m) => {
            const sender = users.find((u) => u.id === m.senderId);
            return (
              <div key={m.id} className="flex gap-2 text-xs">
                <span className="font-semibold text-blue-700 flex-shrink-0">{sender?.displayName?.split(" ")[0] ?? "?"}:</span>
                <span className="text-gray-700">{m.content}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MessagesPage() {
  const { currentUser } = useAuthStore();
  const { conversations, hydrate, hydrated } = useMessagesStore();

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  if (!currentUser) return null;

  const allUsers = getUsers();
  const myConversations = conversations.filter((c) =>
    c.participantIds.includes(currentUser.id)
  );
  const communityConversations = conversations
    .filter((c) => !c.participantIds.includes(currentUser.id) && c.messages.length > 0)
    .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
    .slice(0, 5);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-2">
          <MessageSquare className="w-7 h-7 text-blue-600" />
          Messages
        </h1>
        <p className="text-sm text-gray-500 mt-1">Your conversations and community activity</p>
      </div>

      {/* Your Conversations */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-gray-700">Your Conversations</h2>
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden" style={{ minHeight: 240 }}>
          <div className="md:flex h-full" style={{ minHeight: 240 }}>
            <div className="md:w-80 border-r border-gray-100 h-full">
              <ConversationList
                conversations={myConversations}
                currentUserId={currentUser.id}
                users={allUsers}
              />
            </div>
            <div className="hidden md:flex flex-1 items-center justify-center text-center text-gray-400 p-8">
              <div>
                <MessageSquare className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                <p className="text-sm font-medium text-gray-500">Select a conversation</p>
                <p className="text-xs text-gray-400 mt-1">
                  Or find matches to start chatting
                </p>
                <Link
                  href="/swap"
                  className="inline-block mt-4 text-xs font-bold text-blue-600 hover:underline"
                >
                  Browse Swap Matches →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Community Activity */}
      {communityConversations.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            <h2 className="text-base font-bold text-gray-700">Community Activity</h2>
            <span className="text-xs bg-purple-100 text-purple-700 font-bold px-2 py-0.5 rounded-full">
              {communityConversations.length} active chats
            </span>
          </div>
          <p className="text-xs text-gray-400">
            Real conversations happening between users in your network — housing swaps, group coordination, and more.
          </p>
          <div className="space-y-2">
            {communityConversations.map((conv) => (
              <CommunityConvPreview key={conv.id} conv={conv} users={allUsers} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
