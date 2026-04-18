"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, ArrowLeftRight, MessageSquare, User, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useMessagesStore } from "@/store/useMessagesStore";

const NAV_ITEMS = [
  { href: "/dashboard", icon: Home, label: "Home" },
  { href: "/listings", icon: Search, label: "Browse" },
  { href: "/swaps", icon: ArrowLeftRight, label: "Swaps" },
  { href: "/people", icon: Users, label: "People" },
  { href: "/messages", icon: MessageSquare, label: "Messages" },
];

export default function MobileNav() {
  const pathname = usePathname();
  const { currentUser } = useAuthStore();
  const { conversations } = useMessagesStore();

  const unreadCount = conversations
    .filter((c) => currentUser && c.participantIds.includes(currentUser.id))
    .reduce(
      (sum, c) =>
        sum + c.messages.filter((m) => m.senderId !== currentUser?.id && !m.readAt).length,
      0
    );

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white border-t border-gray-200">
      <div className="flex">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = pathname.startsWith(href);
          const isMessages = href === "/messages";
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-2 gap-1 text-xs relative",
                isActive ? "text-blue-600" : "text-gray-400"
              )}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {isMessages && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-blue-600 text-white text-[9px] rounded-full flex items-center justify-center leading-none">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </div>
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
