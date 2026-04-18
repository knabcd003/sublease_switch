"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";

export default function PeopleRedirectPage() {
  const { currentUser } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const city = currentUser?.targetCity ?? "Austin";
    router.replace(`/people/${encodeURIComponent(city)}`);
  }, [currentUser]);

  return null;
}
