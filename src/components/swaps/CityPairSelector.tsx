"use client";
import { ArrowLeftRight } from "lucide-react";
import { TOP_CITIES } from "@/lib/utils";

interface CityPairSelectorProps {
  homeCity: string;
  targetCity: string;
  onHomeChange: (city: string) => void;
  onTargetChange: (city: string) => void;
}

export default function CityPairSelector({
  homeCity,
  targetCity,
  onHomeChange,
  onTargetChange,
}: CityPairSelectorProps) {
  return (
    <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
      <div className="flex-1">
        <label className="block text-xs font-medium text-gray-500 mb-1">I&apos;m in</label>
        <select
          value={homeCity}
          onChange={(e) => onHomeChange(e.target.value)}
          className="w-full text-sm font-semibold text-gray-900 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="">Select city</option>
          {TOP_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
        <ArrowLeftRight className="w-4 h-4 text-blue-600" />
      </div>

      <div className="flex-1">
        <label className="block text-xs font-medium text-gray-500 mb-1">Going to</label>
        <select
          value={targetCity}
          onChange={(e) => onTargetChange(e.target.value)}
          className="w-full text-sm font-semibold text-gray-900 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="">Select city</option>
          {TOP_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
    </div>
  );
}
