"use client";
import { useState } from "react";
import { MapPin, Sparkles, Loader2, Building2 } from "lucide-react";
import { Listing } from "@/types";
import { analyzeLocationFit, LocationFitAnalysis } from "@/lib/ai/gemini";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface Props {
  listing: Listing;
  defaultWorkLocation?: string;
}

export default function LocationFitAnalyzer({ listing, defaultWorkLocation = "" }: Props) {
  const [workLocation, setWorkLocation] = useState(defaultWorkLocation);
  const [result, setResult] = useState<LocationFitAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!workLocation.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeLocationFit(listing, workLocation.trim());
      setResult(data);
    } catch {
      setError("Couldn't reach AI. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (score: number) =>
    score >= 8 ? "text-emerald-600" : score >= 5 ? "text-amber-600" : "text-red-500";

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="flex items-center gap-2 mb-3">
        <Building2 className="w-4 h-4 text-blue-500" />
        <h3 className="text-sm font-semibold text-gray-900">Is This Good for My Work?</h3>
        <span className="text-xs text-gray-400 ml-auto">Powered by Gemini</span>
      </div>

      {!result && (
        <div className="space-y-3">
          <Input
            label="Where are you working or studying?"
            value={workLocation}
            onChange={(e) => setWorkLocation(e.target.value)}
            placeholder="e.g., Google Austin, UT Austin campus, Goldman Sachs NYC"
          />
          <Button
            size="sm"
            variant="outline"
            onClick={run}
            loading={loading}
            className="w-full"
            disabled={!workLocation.trim()}
          >
            {loading ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" />Analyzing...</>
            ) : (
              <><Sparkles className="w-3.5 h-3.5 text-purple-500" />Check Commute & Fit</>
            )}
          </Button>
        </div>
      )}

      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}

      {result && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Fit score for {workLocation}</span>
            <span className={`text-2xl font-bold ${scoreColor(result.score)}`}>
              {result.score}<span className="text-sm font-normal text-gray-400">/10</span>
            </span>
          </div>

          <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 space-y-2">
            <div>
              <p className="text-xs font-semibold text-blue-800 mb-0.5">Commute</p>
              <p className="text-xs text-gray-700">{result.commuteSummary}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-800 mb-0.5">Neighborhood</p>
              <p className="text-xs text-gray-700">{result.neighborhoodFit}</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl px-3 py-2">
            <p className="text-xs font-medium text-gray-800">{result.overallVerdict}</p>
          </div>

          <button
            onClick={() => { setResult(null); setWorkLocation(defaultWorkLocation); }}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            Try a different location
          </button>
        </div>
      )}
    </div>
  );
}
