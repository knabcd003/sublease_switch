"use client";
import { use } from "react";
import { ArrowLeft, Users, Briefcase, ArrowLeftRight, Calendar, Building2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getUsers } from "@/lib/storage/users";
import { useAuthStore } from "@/store/useAuthStore";
import Avatar from "@/components/ui/Avatar";
import TrustBadge from "@/components/trust/TrustBadge";
import { formatDate } from "@/lib/utils";
import { User } from "@/types";

export default function PeopleInCityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: encodedCity } = use(params);
  const city = decodeURIComponent(encodedCity);
  const { currentUser } = useAuthStore();

  const allUsers = getUsers();
  const goingToCity = allUsers.filter(
    (u) => u.targetCity?.toLowerCase() === city.toLowerCase() && u.isActive
  );
  const leavingCity = allUsers.filter(
    (u) =>
      u.homeCity?.toLowerCase() === city.toLowerCase() &&
      u.isActive &&
      u.targetCity?.toLowerCase() !== city.toLowerCase()
  );

  // Group by org for intern cluster view
  const orgClusters = goingToCity.reduce<Record<string, User[]>>((acc, u) => {
    if (u.destinationOrg) {
      acc[u.destinationOrg] = [...(acc[u.destinationOrg] ?? []), u];
    }
    return acc;
  }, {});
  const sortedOrgs = Object.entries(orgClusters).sort((a, b) => b[1].length - a[1].length);
  const noOrgUsers = goingToCity.filter((u) => !u.destinationOrg);

  const router = useRouter();

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-8">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-xl text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-500" />
            {city} Community
          </h1>
          <p className="text-sm text-gray-500">
            {goingToCity.length} heading to {city} · {leavingCity.length} leaving
          </p>
        </div>
      </div>

      {/* Intern / Student Clusters */}
      {sortedOrgs.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-500" />
            Companies & Schools Going to {city}
          </h2>
          <p className="text-sm text-gray-500 mb-4">Find your fellow interns and classmates — housing is better when you know your neighbors.</p>
          <div className="space-y-3">
            {sortedOrgs.map(([org, users]) => (
              <div key={org} className="bg-white rounded-2xl border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center">
                      <Briefcase className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{org}</p>
                      <p className="text-xs text-gray-500">{users.length} {users.length === 1 ? "person" : "people"} going to {city}</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {users.map((u) => (
                    <Link
                      key={u.id}
                      href={`/profile/${u.id}`}
                      className="flex items-center gap-2 bg-gray-50 hover:bg-blue-50 rounded-xl px-3 py-2 transition-colors"
                    >
                      <Avatar name={u.displayName} src={u.avatarBase64} size="sm" />
                      <div>
                        <p className="text-xs font-medium text-gray-900">{u.displayName}</p>
                        {u.destinationRole && (
                          <p className="text-xs text-gray-500">{u.destinationRole}</p>
                        )}
                        {u.id === currentUser?.id && (
                          <span className="text-xs text-blue-500 font-medium">you</span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Everyone going to this city */}
      {goingToCity.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">
            Heading to {city} <span className="text-gray-400 font-normal text-base">({goingToCity.length})</span>
          </h2>
          <p className="text-sm text-gray-500 mb-4">These people need housing in {city} — and may have a place back home to swap.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {goingToCity.map((u) => (
              <UserCard key={u.id} user={u} isMe={currentUser?.id === u.id} />
            ))}
          </div>
        </section>
      )}

      {/* Leaving this city */}
      {leavingCity.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">
            Leaving {city} <span className="text-gray-400 font-normal text-base">({leavingCity.length})</span>
          </h2>
          <p className="text-sm text-gray-500 mb-4">Local residents heading elsewhere — they may have a {city} place available to sublease.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {leavingCity.map((u) => (
              <UserCard key={u.id} user={u} isMe={currentUser?.id === u.id} />
            ))}
          </div>
        </section>
      )}

      {goingToCity.length === 0 && leavingCity.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No one in {city} yet</p>
          <p className="text-sm mt-1">Be the first to set this as your destination!</p>
        </div>
      )}
    </div>
  );
}

function UserCard({ user, isMe }: { user: User; isMe: boolean }) {
  return (
    <Link
      href={`/profile/${user.id}`}
      className="flex items-start gap-3 bg-white rounded-2xl border border-gray-200 p-4 hover:border-blue-300 hover:shadow-sm transition-all"
    >
      <Avatar name={user.displayName} src={user.avatarBase64} size="lg" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-semibold text-gray-900 truncate">{user.displayName}</p>
          {isMe && <span className="text-xs text-blue-500 font-medium">(you)</span>}
        </div>
        <TrustBadge verification={user.verification} size="sm" />

        {(user.destinationOrg || user.destinationRole) && (
          <div className="flex items-center gap-1 mt-1.5 text-xs text-blue-700">
            <Briefcase className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">
              {user.destinationOrg}{user.destinationRole ? ` · ${user.destinationRole}` : ""}
            </span>
          </div>
        )}

        <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
          <ArrowLeftRight className="w-3 h-3 flex-shrink-0" />
          <span>{user.homeCity} → {user.targetCity}</span>
        </div>

        {(user.subleaseFrom || user.availableFrom) && (
          <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
            <Calendar className="w-3 h-3 flex-shrink-0" />
            <span>
              {formatDate(user.subleaseFrom || user.availableFrom)} – {formatDate(user.subleaseTo || user.availableTo)}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
