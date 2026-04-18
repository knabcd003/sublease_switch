"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, User, MessageSquare, ArrowLeftRight, Home, PlusCircle, Users, Compass } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useMessagesStore } from "@/store/useMessagesStore";
import Avatar from "@/components/ui/Avatar";

export default function Navbar() {
  const { currentUser, logout } = useAuthStore();
  const { conversations } = useMessagesStore();
  const router = useRouter();

  const unreadCount = conversations
    .filter((c) => currentUser && c.participantIds.includes(currentUser.id))
    .reduce(
      (sum, c) =>
        sum +
        c.messages.filter(
          (m) => m.senderId !== currentUser?.id && !m.readAt
        ).length,
      0
    );

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 h-16 bg-white border-b border-gray-200 flex items-center px-4 md:px-6">
      <div className="flex items-center gap-2 flex-shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center">
            <ArrowLeftRight className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-lg hidden sm:block">
            Sublease<span className="text-blue-600">Switch</span>
          </span>
        </Link>
      </div>

      {/* Desktop nav links */}
      <div className="hidden md:flex items-center gap-1 ml-8">
        <NavLink href="/dashboard" icon={<Home className="w-4 h-4" />} label="Dashboard" />
        <NavLink href="/listings" icon={<PlusCircle className="w-4 h-4" />} label="Browse" />
        <NavLink href="/swaps" icon={<ArrowLeftRight className="w-4 h-4" />} label="Swaps" />
        <NavLink
          href="/discover"
          icon={<Compass className="w-4 h-4" />}
          label="Discover"
        />
        <NavLink
          href="/messages"
          icon={<MessageSquare className="w-4 h-4" />}
          label="Messages"
          badge={unreadCount}
        />
      </div>

      <div className="ml-auto flex items-center gap-3">
        <Link
          href="/listings/new"
          className="hidden sm:flex items-center gap-1.5 bg-blue-600 text-white text-sm font-medium px-3 py-1.5 rounded-xl hover:bg-blue-700 transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          List Your Space
        </Link>

        {currentUser && (
          <div className="flex items-center gap-2">
            <Link href="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Avatar name={currentUser.displayName} src={currentUser.avatarBase64} size="sm" />
            </Link>
            <button
              onClick={handleLogout}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

function NavLink({
  href,
  icon,
  label,
  badge,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className="relative flex items-center gap-1.5 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-xl transition-colors"
    >
      {icon}
      {label}
      {badge && badge > 0 ? (
        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center leading-none">
          {badge > 9 ? "9+" : badge}
        </span>
      ) : null}
    </Link>
  );
}
