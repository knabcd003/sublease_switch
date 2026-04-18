"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeftRight, PlusCircle, MessageSquare, ArrowRight } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useListingsStore } from "@/store/useListingsStore";
import { useMessagesStore } from "@/store/useMessagesStore";
import { useSwapStore } from "@/store/useSwapStore";
import { getUsers } from "@/lib/storage/users";
import TrustBadge from "@/components/trust/TrustBadge";
import Avatar from "@/components/ui/Avatar";
import ListingCard from "@/components/listings/ListingCard";
import SwapMatchCard from "@/components/swaps/SwapMatchCard";
import Button from "@/components/ui/Button";
import { formatDate, truncate } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { getUserById } from "@/lib/storage/users";

export default function DashboardPage() {
  const { currentUser } = useAuthStore();
  const { listings } = useListingsStore();
  const { conversations } = useMessagesStore();
  const { matches, compute } = useSwapStore();
  const router = useRouter();

  useEffect(() => {
    if (!currentUser) return;
    const allUsers = getUsers();
    compute(currentUser, allUsers, listings);
  }, [currentUser, listings]);

  if (!currentUser) return null;

  const myListings = listings.filter((l) => l.ownerId === currentUser.id && l.status === "active");
  const myConversations = conversations
    .filter((c) => c.participantIds.includes(currentUser.id))
    .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
    .slice(0, 3);

  const topMatches = matches.slice(0, 3);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Hey, {currentUser.displayName.split(" ")[0]} 👋
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <TrustBadge verification={currentUser.verification} />
            <span className="text-sm text-gray-500">
              {currentUser.homeCity} → {currentUser.targetCity}
            </span>
          </div>
        </div>
        <Link href="/listings/new">
          <Button size="sm">
            <PlusCircle className="w-4 h-4" /> List Your Space
          </Button>
        </Link>
      </div>

      {/* Swap Matches */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ArrowLeftRight className="w-5 h-5 text-blue-600" />
              Top Swap Matches
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              People moving {currentUser.targetCity} → {currentUser.homeCity}
            </p>
          </div>
          <Link href="/swaps" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {topMatches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topMatches.map((match) => (
              <SwapMatchCard key={match.user.id} match={match} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-8 text-center">
            <ArrowLeftRight className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-500 mb-1">No swap matches yet</p>
            <p className="text-xs text-gray-400 mb-4">
              We&apos;re building the network. Check back soon, or{" "}
              <Link href="/listings" className="text-blue-600 hover:underline">browse all listings</Link>.
            </p>
          </div>
        )}
      </section>

      {/* My Listings */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Your Listings</h2>
          <Link href="/listings/new">
            <Button variant="secondary" size="sm">
              <PlusCircle className="w-4 h-4" /> New Listing
            </Button>
          </Link>
        </div>
        {myListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myListings.map((l) => (
              <ListingCard key={l.id} listing={l} owner={currentUser} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-6 text-center">
            <p className="text-sm text-gray-500 mb-3">
              You haven&apos;t listed your place yet.
            </p>
            <Link href="/listings/new">
              <Button variant="secondary" size="sm">List Your Space</Button>
            </Link>
          </div>
        )}
      </section>

      {/* Recent Messages */}
      {myConversations.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              Recent Messages
            </h2>
            <Link href="/messages" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden">
            {myConversations.map((conv) => {
              const otherId = conv.participantIds.find((id) => id !== currentUser.id) ?? "";
              const other = getUserById(otherId);
              const lastMsg = conv.messages[conv.messages.length - 1];
              const unread = conv.messages.filter(
                (m) => m.senderId !== currentUser.id && !m.readAt
              ).length;
              return (
                <button
                  key={conv.id}
                  onClick={() => router.push(`/messages/${conv.id}`)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
                >
                  <Avatar name={other?.displayName ?? "?"} src={other?.avatarBase64} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-900">
                        {other?.displayName ?? "Unknown"}
                      </span>
                      {lastMsg && (
                        <span className="text-xs text-gray-400">
                          {format(parseISO(lastMsg.sentAt), "MMM d")}
                        </span>
                      )}
                    </div>
                    {lastMsg && (
                      <p className="text-xs text-gray-500 truncate">
                        {truncate(lastMsg.content, 50)}
                      </p>
                    )}
                  </div>
                  {unread > 0 && (
                    <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
