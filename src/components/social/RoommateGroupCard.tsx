"use client";
import React from "react";
import { Users, GraduationCap, Briefcase, MapPin, DollarSign, MessageSquare } from "lucide-react";
import { RoommateGroup } from "@/types";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";

interface RoommateGroupCardProps {
  group: RoommateGroup;
  onJoin?: () => void;
}

export default function RoommateGroupCard({ group, onJoin }: RoommateGroupCardProps) {
  return (
    <div className="bg-white rounded-3xl border border-gray-200 p-6 hover:shadow-xl hover:shadow-blue-900/5 transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-1.5 overflow-hidden">
          {/* Group Avatars Stack */}
          <div className="flex -space-x-2">
            {group.memberIds.slice(0, 3).map((_, i) => (
              <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center">
                <Avatar name={`Member ${i}`} size="md" />
              </div>
            ))}
            {group.memberIds.length > 3 && (
              <div className="w-10 h-10 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600">
                +{group.memberIds.length - 3}
              </div>
            )}
          </div>
        </div>
        <div className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
          {group.lookingForCount} Slots Open
        </div>
      </div>

      <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
        {group.name}
      </h3>
      
      <div className="flex flex-wrap gap-y-2 gap-x-4 mb-4">
        {group.school && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <GraduationCap className="w-3.5 h-3.5" />
            {group.school}
          </div>
        )}
        {group.destinationOrg && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Briefcase className="w-3.5 h-3.5" />
            {group.destinationOrg} Interns
          </div>
        )}
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <MapPin className="w-3.5 h-3.5" />
          {group.targetCity}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-green-600 font-semibold">
          <DollarSign className="w-3.5 h-3.5" />
          Max ${group.budgetPerPerson}/pp
        </div>
      </div>

      <p className="text-sm text-gray-500 line-clamp-2 mb-6">
        {group.description}
      </p>

      <Button className="w-full text-sm font-bold rounded-2xl bg-gray-900 hover:bg-black" onClick={onJoin}>
        <MessageSquare className="w-4 h-4 mr-2" /> Join Group Chat
      </Button>
    </div>
  );
}
