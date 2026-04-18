"use client";
import { useRouter, useParams } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { Conversation, User } from "@/types";
import Avatar from "@/components/ui/Avatar";
import { cn, truncate } from "@/lib/utils";
import { format, parseISO } from "date-fns";

interface ConversationListProps {
  conversations: Conversation[];
  currentUserId: string;
  users: User[];
}

export default function ConversationList({
  conversations,
  currentUserId,
  users,
}: ConversationListProps) {
  const router = useRouter();
  const params = useParams();
  const activeId = params?.conversationId as string;

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6">
        <MessageSquare className="w-10 h-10 text-gray-300 mb-2" />
        <p className="text-sm font-medium text-gray-500">No messages yet</p>
        <p className="text-xs text-gray-400 mt-1">
          Start a conversation from a listing or swap match
        </p>
      </div>
    );
  }

  const sorted = [...conversations].sort(
    (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
  );

  return (
    <div className="overflow-y-auto h-full">
      {sorted.map((conv) => {
        const otherId = conv.participantIds.find((id) => id !== currentUserId) ?? "";
        const other = users.find((u) => u.id === otherId);
        const lastMsg = conv.messages[conv.messages.length - 1];
        const unread = conv.messages.filter(
          (m) => m.senderId !== currentUserId && !m.readAt
        ).length;
        const isActive = conv.id === activeId;

        return (
          <button
            key={conv.id}
            onClick={() => router.push(`/messages/${conv.id}`)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left",
              isActive && "bg-blue-50 hover:bg-blue-50"
            )}
          >
            <div className="relative flex-shrink-0">
              <Avatar name={other?.displayName ?? "?"} src={other?.avatarBase64} size="md" />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-600 text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                  {unread}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className={cn("text-sm", unread > 0 ? "font-semibold text-gray-900" : "font-medium text-gray-700")}>
                  {other?.displayName ?? "Unknown"}
                </span>
                {lastMsg && (
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                    {format(parseISO(lastMsg.sentAt), "MMM d")}
                  </span>
                )}
              </div>
              {lastMsg && (
                <p className={cn("text-xs truncate mt-0.5", unread > 0 ? "text-gray-700" : "text-gray-400")}>
                  {lastMsg.senderId === currentUserId ? "You: " : ""}
                  {truncate(lastMsg.content, 40)}
                </p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
