"use client";
import { use, useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { useMessagesStore } from "@/store/useMessagesStore";
import { getUserById } from "@/lib/storage/users";
import ConversationList from "@/components/messages/ConversationList";
import MessageBubble from "@/components/messages/MessageBubble";
import MessageInput from "@/components/messages/MessageInput";
import Avatar from "@/components/ui/Avatar";
import TrustBadge from "@/components/trust/TrustBadge";
import { getUsers } from "@/lib/storage/users";
import Link from "next/link";

export default function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = use(params);
  const { currentUser } = useAuthStore();
  const { conversations, sendMessage, markRead } = useMessagesStore();
  const router = useRouter();
  const bottomRef = useRef<HTMLDivElement>(null);

  const conversation = conversations.find((c) => c.id === conversationId);
  const otherId = conversation?.participantIds.find((id) => id !== currentUser?.id) ?? "";
  const other = getUserById(otherId);
  const allUsers = getUsers();

  const myConversations = conversations.filter((c) =>
    currentUser && c.participantIds.includes(currentUser.id)
  );

  useEffect(() => {
    if (conversationId && currentUser) {
      markRead(conversationId, currentUser.id);
    }
  }, [conversationId, conversations.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages.length]);

  const handleSend = (content: string) => {
    if (!currentUser || !conversationId) return;
    sendMessage(conversationId, currentUser.id, content);
  };

  if (!currentUser) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 hidden md:flex items-center gap-2">
        Messages
      </h1>
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex" style={{ height: "calc(100vh - 180px)", minHeight: 480 }}>
        {/* Sidebar - desktop */}
        <div className="hidden md:block w-80 border-r border-gray-100 overflow-hidden">
          <ConversationList
            conversations={myConversations}
            currentUserId={currentUser.id}
            users={allUsers}
          />
        </div>

        {/* Thread */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
            <button
              onClick={() => router.push("/messages")}
              className="md:hidden p-1.5 hover:bg-gray-100 rounded-lg text-gray-500"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            {other ? (
              <>
                <Link href={`/profile/${other.id}`}>
                  <Avatar name={other.displayName} src={other.avatarBase64} size="sm" />
                </Link>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{other.displayName}</p>
                  <TrustBadge verification={other.verification} size="sm" />
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500">Unknown user</p>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {conversation && conversation.messages.length === 0 && (
              <div className="text-center text-sm text-gray-400 mt-8">
                Start the conversation! Introduce yourself and ask about the listing.
              </div>
            )}
            {conversation?.messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isMine={msg.senderId === currentUser.id}
              />
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <MessageInput onSend={handleSend} />
        </div>
      </div>
    </div>
  );
}
