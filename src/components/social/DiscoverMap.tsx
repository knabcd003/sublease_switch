"use client";
import React, { useState } from "react";
import { MapPin, Users, Home, Building2, Search, Filter, Info, GraduationCap, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import Avatar from "@/components/ui/Avatar";
import { User, Listing, RoommateGroup } from "@/types";

interface MapMarker {
  id: string;
  type: "peer" | "listing" | "group";
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage
  label: string;
  data: any;
}

interface DiscoverMapProps {
  currentUser: User;
  peers: User[];
  listings: Listing[];
  groups: RoommateGroup[];
}

export default function DiscoverMap({ currentUser, peers, listings, groups }: DiscoverMapProps) {
  const [activeFilter, setActiveFilter] = useState<"all" | "school" | "work" | "groups" | "listings">("all");
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);

  // High-fidelity markers for the JPMC/UT Austin Cluster in NYC
  const markers: MapMarker[] = ([
    // --- 4x4 GROUP CLUSTER — NYU / West Village (the 3-person squad) ---
    { id: "jordan1",  type: "peer", x: 38, y: 66, label: "Jordan W. (4x4 Group)",  data: peers.find(p => p.id === "seed-user-B1") },
    { id: "elena1",   type: "peer", x: 44, y: 70, label: "Elena R. (4x4 Group)",   data: peers.find(p => p.id === "seed-user-J2") },
    { id: "marcus_t", type: "peer", x: 41, y: 75, label: "Marcus T. (4x4 Group)",  data: peers.find(p => p.id === "seed-user-J3") },
    { id: "group4x4", type: "group", x: 34, y: 71, label: "4x4 Squad — 1 Spot Left!", data: groups.find(g => g.id === "seed-group-1") },

    // --- NYU / West Village listings & swaps ---
    { id: "sid1",     type: "peer",    x: 32, y: 79, label: "Siddharth V. (Swap)",   data: peers.find(p => p.id === "seed-user-S1") },
    { id: "chloe1",   type: "peer",    x: 27, y: 83, label: "Chloe Z. (NYU Swap)",   data: peers.find(p => p.id === "seed-user-N1") },
    { id: "list_nyu", type: "listing", x: 36, y: 78, label: "West Village Studio",   data: listings.find(l => l.id === "seed-listing-S1") },
    { id: "list_ev",  type: "listing", x: 50, y: 85, label: "East Village 1BR",      data: listings.find(l => l.id === "seed-listing-N1") },

    // --- Midtown / Kips Bay / Murray Hill (solo JPMC hunters) ---
    { id: "sashank1", type: "peer",    x: 57, y: 48, label: "Sashank P. (JPMC)",    data: peers.find(p => p.id === "seed-user-J4") },
    { id: "aisha1",   type: "peer",    x: 53, y: 43, label: "Aisha K. (JPMC)",      data: peers.find(p => p.id === "seed-user-P1") },
    { id: "dev1",     type: "peer",    x: 62, y: 40, label: "Dev N. (JPMC Quant)",  data: peers.find(p => p.id === "seed-user-P2") },
    { id: "tara1",    type: "peer",    x: 67, y: 35, label: "Tara S. (JPMC)",       data: peers.find(p => p.id === "seed-user-P3") },
    { id: "kunal1",   type: "peer",    x: 72, y: 30, label: "Kunal S. (Goldman)",   data: peers.find(p => p.id === "seed-user-J1") },
    { id: "m4",       type: "listing", x: 60, y: 44, label: "Murray Hill Studio",   data: listings.find(l => l.id === "seed-listing-A1") },
    { id: "list_gram",type: "listing", x: 55, y: 58, label: "Gramercy 1BR",         data: listings.find(l => l.id === "seed-listing-K1") },

    // --- Uptown solo ---
    { id: "m1",  type: "peer", x: 50, y: 22, label: "Jamie L.", data: peers.find(p => p.id === "seed-user-A1") },
  ] as MapMarker[]).filter(m => {
    if (!m.data) return false;
    if (activeFilter === "all") return true;
    if (activeFilter === "school") return m.type === "peer" && (m.data as User).school === currentUser.school;
    if (activeFilter === "work") return m.type === "peer" && (m.data as User).destinationOrg === currentUser.destinationOrg;
    if (activeFilter === "groups") return m.type === "group";
    if (activeFilter === "listings") return m.type === "listing";
    return true;
  });

  return (
    <div className="relative w-full h-[650px] bg-[#f8fafc] rounded-[40px] overflow-hidden border border-gray-200 shadow-2xl transition-all duration-500">
      {/* High-Fidelity Backdrop */}
      <div 
        className="absolute inset-0 saturate-[0.8] brightness-[1.02] opacity-80"
        style={{ 
          backgroundImage: `url('/nyc_map.png')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      {/* Interactive Overlay Layer */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/10 pointer-events-none" />

      {/* Search Overlay */}
      <div className="absolute top-6 left-6 z-10 w-72">
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/50 p-1.5 flex items-center transition-all focus-within:ring-2 focus-within:ring-blue-500/50">
          <div className="pl-3 pr-2">
            <Search className="w-4 h-4 text-gray-400" />
          </div>
          <input 
            type="text" 
            placeholder="Search NYC neighborhoods..." 
            className="w-full py-2.5 text-sm bg-transparent border-none focus:outline-none pr-3 placeholder:text-gray-400 font-medium"
          />
        </div>
      </div>

      {/* Filter Overlay */}
      <div className="absolute top-6 right-6 z-10 flex flex-col gap-2.5">
        {[
          { id: "all", label: "All nearby", icon: Info },
          { id: "school", label: "My School", icon: GraduationCap },
          { id: "work", label: "Same Work", icon: Briefcase },
          { id: "groups", label: "Groups", icon: Users },
          { id: "listings", label: "Listings", icon: Home },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => {
              setActiveFilter(f.id as any);
              setSelectedMarker(null);
            }}
            className={cn(
              "flex items-center gap-2.5 px-5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-wider shadow-xl transition-all duration-300 active:scale-95",
              activeFilter === f.id 
                ? "bg-blue-600 text-white translate-x-[-8px] shadow-blue-500/30 ring-2 ring-blue-400/20" 
                : "bg-white/90 backdrop-blur-md text-gray-700 hover:bg-white hover:translate-x-[-4px] border border-white"
            )}
          >
            <f.icon className="w-4 h-4" />
            {f.label}
          </button>
        ))}
      </div>

      {/* Markers Container */}
      <div className="absolute inset-0">
        {markers.map((marker) => (
          <button
            key={marker.id}
            onClick={() => setSelectedMarker(marker)}
            className={cn(
              "absolute z-20 group transition-all duration-500 animate-in zoom-in-50 fade-in select-none",
              selectedMarker?.id === marker.id && "z-30 scale-125"
            )}
            style={{ 
              left: `${marker.x}%`, 
              top: `${marker.y}%`,
              transform: 'translate(-50%, -50%)' 
            }}
          >
            <div className="relative">
              {/* Pulse Effect */}
              <div className={cn(
                "absolute inset-0 rounded-full animate-ping opacity-25",
                marker.type === "peer" ? "bg-blue-400" : 
                marker.type === "group" ? "bg-purple-400" : "bg-emerald-400"
              )} style={{ animationDuration: '3s' }} />
              
              {/* Actual Marker */}
              <div className={cn(
                "relative flex items-center justify-center w-12 h-12 rounded-full shadow-2xl border-4 transition-all duration-300",
                selectedMarker?.id === marker.id ? "border-white border-8 scale-110" : "border-white ring-1 ring-black/5",
                marker.type === "peer" ? "bg-blue-600" : 
                marker.type === "group" ? "bg-purple-600" : "bg-emerald-600"
              )}>
                {marker.type === "peer" ? (
                  marker.data.avatarBase64 ? (
                    <img src={marker.data.avatarBase64} className="w-full h-full rounded-full object-cover" alt="" />
                  ) : (
                    <div className="text-white font-bold text-sm">{marker.data.displayName[0]}</div>
                  )
                ) : (
                  marker.type === "group" ? <Users className="w-6 h-6 text-white" /> :
                  <Home className="w-6 h-6 text-white" />
                )}
                
                {/* Visual Connector Line (Only when selected) */}
                {selectedMarker?.id === marker.id && (
                  <div className="absolute top-full left-1/2 w-0.5 h-16 bg-gradient-to-b from-white to-transparent -translate-x-1/2" />
                )}
              </div>

              {/* Label (Floating) */}
              <div className={cn(
                "absolute top-full mt-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gray-900/90 backdrop-blur-sm text-white text-[10px] font-black uppercase tracking-tighter rounded-lg shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none",
                selectedMarker?.id === marker.id && "opacity-100"
              )}>
                {marker.label}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Selection Drawer/Card (Glassmorphism) */}
      {selectedMarker && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl z-40 animate-in slide-in-from-bottom-10 duration-500">
          <div className="bg-white/95 backdrop-blur-2xl rounded-[32px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] border border-white p-6 flex items-center gap-6 relative overflow-hidden group">
            {/* Background Accent */}
            <div className={cn(
              "absolute top-0 right-0 w-64 h-64 -translate-y-1/2 translate-x-1/2 opacity-5 blur-3xl pointer-events-none",
              selectedMarker.type === "peer" ? "bg-blue-600" : 
              selectedMarker.type === "group" ? "bg-purple-600" : "bg-emerald-600"
            )} />

            <button 
              onClick={() => setSelectedMarker(null)}
              className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center bg-gray-100 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-full transition-all"
            >
              <Search className="w-4 h-4 rotate-45" />
            </button>

            {selectedMarker.type === "peer" && (
              <>
                <div className="w-20 h-20 rounded-3xl bg-blue-100 shadow-inner flex items-center justify-center shrink-0 overflow-hidden ring-4 ring-blue-50">
                  <Avatar name={selectedMarker.data.displayName} src={selectedMarker.data.avatarBase64} size="xl" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">{selectedMarker.data.displayName}</h3>
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <div className="flex items-center gap-3 mt-1.5 min-w-0">
                    <span className="text-[10px] font-black uppercase tracking-widest bg-blue-600 text-white px-2.5 py-1 rounded-lg">
                      {selectedMarker.data.destinationOrg}
                    </span>
                    <span className="text-xs font-bold text-gray-400 truncate max-w-[150px]">{selectedMarker.data.school}</span>
                  </div>
                  <div className="flex gap-3 mt-5">
                    <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-black uppercase tracking-wider py-3.5 rounded-2xl shadow-lg shadow-blue-500/20 transition-all active:scale-95">
                      Send Invite
                    </button>
                    <button className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 text-[11px] font-black uppercase tracking-wider py-3.5 rounded-2xl transition-all">
                      View Flow
                    </button>
                  </div>
                </div>
              </>
            )}

            {selectedMarker.type === "listing" && (
              <>
                <div className="w-32 h-24 rounded-[28px] bg-gray-100 shrink-0 overflow-hidden shadow-2xl ring-4 ring-white/50">
                  <img 
                    src={selectedMarker.data.imageUrls?.[0] || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400"} 
                    alt="Listing" 
                    className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight line-clamp-1">{selectedMarker.data.title}</h3>
                    <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 whitespace-nowrap">
                      {selectedMarker.data.bedroomCount} BD / {selectedMarker.data.bathroomCount} BA
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-lg font-black text-emerald-600">${selectedMarker.data.monthlyRent}</span>
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                      / month • {selectedMarker.data.squareFeet || 500} SQFT • {selectedMarker.data.neighborhoodTags?.[0] || "Midtown"}
                    </span>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black uppercase tracking-wider py-3.5 rounded-2xl shadow-lg shadow-emerald-500/20 transition-all active:scale-95">
                      Instant Swap
                    </button>
                    <button className="px-5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-2xl transition-all">
                      <Home className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}

            {selectedMarker.type === "group" && (
              <>
                <div className="w-20 h-20 rounded-3xl bg-purple-100 shadow-inner flex items-center justify-center shrink-0 ring-4 ring-purple-50">
                  <Users className="w-10 h-10 text-purple-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-black text-gray-900 tracking-tight">{selectedMarker.data.name}</h3>
                  <p className="text-xs font-bold text-gray-500 mt-2">
                    <span className="text-purple-600 font-extrabold">{selectedMarker.data.memberIds.length} ACTIVE PEERS</span> • NEED {selectedMarker.data.lookingForCount} MORE
                  </p>
                  <div className="flex gap-3 mt-5">
                    <button className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-black uppercase tracking-wider py-3.5 rounded-2xl shadow-xl shadow-purple-500/20 transition-all active:scale-95">
                      Join Group Chat
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Map Attribution Overlay */}
      <div className="absolute bottom-6 left-8 flex items-center gap-3 pointer-events-none opacity-40 hover:opacity-100 transition-opacity">
        <div className="flex flex-col">
          <span className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] leading-none">Perspective</span>
          <span className="text-[11px] font-bold text-gray-900 tracking-tight">NYC Midtown Live</span>
        </div>
        <div className="w-px h-6 bg-gray-300" />
        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Powered by SwitchEngine™</span>
      </div>
    </div>
  );
}
