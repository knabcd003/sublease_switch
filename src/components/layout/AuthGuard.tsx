"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { useListingsStore } from "@/store/useListingsStore";
import { useMessagesStore } from "@/store/useMessagesStore";
import { seedDemoData } from "@/lib/seed";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { hydrated, isVerified, isOnboarded, hydrate } = useAuthStore();
  const hydrateListings = useListingsStore((s) => s.hydrate);
  const hydrateMessages = useMessagesStore((s) => s.hydrate);
  const router = useRouter();

  useEffect(() => {
    seedDemoData();
    hydrate();
    hydrateListings();
    hydrateMessages();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!isVerified) {
      router.replace("/verify");
    } else if (!isOnboarded) {
      router.replace("/onboarding");
    }
  }, [hydrated, isVerified, isOnboarded]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isVerified || !isOnboarded) return null;

  return <>{children}</>;
}
