"use client";
import React, { useState, useEffect, useRef } from "react";
import { MapPin, Search, Loader2, X } from "lucide-react";
import Input from "./Input";
import { cn } from "@/lib/utils";

interface AddressResult {
  full: string;
  street: string;
  city: string;
  state: string;
  zip: string;
}

interface AddressInputProps {
  label?: string;
  value: string;
  onChange: (value: string, details?: AddressResult) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  className?: string;
}

// Mock addresses for a premium demo feel
const MOCK_ADDRESSES: AddressResult[] = [
  { full: "2317 Nueces St, Austin, TX 78705", street: "2317 Nueces St", city: "Austin", state: "TX", zip: "78705" },
  { full: "2100 Nueces St, Austin, TX 78705", street: "2100 Nueces St", city: "Austin", state: "TX", zip: "78705" },
  { full: "1500 S Congress Ave, Austin, TX 78704", street: "1500 S Congress Ave", city: "Austin", state: "TX", zip: "78704" },
  { full: "2400 E Cesar Chavez St, Austin, TX 78702", street: "2400 E Cesar Chavez St", city: "Austin", state: "TX", zip: "78702" },
  { full: "4800 Mueller Blvd, Austin, TX 78723", street: "4800 Mueller Blvd", city: "Austin", state: "TX", zip: "78723" },
  { full: "383 Madison Ave, New York, NY 10179", street: "383 Madison Ave", city: "New York", state: "NY", zip: "10179" },
  { full: "325 E 35th St, New York, NY 10016", street: "325 E 35th St", city: "New York", state: "NY", zip: "10016" },
  { full: "215 E 24th St, New York, NY 10010", street: "215 E 24th St", city: "New York", state: "NY", zip: "10010" },
  { full: "333 E 34th St, New York, NY 10016", street: "333 E 34th St", city: "New York", state: "NY", zip: "10016" },
  { full: "123 N 7th St, Brooklyn, NY 11249", street: "123 N 7th St", city: "Brooklyn", state: "NY", zip: "11249" },
  { full: "400 W 46th St, New York, NY 10036", street: "400 W 46th St", city: "New York", state: "NY", zip: "10036" },
  { full: "229 E 7th St, New York, NY 10009", street: "229 E 7th St", city: "New York", state: "NY", zip: "10009" },
  { full: "340 E 34th St, New York, NY 10016", street: "340 E 34th St", city: "New York", state: "NY", zip: "10016" },
  { full: "1600 Amphitheatre Pkwy, Mountain View, CA 94043", street: "1600 Amphitheatre Pkwy", city: "Mountain View", state: "CA", zip: "94043" },
  { full: "1 Infinite Loop, Cupertino, CA 95014", street: "1 Infinite Loop", city: "Cupertino", state: "CA", zip: "95014" },
];

export default function AddressInput({
  label,
  value,
  onChange,
  placeholder = "Search for an address...",
  error,
  hint,
  className,
}: AddressInputProps) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<AddressResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (text: string) => {
    setQuery(text);
    onChange(text); // Update parent with raw text

    if (text.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    setIsOpen(true);

    // Simulate network delay
    setTimeout(() => {
      const filtered = MOCK_ADDRESSES.filter((addr) =>
        addr.full.toLowerCase().includes(text.toLowerCase())
      );
      setResults(filtered);
      setIsLoading(false);
    }, 300);
  };

  const handleSelect = (addr: AddressResult) => {
    setQuery(addr.full);
    setIsOpen(false);
    onChange(addr.full, addr);
  };

  const clear = () => {
    setQuery("");
    onChange("");
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div className={cn("relative w-full", className)} ref={wrapperRef}>
      <div className="relative">
        <Input
          label={label}
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder={placeholder}
          error={error}
          hint={hint}
          className="pr-10"
          onFocus={() => query.length >= 2 && setIsOpen(true)}
        />
        <div className="absolute right-3 top-[34px] flex items-center gap-1">
          {isLoading ? (
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
          ) : query ? (
            <button onClick={clear} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
              <X className="w-4 h-4 text-gray-400" />
            </button>
          ) : (
            <Search className="w-4 h-4 text-gray-400" />
          )}
        </div>
      </div>

      {isOpen && (results.length > 0 || isLoading) && (
        <div className="absolute z-50 w-full mt-1 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
          {isLoading ? (
            <div className="p-4 text-center">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin mx-auto mb-2" />
              <p className="text-xs text-gray-500">Searching...</p>
            </div>
          ) : (
            <div className="max-h-60 overflow-y-auto">
              {results.map((addr, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelect(addr)}
                  className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
                >
                  <div className="mt-0.5 w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-gray-900 leading-tight">
                      {addr.street}
                    </span>
                    <span className="text-xs text-gray-500">
                      {addr.city}, {addr.state} {addr.zip}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
          {!isLoading && results.length === 0 && (
            <div className="p-4 text-center text-sm text-gray-500">
              No results found for &quot;{query}&quot;
            </div>
          )}
          <div className="bg-gray-50 px-4 py-2 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">
              Suggestions
            </span>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-gray-400">Powered by</span>
              <span className="text-[10px] font-bold text-gray-500">SwitchSearch™</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
