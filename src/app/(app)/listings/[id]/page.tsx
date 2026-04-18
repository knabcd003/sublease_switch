"use client";
import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, MapPin, Calendar, Wifi, Users, MessageSquare, Flag,
  ArrowLeftRight, Check, X, ChevronLeft, ChevronRight, Tag
} from "lucide-react";
import Link from "next/link";
import { useListingsStore } from "@/store/useListingsStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useMessagesStore } from "@/store/useMessagesStore";
import { useSwapStore } from "@/store/useSwapStore";
import { getUserById, getUsers } from "@/lib/storage/users";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Avatar from "@/components/ui/Avatar";
import TrustBadge from "@/components/trust/TrustBadge";
import ReportModal from "@/components/listings/ReportModal";
import PriceAnalyzer from "@/components/ai/PriceAnalyzer";
import LocationFitAnalyzer from "@/components/ai/LocationFitAnalyzer";
import { formatDate, formatCurrency } from "@/lib/utils";

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { listings, deleteListing, updateListing } = useListingsStore();
  const { currentUser } = useAuthStore();
  const { startConversation } = useMessagesStore();
  const { matches, compute } = useSwapStore();
  const router = useRouter();

  const [photoIdx, setPhotoIdx] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);

  const listing = listings.find((l) => l.id === id);
  const owner = listing ? getUserById(listing.ownerId) : null;

  useEffect(() => {
    if (!currentUser) return;
    const allUsers = getUsers();
    compute(currentUser, allUsers, listings);
  }, [currentUser, listings]);

  if (!listing || !owner) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500">Listing not found.</p>
        <Link href="/listings" className="text-blue-600 text-sm mt-2 inline-block">← Back to listings</Link>
      </div>
    );
  }

  const isOwner = currentUser?.id === listing.ownerId;
  const isSwapMatch = matches.some((m) => m.listing.id === listing.id);
  const swapMatch = matches.find((m) => m.listing.id === listing.id);

  // Combine base64 photos and URL photos into one array for display
  const allPhotos: string[] = [
    ...(listing.imageUrls ?? []),
    ...listing.photos.map((p) => p.base64),
  ];

  const handleMessage = () => {
    if (!currentUser || isOwner) return;
    const conv = startConversation([currentUser.id, listing.ownerId], listing.id);
    router.push(`/messages/${conv.id}`);
  };

  const handleDelete = () => {
    if (confirm("Delete this listing?")) {
      deleteListing(listing.id);
      router.push("/dashboard");
    }
  };

  // Pre-fill location fit with current user's destination if available
  const defaultWorkLocation =
    currentUser?.destinationOrg
      ? `${currentUser.destinationOrg}${currentUser.destinationRole ? ` (${currentUser.destinationRole})` : ""}, ${currentUser.targetCity}`
      : "";

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-gray-900 truncate">{listing.title}</h1>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <MapPin className="w-3.5 h-3.5" />
            {listing.city}{listing.address && ` · ${listing.address}`}
          </div>
        </div>
        <button
          onClick={() => setReportOpen(true)}
          className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-colors"
          title="Report"
        >
          <Flag className="w-4 h-4" />
        </button>
      </div>

      {/* Swap match banner */}
      {isSwapMatch && swapMatch && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <ArrowLeftRight className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-emerald-800">This could be a perfect swap!</p>
            <p className="text-xs text-emerald-700">
              {owner.displayName} is heading to {owner.targetCity} — exactly where you need to go.{" "}
              {swapMatch.overlapDays} day overlap · Match score {swapMatch.matchScore}/100
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Photos + Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Photos */}
          <div className="relative h-72 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl overflow-hidden">
            {allPhotos.length > 0 ? (
              <>
                <img
                  src={allPhotos[photoIdx]}
                  alt=""
                  className="w-full h-full object-cover"
                />
                {allPhotos.length > 1 && (
                  <>
                    <button
                      onClick={() => setPhotoIdx((i) => Math.max(0, i - 1))}
                      disabled={photoIdx === 0}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center disabled:opacity-40 shadow"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setPhotoIdx((i) => Math.min(allPhotos.length - 1, i + 1))}
                      disabled={photoIdx === allPhotos.length - 1}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center disabled:opacity-40 shadow"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                      {allPhotos.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setPhotoIdx(i)}
                          className={`w-1.5 h-1.5 rounded-full transition-colors ${i === photoIdx ? "bg-white" : "bg-white/50"}`}
                        />
                      ))}
                    </div>
                  </>
                )}
                <div className="absolute top-2 right-2 bg-black/40 text-white text-xs px-2 py-1 rounded-full">
                  {photoIdx + 1} / {allPhotos.length}
                </div>
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-blue-300">
                <MapPin className="w-12 h-12 mb-2" />
                <span className="text-sm">No photos added</span>
              </div>
            )}
          </div>

          {/* Neighborhood tags */}
          {(listing.neighborhoodTags ?? []).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {listing.neighborhoodTags!.map((tag) => (
                <div key={tag} className="flex items-center gap-1 bg-purple-50 text-purple-700 border border-purple-100 px-3 py-1 rounded-full text-xs font-medium">
                  <Tag className="w-3 h-3" />
                  {tag}
                </div>
              ))}
            </div>
          )}

          {/* Stats row */}
          {(listing.bedroomCount || listing.bathroomCount || listing.squareFeet) && (
            <div className="flex gap-4 text-sm text-gray-600">
              {listing.bedroomCount !== undefined && (
                <span><strong>{listing.bedroomCount === 0 ? "Studio" : `${listing.bedroomCount} BR`}</strong></span>
              )}
              {listing.bathroomCount !== undefined && (
                <span><strong>{listing.bathroomCount} BA</strong></span>
              )}
              {listing.squareFeet && (
                <span><strong>{listing.squareFeet.toLocaleString()} sq ft</strong></span>
              )}
            </div>
          )}

          {/* Description */}
          <div>
            <h2 className="font-semibold text-gray-900 mb-2">About this space</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{listing.description}</p>
          </div>

          {/* Amenities */}
          {listing.amenities.length > 0 && (
            <div>
              <h2 className="font-semibold text-gray-900 mb-3">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {listing.amenities.map((a) => (
                  <div key={a} className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-xl text-sm">
                    <Check className="w-3.5 h-3.5" />
                    {a}
                  </div>
                ))}
                {listing.petFriendly && (
                  <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl text-sm">
                    <Check className="w-3.5 h-3.5" /> Pet Friendly
                  </div>
                )}
                {listing.smokingAllowed && (
                  <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-xl text-sm">
                    <Check className="w-3.5 h-3.5" /> Smoking Allowed
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Housemates */}
          {listing.housemates.length > 0 && (
            <div>
              <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                Housemates ({listing.housemates.length})
              </h2>
              <div className="space-y-3">
                {listing.housemates.map((h, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-sm font-medium text-gray-900">{h.name} · {h.occupation}</p>
                    {h.bio && <p className="text-xs text-gray-500 mt-1">{h.bio}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Features — only show if not owner */}
          {!isOwner && (
            <div className="space-y-4">
              <h2 className="font-semibold text-gray-900">AI Insights</h2>
              <PriceAnalyzer listing={listing} />
              <LocationFitAnalyzer listing={listing} defaultWorkLocation={defaultWorkLocation} />
            </div>
          )}
        </div>

        {/* Right: Booking sidebar */}
        <div className="space-y-4">
          {/* Price */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className="text-3xl font-bold text-gray-900">
              {formatCurrency(listing.monthlyRent)}
              <span className="text-base font-normal text-gray-500">/mo</span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">Utilities typically included</p>

            <div className="border-t border-gray-100 my-4" />

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4 text-blue-500" />
                <div>
                  <p className="text-xs text-gray-400">Move-in</p>
                  <p className="font-medium">{formatDate(listing.startDate)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4 text-blue-500" />
                <div>
                  <p className="text-xs text-gray-400">Move-out</p>
                  <p className="font-medium">{formatDate(listing.endDate)}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 my-4" />

            {isOwner ? (
              <div className="space-y-2">
                <Button variant="outline" className="w-full" size="sm" onClick={() => updateListing(listing.id, { status: listing.status === "active" ? "paused" : "active" })}>
                  {listing.status === "active" ? "Pause Listing" : "Reactivate"}
                </Button>
                <Button variant="danger" className="w-full" size="sm" onClick={handleDelete}>
                  Delete Listing
                </Button>
              </div>
            ) : (
              <Button className="w-full" onClick={handleMessage}>
                <MessageSquare className="w-4 h-4" /> Message Owner
              </Button>
            )}
          </div>

          {/* Owner */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Listed by</h3>
            <Link href={`/profile/${owner.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <Avatar name={owner.displayName} src={owner.avatarBase64} size="md" />
              <div>
                <p className="text-sm font-medium text-gray-900">{owner.displayName}</p>
                <TrustBadge verification={owner.verification} size="sm" />
              </div>
            </Link>
            {owner.destinationOrg && (
              <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                <span className="font-medium text-gray-700">{owner.destinationOrg}</span>
                {owner.destinationRole && <span>· {owner.destinationRole}</span>}
              </div>
            )}
            {owner.bio && (
              <p className="text-xs text-gray-500 mt-3 line-clamp-3">{owner.bio}</p>
            )}
            {owner.homeCity && owner.targetCity && (
              <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                <ArrowLeftRight className="w-3 h-3" />
                {owner.homeCity} → {owner.targetCity}
              </div>
            )}
          </div>

          {/* Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
            Ensure your lease permits subleasing before proceeding. Sublease Switch is not responsible for lease violations.
          </div>
        </div>
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetId={listing.id}
        targetType="listing"
      />
    </div>
  );
}
