"use client";
import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowLeftRight, Calendar, Flag, MessageSquare, Briefcase, AtSign, ExternalLink, Users, Home, MapPin, Navigation } from "lucide-react";
import { getUserById, getUsers } from "@/lib/storage/users";
import { useListingsStore } from "@/store/useListingsStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useMessagesStore } from "@/store/useMessagesStore";
import Avatar from "@/components/ui/Avatar";
import TrustBadge from "@/components/trust/TrustBadge";
import ListingCard from "@/components/listings/ListingCard";
import Button from "@/components/ui/Button";
import ReportModal from "@/components/listings/ReportModal";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export default function PublicProfilePage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = use(params);
  const user = getUserById(userId);
  const { listings } = useListingsStore();
  const { currentUser } = useAuthStore();
  const { startConversation } = useMessagesStore();
  const router = useRouter();
  const [reportOpen, setReportOpen] = useState(false);

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500">User not found.</p>
      </div>
    );
  }

  const userListings = listings.filter((l) => l.ownerId === user.id && l.status === "active");
  const isMe = currentUser?.id === user.id;

  // Find others going to the same city
  const allUsers = getUsers();
  const othersGoingSameCity = allUsers.filter(
    (u) =>
      u.id !== user.id &&
      u.targetCity &&
      u.targetCity.toLowerCase() === user.targetCity?.toLowerCase() &&
      u.isActive
  ).slice(0, 4);

  const handleMessage = () => {
    if (!currentUser || isMe) return;
    const conv = startConversation([currentUser.id, user.id]);
    router.push(`/messages/${conv.id}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-xl text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Profile</h1>
      </div>

      {/* Profile Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <Avatar name={user.displayName} src={user.avatarBase64} size="xl" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">{user.displayName}</h2>
              <TrustBadge verification={user.verification} />
              <div className="flex items-center gap-1 mt-2 text-sm text-gray-500">
                <ArrowLeftRight className="w-3.5 h-3.5 text-blue-500" />
                {user.homeCity} → {user.targetCity}
              </div>
              {user.availableFrom && (
                <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                  <Calendar className="w-3 h-3" />
                  {formatDate(user.availableFrom)} – {formatDate(user.availableTo)}
                </div>
              )}
            </div>
          </div>
          {!isMe && (
            <div className="flex flex-col gap-2 items-end">
              <Button size="sm" onClick={handleMessage}>
                <MessageSquare className="w-3.5 h-3.5" /> Message
              </Button>
              <button
                onClick={() => setReportOpen(true)}
                className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1"
              >
                <Flag className="w-3 h-3" /> Report
              </button>
            </div>
          )}
        </div>

        {/* Destination org card */}
        {(user.destinationOrg || user.destinationAddress) && (
          <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 mb-4">
            <Briefcase className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              {user.destinationOrg && (
                <p className="text-sm font-semibold text-blue-900">{user.destinationOrg}</p>
              )}
              {user.destinationRole && (
                <p className="text-xs text-blue-700">{user.destinationRole} · {user.targetCity}</p>
              )}
              {user.destinationAddress && (
                <p className="text-xs text-blue-600 mt-0.5 flex items-center gap-1">
                  <Navigation className="w-3 h-3" />
                  {user.destinationAddress}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Date ranges */}
        {(user.subleaseFrom || user.availableFrom) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {user.subleaseFrom && (
              <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                <p className="text-xs font-semibold text-gray-500 mb-0.5 flex items-center gap-1">
                  <Home className="w-3 h-3" /> Place Available
                </p>
                <p className="text-sm font-medium text-gray-900">
                  {formatDate(user.subleaseFrom)} – {formatDate(user.subleaseTo ?? "")}
                </p>
              </div>
            )}
            {user.availableFrom && (
              <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                <p className="text-xs font-semibold text-gray-500 mb-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Needs Housing
                </p>
                <p className="text-sm font-medium text-gray-900">
                  {formatDate(user.availableFrom)} – {formatDate(user.availableTo)}
                </p>
              </div>
            )}
          </div>
        )}

        {user.bio && (
          <div className="pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-600 leading-relaxed">{user.bio}</p>
          </div>
        )}

        {(user.instagram || user.linkedin) && (
          <div className="flex gap-3 mt-3 pt-3 border-t border-gray-100">
            {user.instagram && (
              <a
                href={`https://instagram.com/${user.instagram.replace("@", "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-pink-600 hover:underline"
              >
                <AtSign className="w-3.5 h-3.5" />
                {user.instagram}
              </a>
            )}
            {user.linkedin && (
              <a
                href={user.linkedin.startsWith("http") ? user.linkedin : `https://${user.linkedin}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                LinkedIn
              </a>
            )}
          </div>
        )}
      </div>

      {/* Listings */}
      {userListings.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Active Listings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {userListings.map((l) => (
              <ListingCard key={l.id} listing={l} owner={user} />
            ))}
          </div>
        </section>
      )}

      {/* Others going to same city */}
      {user.targetCity && othersGoingSameCity.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              Also going to {user.targetCity}
            </h2>
            <Link
              href={`/people/${encodeURIComponent(user.targetCity)}`}
              className="text-sm text-blue-600 hover:underline"
            >
              See all
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {othersGoingSameCity.map((u) => (
              <Link
                key={u.id}
                href={`/profile/${u.id}`}
                className="flex items-center gap-3 bg-white rounded-2xl border border-gray-200 p-3 hover:border-blue-300 hover:shadow-sm transition-all"
              >
                <Avatar name={u.displayName} src={u.avatarBase64} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{u.displayName}</p>
                  {u.destinationOrg ? (
                    <p className="text-xs text-blue-700 truncate">{u.destinationOrg}{u.destinationRole ? ` · ${u.destinationRole}` : ""}</p>
                  ) : (
                    <p className="text-xs text-gray-500 truncate">{u.homeCity} → {u.targetCity}</p>
                  )}
                  <TrustBadge verification={u.verification} size="sm" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetId={user.id}
        targetType="user"
      />
    </div>
  );
}
