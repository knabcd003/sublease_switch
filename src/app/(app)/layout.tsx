import AuthGuard from "@/components/layout/AuthGuard";
import Navbar from "@/components/layout/Navbar";
import MobileNav from "@/components/layout/MobileNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="pt-16 pb-20 md:pb-6 min-h-screen">
          {children}
        </main>
        <MobileNav />
      </div>
    </AuthGuard>
  );
}
