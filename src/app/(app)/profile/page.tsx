"use client";
import { useState } from "react";
import {
  ArrowLeftRight, Edit2, Calendar, Briefcase, AtSign, ExternalLink,
  Home, Navigation, MapPin,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useListingsStore } from "@/store/useListingsStore";
import Avatar from "@/components/ui/Avatar";
import TrustBadge from "@/components/trust/TrustBadge";
import ListingCard from "@/components/listings/ListingCard";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import { formatDate, TOP_CITIES } from "@/lib/utils";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { MoveReason, MoveTerm } from "@/types";

const MOVE_REASON_LABELS: Record<MoveReason, string> = {
  internship: "Internship",
  coop: "Co-op",
  study_abroad: "Study Abroad",
  student_housing: "Student Housing",
  other: "Other",
};

const TERM_LABELS: Record<MoveTerm, string> = {
  summer: "Summer",
  fall: "Fall",
  spring: "Spring",
  academic_year: "Academic Year",
  month_by_month: "Month-by-Month",
  custom: "Custom",
};

export default function ProfilePage() {
  const { currentUser, updateProfile } = useAuthStore();
  const { listings } = useListingsStore();
  const [editing, setEditing] = useState(false);

  const [displayName, setDisplayName] = useState(currentUser?.displayName ?? "");
  const [bio, setBio] = useState(currentUser?.bio ?? "");
  const [homeCity, setHomeCity] = useState(currentUser?.homeCity ?? "");
  const [targetCity, setTargetCity] = useState(currentUser?.targetCity ?? "");
  const [currentAddress, setCurrentAddress] = useState(currentUser?.currentAddress ?? "");
  const [destinationAddress, setDestinationAddress] = useState(currentUser?.destinationAddress ?? "");
  const [moveReason, setMoveReason] = useState<MoveReason | "">(currentUser?.moveReason ?? "");
  const [term, setTerm] = useState<MoveTerm | "">(currentUser?.term ?? "");
  const [availableFrom, setAvailableFrom] = useState(currentUser?.availableFrom ?? "");
  const [availableTo, setAvailableTo] = useState(currentUser?.availableTo ?? "");
  const [subleaseFrom, setSubleaseFrom] = useState(currentUser?.subleaseFrom ?? "");
  const [subleaseTo, setSubleaseTo] = useState(currentUser?.subleaseTo ?? "");
  const [destinationOrg, setDestinationOrg] = useState(currentUser?.destinationOrg ?? "");
  const [destinationRole, setDestinationRole] = useState(currentUser?.destinationRole ?? "");
  const [instagram, setInstagram] = useState(currentUser?.instagram ?? "");
  const [linkedin, setLinkedin] = useState(currentUser?.linkedin ?? "");

  if (!currentUser) return null;

  const myListings = listings.filter((l) => l.ownerId === currentUser.id);

  const handleSave = () => {
    updateProfile({
      displayName, bio, homeCity, targetCity,
      currentAddress: currentAddress || undefined,
      destinationAddress: destinationAddress || undefined,
      moveReason: moveReason || undefined,
      term: term || undefined,
      availableFrom, availableTo,
      subleaseFrom: subleaseFrom || undefined,
      subleaseTo: subleaseTo || undefined,
      destinationOrg: destinationOrg || undefined,
      destinationRole: destinationRole || undefined,
      instagram: instagram || undefined,
      linkedin: linkedin || undefined,
    });
    setEditing(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <Avatar name={currentUser.displayName} src={currentUser.avatarBase64} size="xl" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">{currentUser.displayName}</h1>
              <TrustBadge verification={currentUser.verification} />
              <div className="flex items-center gap-1 mt-2 text-sm text-gray-500">
                <ArrowLeftRight className="w-3.5 h-3.5 text-blue-500" />
                {currentUser.homeCity} → {currentUser.targetCity}
              </div>
              {currentUser.moveReason && (
                <span className="inline-block mt-1 text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full">
                  {MOVE_REASON_LABELS[currentUser.moveReason]}
                  {currentUser.term ? ` · ${TERM_LABELS[currentUser.term]}` : ""}
                </span>
              )}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setEditing(!editing)}>
            <Edit2 className="w-3.5 h-3.5" />
            {editing ? "Cancel" : "Edit"}
          </Button>
        </div>

        {/* Destination card */}
        {!editing && (currentUser.destinationOrg || currentUser.destinationAddress) && (
          <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 mb-4">
            <Briefcase className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              {currentUser.destinationOrg && (
                <p className="text-sm font-semibold text-blue-900">{currentUser.destinationOrg}</p>
              )}
              {currentUser.destinationRole && (
                <p className="text-xs text-blue-700">{currentUser.destinationRole}</p>
              )}
              {currentUser.destinationAddress && (
                <p className="text-xs text-blue-600 mt-0.5 flex items-center gap-1">
                  <Navigation className="w-3 h-3" />
                  {currentUser.destinationAddress}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Date ranges */}
        {!editing && (currentUser.availableFrom || currentUser.subleaseFrom) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {currentUser.subleaseFrom && (
              <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                <p className="text-xs font-semibold text-gray-500 mb-0.5 flex items-center gap-1">
                  <Home className="w-3 h-3" /> My Place Available
                </p>
                <p className="text-sm font-medium text-gray-900">
                  {formatDate(currentUser.subleaseFrom)} – {formatDate(currentUser.subleaseTo ?? "")}
                </p>
              </div>
            )}
            {currentUser.availableFrom && (
              <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                <p className="text-xs font-semibold text-gray-500 mb-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> I Need Housing
                </p>
                <p className="text-sm font-medium text-gray-900">
                  {formatDate(currentUser.availableFrom)} – {formatDate(currentUser.availableTo)}
                </p>
              </div>
            )}
          </div>
        )}

        {editing ? (
          <div className="space-y-5 pt-4 border-t border-gray-100">
            <Input label="Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            <Textarea label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} />

            {/* Cities */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Home City</label>
                <select value={homeCity} onChange={(e) => setHomeCity(e.target.value)} className="rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {TOP_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Target City</label>
                <select value={targetCity} onChange={(e) => setTargetCity(e.target.value)} className="rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {TOP_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {/* Addresses */}
            <Input
              label="Current Apartment Address"
              value={currentAddress}
              onChange={(e) => setCurrentAddress(e.target.value)}
              placeholder="e.g., 2100 Nueces St, Austin TX 78705"
            />
            <Input
              label="Destination Workplace / Campus Address"
              value={destinationAddress}
              onChange={(e) => setDestinationAddress(e.target.value)}
              placeholder="e.g., 1600 Amphitheatre Pkwy, Mountain View CA"
            />

            {/* Move reason + term */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Move Reason</label>
                <select value={moveReason} onChange={(e) => setMoveReason(e.target.value as MoveReason)} className="rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select</option>
                  <option value="internship">Internship</option>
                  <option value="coop">Co-op</option>
                  <option value="study_abroad">Study Abroad</option>
                  <option value="student_housing">Student Housing</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Term</label>
                <select value={term} onChange={(e) => setTerm(e.target.value as MoveTerm)} className="rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select</option>
                  <option value="summer">Summer</option>
                  <option value="fall">Fall</option>
                  <option value="spring">Spring</option>
                  <option value="academic_year">Academic Year</option>
                  <option value="month_by_month">Month-by-Month</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>

            {/* Sublease dates */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-gray-500" /> My Place Available to Sublease
              </p>
              <div className="grid grid-cols-2 gap-3">
                <Input label="From" type="date" value={subleaseFrom} onChange={(e) => setSubleaseFrom(e.target.value)} />
                <Input label="Until" type="date" value={subleaseTo} onChange={(e) => setSubleaseTo(e.target.value)} />
              </div>
            </div>

            {/* Need housing dates */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-500" /> I Need Housing At Destination
              </p>
              <div className="grid grid-cols-2 gap-3">
                <Input label="From" type="date" value={availableFrom} onChange={(e) => setAvailableFrom(e.target.value)} />
                <Input label="Until" type="date" value={availableTo} onChange={(e) => setAvailableTo(e.target.value)} />
              </div>
            </div>

            {/* Destination org */}
            <div className="grid grid-cols-2 gap-4">
              <Input label="Company or School" value={destinationOrg} onChange={(e) => setDestinationOrg(e.target.value)} placeholder="e.g., Google, UT Austin" />
              <Input label="Role or Program" value={destinationRole} onChange={(e) => setDestinationRole(e.target.value)} placeholder="e.g., SWE Intern, MBA" />
            </div>

            {/* Social */}
            <div className="grid grid-cols-2 gap-4">
              <Input label="Instagram" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@handle" />
              <Input label="LinkedIn URL" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="linkedin.com/in/..." />
            </div>

            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        ) : (
          <div className="pt-4 border-t border-gray-100 space-y-3">
            {currentUser.bio && (
              <p className="text-sm text-gray-600 leading-relaxed">{currentUser.bio}</p>
            )}
            <div className="flex gap-3 flex-wrap">
              {currentUser.instagram && (
                <a href={`https://instagram.com/${currentUser.instagram.replace("@", "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-pink-600 hover:underline">
                  <AtSign className="w-3.5 h-3.5" /> {currentUser.instagram}
                </a>
              )}
              {currentUser.linkedin && (
                <a href={currentUser.linkedin.startsWith("http") ? currentUser.linkedin : `https://${currentUser.linkedin}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
                  <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* My Listings */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">My Listings</h2>
          <Link href="/listings/new">
            <Button variant="secondary" size="sm"><PlusCircle className="w-4 h-4" /> Add</Button>
          </Link>
        </div>
        {myListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {myListings.map((l) => <ListingCard key={l.id} listing={l} owner={currentUser} />)}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-400">
            No listings yet. <Link href="/listings/new" className="text-blue-600 hover:underline">List your space</Link>
          </div>
        )}
      </section>
    </div>
  );
}
