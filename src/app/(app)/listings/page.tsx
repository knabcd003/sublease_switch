"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, PlusCircle } from "lucide-react";
import { useListingsStore } from "@/store/useListingsStore";
import { getUsers } from "@/lib/storage/users";
import ListingCard from "@/components/listings/ListingCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { TOP_CITIES } from "@/lib/utils";

export default function ListingsPage() {
  const { listings } = useListingsStore();
  const [city, setCity] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [petFriendly, setPetFriendly] = useState(false);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const allUsers = getUsers();

  const filtered = useMemo(() => {
    return listings
      .filter((l) => l.status === "active")
      .filter((l) => !city || l.city === city)
      .filter((l) => !maxRent || l.monthlyRent <= parseInt(maxRent))
      .filter((l) => !petFriendly || l.petFriendly)
      .filter(
        (l) =>
          !search ||
          l.title.toLowerCase().includes(search.toLowerCase()) ||
          l.city.toLowerCase().includes(search.toLowerCase()) ||
          l.description.toLowerCase().includes(search.toLowerCase())
      );
  }, [listings, city, maxRent, petFriendly, search]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Browse Listings</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {filtered.length} verified listing{filtered.length !== 1 ? "s" : ""} available
          </p>
        </div>
        <Link href="/listings/new">
          <Button size="sm">
            <PlusCircle className="w-4 h-4" /> List Your Space
          </Button>
        </Link>
      </div>

      {/* Search & Filter bar */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <Button
          variant="outline"
          size="md"
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {(city || maxRent || petFriendly) && (
            <span className="w-2 h-2 rounded-full bg-blue-600 ml-1" />
          )}
        </Button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-4 flex flex-wrap gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">City</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All cities</option>
              {TOP_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Max Rent / mo</label>
            <input
              type="number"
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              placeholder="Any"
              className="rounded-xl border border-gray-300 px-3 py-2 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={petFriendly}
                onChange={(e) => setPetFriendly(e.target.checked)}
                className="accent-blue-600 w-4 h-4"
              />
              <span className="text-sm text-gray-700">Pet Friendly</span>
            </label>
          </div>
          <div className="flex items-end pb-2 ml-auto">
            <button
              onClick={() => { setCity(""); setMaxRent(""); setPetFriendly(false); }}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              Clear filters
            </button>
          </div>
        </div>
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No listings found"
          description="Try adjusting your filters or check back later as new listings are added."
          action={
            <Link href="/listings/new">
              <Button variant="secondary">Be the first to list</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((listing) => {
            const owner = allUsers.find((u) => u.id === listing.ownerId);
            if (!owner) return null;
            return <ListingCard key={listing.id} listing={listing} owner={owner} />;
          })}
        </div>
      )}
    </div>
  );
}
