"use client";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, MapPin, Calendar, MessageSquare, Eye } from "lucide-react";
import { SwapMatch } from "@/types";
import Card from "@/components/ui/Card";
import Avatar from "@/components/ui/Avatar";
import TrustBadge from "@/components/trust/TrustBadge";
import Button from "@/components/ui/Button";
import { formatDate, formatCurrency } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useMessagesStore } from "@/store/useMessagesStore";

interface SwapMatchCardProps {
  match: SwapMatch;
}

export default function SwapMatchCard({ match }: SwapMatchCardProps) {
  const { user, listing, overlapDays, overlapStart, overlapEnd, matchScore, directionConfirmed } = match;
  const { currentUser } = useAuthStore();
  const { startConversation } = useMessagesStore();
  const router = useRouter();

  const handleMessage = () => {
    if (!currentUser) return;
    const conv = startConversation([currentUser.id, user.id], listing.id);
    router.push(`/messages/${conv.id}`);
  };

  const scoreColor =
    matchScore >= 80 ? "text-emerald-600" : matchScore >= 50 ? "text-amber-600" : "text-gray-500";
  const scoreBarColor =
    matchScore >= 80 ? "bg-emerald-500" : matchScore >= 50 ? "bg-amber-400" : "bg-gray-300";

  return (
    <Card className="p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Avatar name={user.displayName} src={user.avatarBase64} size="lg" />
          <div>
            <h3 className="font-semibold text-gray-900">{user.displayName}</h3>
            <TrustBadge verification={user.verification} />
            {directionConfirmed && (
              <div className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
                <ArrowLeftRight className="w-3 h-3" />
                Perfect Swap
              </div>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-400 mb-0.5">Match Score</div>
          <div className={`text-2xl font-bold ${scoreColor}`}>{matchScore}</div>
        </div>
      </div>

      {/* Direction */}
      <div className="flex items-center gap-2 mb-3 bg-gray-50 rounded-xl px-4 py-2.5">
        <div className="text-sm font-medium text-gray-700">{user.homeCity}</div>
        <ArrowLeftRight className="w-4 h-4 text-blue-500 flex-shrink-0" />
        <div className="text-sm font-medium text-gray-700">{user.targetCity}</div>
        <span className="ml-auto text-xs text-gray-400">mirrors your route</span>
      </div>

      {/* Date ranges */}
      <div className="space-y-1.5 mb-3">
        <div className="flex items-center gap-1.5 text-xs text-gray-600">
          <Calendar className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
          <span className="text-gray-400 w-24 shrink-0">Place available:</span>
          <span className="font-medium">
            {formatDate(user.subleaseFrom || user.availableFrom)} – {formatDate(user.subleaseTo || user.availableTo)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-600">
          <Calendar className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
          <span className="text-gray-400 w-24 shrink-0">Needs housing:</span>
          <span className="font-medium">
            {formatDate(user.availableFrom)} – {formatDate(user.availableTo)}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium">
            {overlapDays}d overlap · {formatDate(overlapStart)} – {formatDate(overlapEnd)}
          </span>
        </div>
      </div>

      {/* Listing preview */}
      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-4">
        <div className="w-16 h-14 rounded-lg overflow-hidden bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center flex-shrink-0">
          {listing.photos.length > 0 ? (
            <img src={listing.photos[0].base64} alt="" className="w-full h-full object-cover" />
          ) : (
            <MapPin className="w-5 h-5 text-blue-300" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">{listing.title}</p>
          <p className="text-xs text-gray-500">{listing.city} · {formatCurrency(listing.monthlyRent)}/mo</p>
        </div>
      </div>

      {/* Score bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Match quality</span>
          <span>{matchScore}/100</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${scoreBarColor}`}
            style={{ width: `${matchScore}%` }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button onClick={handleMessage} className="flex-1" size="sm">
          <MessageSquare className="w-4 h-4" />
          Message
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push(`/listings/${listing.id}`)}
          className="flex-1"
        >
          <Eye className="w-4 h-4" />
          View Listing
        </Button>
      </div>
    </Card>
  );
}
