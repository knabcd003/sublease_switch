"use client";
import { useEffect, useState } from "react";
import { ArrowLeftRight, RefreshCw } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useListingsStore } from "@/store/useListingsStore";
import { useSwapStore } from "@/store/useSwapStore";
import { getUsers } from "@/lib/storage/users";
import CityPairSelector from "@/components/swaps/CityPairSelector";
import SwapMatchCard from "@/components/swaps/SwapMatchCard";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";

export default function SwapsPage() {
  const { currentUser, updateProfile } = useAuthStore();
  const { listings } = useListingsStore();
  const { matches, compute, lastComputedAt } = useSwapStore();

  const [homeCity, setHomeCity] = useState(currentUser?.homeCity ?? "");
  const [targetCity, setTargetCity] = useState(currentUser?.targetCity ?? "");

  const runMatch = () => {
    if (!currentUser || !homeCity || !targetCity) return;
    const updated = { ...currentUser, homeCity, targetCity };
    updateProfile({ homeCity, targetCity });
    const allUsers = getUsers();
    compute(updated, allUsers, listings);
  };

  useEffect(() => {
    if (currentUser && listings.length > 0 && !lastComputedAt) {
      runMatch();
    }
  }, [currentUser, listings]);

  const perfectMatches = matches.filter((m) => m.directionConfirmed);
  const partialMatches = matches.filter((m) => !m.directionConfirmed);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <ArrowLeftRight className="w-6 h-6 text-blue-600" />
          Swap Matches
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Find someone moving in the opposite direction. You take their place, they take yours.
        </p>
      </div>

      {/* City selector */}
      <div className="space-y-3">
        <CityPairSelector
          homeCity={homeCity}
          targetCity={targetCity}
          onHomeChange={setHomeCity}
          onTargetChange={setTargetCity}
        />
        <div className="flex items-center gap-3">
          <Button onClick={runMatch} disabled={!homeCity || !targetCity}>
            <RefreshCw className="w-4 h-4" />
            Find Matches
          </Button>
          {lastComputedAt && (
            <span className="text-xs text-gray-400">
              {matches.length} match{matches.length !== 1 ? "es" : ""} found
            </span>
          )}
        </div>
      </div>

      {/* How it works */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
        <h3 className="text-sm font-semibold text-blue-800 mb-2">How Swaps Work</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-blue-700">
          <div className="flex items-start gap-2">
            <span className="font-bold text-blue-500">1.</span>
            You find someone whose home city is your target city (and vice versa).
          </div>
          <div className="flex items-start gap-2">
            <span className="font-bold text-blue-500">2.</span>
            Your date ranges overlap, so neither of you is paying double rent.
          </div>
          <div className="flex items-start gap-2">
            <span className="font-bold text-blue-500">3.</span>
            You coordinate directly via messages to finalize terms.
          </div>
        </div>
      </div>

      {/* Perfect matches */}
      {perfectMatches.length > 0 && (
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full">
              <ArrowLeftRight className="w-3 h-3" /> Perfect Swaps
            </span>
            ({perfectMatches.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {perfectMatches.map((match) => (
              <SwapMatchCard key={match.user.id} match={match} />
            ))}
          </div>
        </section>
      )}

      {/* Partial matches */}
      {partialMatches.length > 0 && (
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">
            Partial Matches ({partialMatches.length})
          </h2>
          <p className="text-xs text-gray-400 mb-3">
            One city aligns. Still useful if you can arrange separate housing for one leg.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {partialMatches.map((match) => (
              <SwapMatchCard key={match.user.id} match={match} />
            ))}
          </div>
        </section>
      )}

      {lastComputedAt && matches.length === 0 && (
        <EmptyState
          icon={ArrowLeftRight}
          title="No swap matches yet"
          description="We're growing the network. Try different cities or check back soon. In the meantime, browse individual listings."
        />
      )}
    </div>
  );
}
