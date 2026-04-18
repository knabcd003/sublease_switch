"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useListingsStore } from "@/store/useListingsStore";
import { useAuthStore } from "@/store/useAuthStore";
import ListingForm from "@/components/listings/ListingForm";
import { ListingPhoto, HousemateInfo } from "@/types";

interface ListingFormData {
  title: string;
  description: string;
  city: string;
  address: string;
  monthlyRent: number;
  startDate: string;
  endDate: string;
  photos: ListingPhoto[];
  housemates: HousemateInfo[];
  amenities: string[];
  petFriendly: boolean;
  smokingAllowed: boolean;
  imageUrls: string[];
  neighborhoodTags: string[];
  bedroomCount?: number;
  bathroomCount?: number;
}

export default function NewListingPage() {
  const [loading, setLoading] = useState(false);
  const { createListing } = useListingsStore();
  const { currentUser } = useAuthStore();
  const router = useRouter();

  const handleSubmit = (data: ListingFormData) => {
    if (!currentUser) return;
    setLoading(true);
    setTimeout(() => {
      const listing = createListing({ ...data, ownerId: currentUser.id });
      router.push(`/listings/${listing.id}`);
    }, 400);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/listings" className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">List Your Space</h1>
          <p className="text-sm text-gray-500">Create a fixed-term sublease listing</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <ListingForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
}
