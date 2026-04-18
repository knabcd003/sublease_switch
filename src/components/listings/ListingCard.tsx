"use client";
import { useRouter } from "next/navigation";
import { MapPin, Calendar, Users, ArrowLeftRight } from "lucide-react";
import { Listing, User } from "@/types";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import TrustBadge from "@/components/trust/TrustBadge";
import Avatar from "@/components/ui/Avatar";
import { formatDate, formatCurrency } from "@/lib/utils";

interface ListingCardProps {
  listing: Listing;
  owner: User;
  isSwapMatch?: boolean;
  matchScore?: number;
}

export default function ListingCard({ listing, owner, isSwapMatch, matchScore }: ListingCardProps) {
  const router = useRouter();

  return (
    <Card
      hover
      onClick={() => router.push(`/listings/${listing.id}`)}
      className="overflow-hidden"
    >
      {/* Photo / placeholder */}
      <div className="relative h-44 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        {listing.photos.length > 0 ? (
          <img
            src={listing.photos[0].base64}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-center">
            <MapPin className="w-8 h-8 text-blue-300 mx-auto mb-1" />
            <span className="text-xs text-blue-400">{listing.city}</span>
          </div>
        )}
        {isSwapMatch && (
          <div className="absolute top-2 right-2 bg-emerald-500 text-white text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1">
            <ArrowLeftRight className="w-3 h-3" />
            Swap Match
          </div>
        )}
        <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 text-sm font-bold text-gray-900">
          {formatCurrency(listing.monthlyRent)}<span className="text-xs font-normal text-gray-500">/mo</span>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-2 line-clamp-2">
          {listing.title}
        </h3>

        <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          {listing.city}
          {listing.address && <span className="text-gray-400"> · {listing.address}</span>}
        </div>

        <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
          <Calendar className="w-3 h-3 flex-shrink-0" />
          {formatDate(listing.startDate)} – {formatDate(listing.endDate)}
        </div>

        {listing.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {listing.amenities.slice(0, 3).map((a) => (
              <Badge key={a} variant="gray">{a}</Badge>
            ))}
            {listing.amenities.length > 3 && (
              <Badge variant="gray">+{listing.amenities.length - 3}</Badge>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <Avatar name={owner.displayName} src={owner.avatarBase64} size="sm" />
            <div>
              <p className="text-xs font-medium text-gray-900">{owner.displayName}</p>
              <TrustBadge verification={owner.verification} size="sm" />
            </div>
          </div>
          {matchScore !== undefined && (
            <div className="text-right">
              <div className="text-xs text-gray-400 mb-0.5">Match</div>
              <div className="text-sm font-bold text-emerald-600">{matchScore}%</div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
