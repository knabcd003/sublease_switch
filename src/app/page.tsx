import Link from "next/link";
import { ArrowLeftRight, ShieldCheck, MessageSquare, Search, ArrowRight, Star } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center">
            <ArrowLeftRight className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-lg">
            Sublease<span className="text-blue-600">Switch</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/verify" className="text-sm text-gray-600 hover:text-gray-900 font-medium">
            Sign In
          </Link>
          <Link
            href="/verify"
            className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm px-4 py-2 rounded-full mb-6 border border-blue-200">
          <ShieldCheck className="w-4 h-4" />
          Verified university &amp; corporate members only
        </div>

        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
          The trusted way to
          <br />
          <span className="text-blue-600">swap your sublease.</span>
        </h1>

        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-8 leading-relaxed">
          Moving for a summer internship? Find someone heading the other way.
          Sublease Switch connects students and professionals for zero-friction, fraud-free lease swaps.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/verify"
            className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white text-base font-semibold px-8 py-4 rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
          >
            Find Your Swap <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/verify"
            className="inline-flex items-center justify-center gap-2 border border-gray-300 text-gray-700 text-base font-semibold px-8 py-4 rounded-2xl hover:bg-gray-50 transition-colors"
          >
            List Your Space
          </Link>
        </div>

        {/* Social proof */}
        <div className="flex items-center justify-center gap-2 mt-8 text-sm text-gray-400">
          <div className="flex -space-x-2">
            {["Alex", "Maya", "Jordan", "Priya"].map((name) => (
              <div
                key={name}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold"
              >
                {name[0]}
              </div>
            ))}
          </div>
          <span>Trusted by interns &amp; professionals at Google, MIT, Deloitte, and more</span>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">How it works</h2>
            <p className="text-gray-500">From verified to matched in under 10 minutes</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                icon: ShieldCheck,
                color: "bg-blue-100 text-blue-600",
                title: "Verify your identity",
                desc: "Sign in with your .edu email or LinkedIn. Your Trust Badge is displayed to all verified peers — no anonymous actors.",
              },
              {
                step: "2",
                icon: ArrowLeftRight,
                color: "bg-emerald-100 text-emerald-600",
                title: "Get matched",
                desc: "Enter your home city and destination. Our matching engine instantly surfaces users moving in the opposite direction with overlapping dates.",
              },
              {
                step: "3",
                icon: MessageSquare,
                color: "bg-purple-100 text-purple-600",
                title: "Coordinate directly",
                desc: "Message verified peers, align on terms, and finalize your swap. No middleman, no fees — just trust.",
              },
            ].map(({ step, icon: Icon, color, title, desc }) => (
              <div key={step} className="relative">
                <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="absolute top-0 right-0 text-6xl font-black text-gray-100 leading-none select-none">
                  {step}
                </span>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Sublease Switch */}
      <section className="py-20 max-w-5xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Built for trust, not traffic</h2>
          <p className="text-gray-500">Everything Facebook Marketplace and GroupMe are not</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: "Zero scam bots", desc: "Every user is verified through institutional identity. No anonymous posts, ever." },
            { title: "Fixed-term only", desc: "No permanent rentals cluttering your search. Every listing has a clear start and end date." },
            { title: "Swap-first design", desc: "The platform is built around bilateral matches — you swap your lease, not sell it." },
            { title: "Trust Badges", desc: "See exactly where each person went to school or works. Trust is visible by default." },
            { title: "Direct messaging", desc: "Coordinate directly with verified peers. No platform acting as landlord or broker." },
            { title: "Reporting system", desc: "Flag bad actors instantly. Our team reviews every report within 24 hours." },
          ].map(({ title, desc }) => (
            <div key={title} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-4 h-4 text-blue-500" />
                <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
              </div>
              <p className="text-sm text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to find your swap?
          </h2>
          <p className="text-blue-200 text-lg mb-8">
            Join verified students and professionals already using Sublease Switch.
          </p>
          <Link
            href="/verify"
            className="inline-flex items-center gap-2 bg-white text-blue-600 font-semibold text-base px-8 py-4 rounded-2xl hover:bg-blue-50 transition-colors shadow-lg"
          >
            Verify &amp; Get Started <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-sm text-gray-400 border-t border-gray-100">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center">
            <ArrowLeftRight className="w-3 h-3 text-white" />
          </div>
          <span className="font-semibold text-gray-600">SubleaseSwitch</span>
        </div>
        <p className="text-xs text-gray-400 max-w-lg mx-auto">
          Sublease Switch is a platform connecting verified individuals for short-term housing coordination.
          Users are solely responsible for ensuring their lease agreements permit subleasing.
        </p>
      </footer>
    </div>
  );
}
