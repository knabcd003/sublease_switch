"use client";
import { useState } from "react";
import { Sparkles, TrendingDown, TrendingUp, Minus, Loader2 } from "lucide-react";
import { Listing } from "@/types";
import { analyzePricing, PriceAnalysis } from "@/lib/ai/gemini";
import Button from "@/components/ui/Button";

interface Props {
  listing: Listing;
}

export default function PriceAnalyzer({ listing }: Props) {
  const [result, setResult] = useState<PriceAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await analyzePricing(listing);
      setResult(data);
    } catch {
      setError("Couldn't reach AI. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const verdictConfig = {
    below: { label: "Below Market", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", Icon: TrendingDown, iconColor: "text-emerald-600" },
    fair: { label: "Fair Price", color: "text-blue-700", bg: "bg-blue-50 border-blue-200", Icon: Minus, iconColor: "text-blue-600" },
    above: { label: "Above Market", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", Icon: TrendingUp, iconColor: "text-amber-600" },
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-purple-500" />
        <h3 className="text-sm font-semibold text-gray-900">AI Price Analysis</h3>
        <span className="text-xs text-gray-400 ml-auto">Powered by Gemini</span>
      </div>

      {!result && !loading && (
        <div>
          <p className="text-xs text-gray-500 mb-3">
            Is ${listing.monthlyRent.toLocaleString()}/mo fair for {listing.city}
            {listing.address ? ` · ${listing.address}` : ""}?
          </p>
          <Button size="sm" variant="outline" onClick={run} className="w-full">
            <Sparkles className="w-3.5 h-3.5 text-purple-500" />
            Analyze This Price
          </Button>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-2 py-4 text-sm text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          Analyzing market data...
        </div>
      )}

      {error && (
        <div className="text-xs text-red-500 py-2">{error}</div>
      )}

      {result && (() => {
        const cfg = verdictConfig[result.verdict];
        return (
          <div className={`rounded-xl border p-4 ${cfg.bg}`}>
            <div className="flex items-center gap-2 mb-2">
              <cfg.Icon className={`w-4 h-4 ${cfg.iconColor}`} />
              <span className={`text-sm font-bold ${cfg.color}`}>{cfg.label}</span>
            </div>
            <p className={`text-sm font-medium mb-1 ${cfg.color}`}>{result.summary}</p>
            <p className="text-xs text-gray-600 leading-relaxed">{result.details}</p>
            <button
              onClick={() => setResult(null)}
              className="text-xs text-gray-400 hover:text-gray-600 mt-3"
            >
              Re-analyze
            </button>
          </div>
        );
      })()}
    </div>
  );
}
