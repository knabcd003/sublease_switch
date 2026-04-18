"use client";
import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useSocialStore } from "@/store/useSocialStore";
import { useListingsStore } from "@/store/useListingsStore";
import { getUsers } from "@/lib/storage/users";
import { User, RoommateGroup } from "@/types";
import DiscoverMap from "@/components/social/DiscoverMap";
import RoommateGroupCard from "@/components/social/RoommateGroupCard";
import Avatar from "@/components/ui/Avatar";
import { ArrowLeftRight, Users, GraduationCap, Briefcase, MapPin, Sparkles } from "lucide-react";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default function DiscoverPage() {
  const { currentUser } = useAuthStore();
  const { groups, hydrate, joinGroup } = useSocialStore();
  const { listings } = useListingsStore();
  const [peers, setPeers] = useState<User[]>([]);

  useEffect(() => {
    hydrate();
    const allUsers = getUsers();
    if (currentUser) {
      // Find peers going to same place or from same school
      const related = allUsers.filter(u => 
        u.id !== currentUser.id && 
        (u.destinationOrg === currentUser.destinationOrg || u.school === currentUser.school)
      );
      setPeers(related);
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const schoolPeers = peers.filter(p => p.school === currentUser.school);
  const workPeers = peers.filter(p => p.destinationOrg === currentUser.destinationOrg);
  const relevantGroups = groups.filter(g => g.targetCity === currentUser.targetCity);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-black text-gray-900 tracking-tight">
          Discovery Hub
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl">
          Connect with the <span className="text-blue-600 font-bold">{currentUser.destinationOrg}</span> and <span className="text-blue-600 font-bold">{currentUser.school}</span> communities in {currentUser.targetCity}.
        </p>
      </div>

      {/* Hero Map Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <MapPin className="w-7 h-7 text-blue-600" />
            Live Community Map
          </h2>
          <div className="hidden md:flex items-center gap-4 bg-white px-4 py-2 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
              <span className="text-xs font-bold text-gray-500 uppercase">Live Connections</span>
            </div>
          </div>
        </div>
        
        <DiscoverMap 
          currentUser={currentUser}
          peers={peers}
          listings={listings}
          groups={groups}
        />
      </section>

      {/* Main Grid: Peers & Groups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* Left Col: Peer Lists */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Work Peers */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Briefcase className="w-6 h-6 text-blue-600" />
                Fellow {currentUser.destinationOrg} Interns
              </h3>
              <span className="text-xs font-bold text-blue-600">{workPeers.length} found</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {workPeers.map(p => (
                <div key={p.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 hover:border-blue-200 transition-colors">
                  <Avatar name={p.displayName} src={p.avatarBase64} size="lg" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 truncate">{p.displayName}</p>
                    <p className="text-xs text-gray-500 truncate">{p.school}</p>
                    <p className="text-[10px] text-blue-600 font-bold mt-1 uppercase tracking-wider">{p.destinationRole}</p>
                  </div>
                  <button className="text-blue-600 p-2 hover:bg-blue-50 rounded-xl transition-colors">
                    <ArrowLeftRight className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Roommate Groups */}
          <section className="space-y-6">
             <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-purple-600" />
                Active Roommate Groups
              </h3>
              <Button size="sm" variant="secondary" className="rounded-xl">Create Group</Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {relevantGroups.map(g => (
                <RoommateGroupCard key={g.id} group={g} onJoin={() => joinGroup(g.id, currentUser.id)} />
              ))}
            </div>
          </section>
        </div>

        {/* Right Col: School Context */}
        <div className="space-y-8">
          <section className="bg-blue-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
            <GraduationCap className="absolute -bottom-4 -right-4 w-32 h-32 opacity-10" />
            <h3 className="text-xl font-black mb-1">{currentUser.school}</h3>
            <p className="text-sm text-blue-100 mb-6 font-medium">Longhorns heading to {currentUser.targetCity}</p>
            
            <div className="space-y-4">
              {schoolPeers.slice(0, 5).map(p => (
                <div key={p.id} className="flex items-center gap-3 bg-white/10 p-2 rounded-2xl backdrop-blur-sm border border-white/10">
                  <Avatar name={p.displayName} size="sm" className="ring-2 ring-white/20" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate">{p.displayName}</p>
                    <p className="text-[10px] text-blue-200 mt-0.5">{p.destinationOrg}</p>
                  </div>
                </div>
              ))}
              <Link href="/people" className="block text-center text-xs font-bold text-white hover:underline mt-4">
                View all {schoolPeers.length} school peers
              </Link>
            </div>
          </section>

          <section className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-gray-400" />
              Quick Stats
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">JPMC Interns</span>
                <span className="font-bold text-gray-900">{workPeers.length}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">UT Austin Peers</span>
                <span className="font-bold text-gray-900">{schoolPeers.length}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">Active Groups</span>
                <span className="font-bold text-gray-900">{relevantGroups.length}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
