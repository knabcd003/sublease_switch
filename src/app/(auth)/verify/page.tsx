"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Briefcase, ShieldCheck, ArrowRight, Mail } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useAuthStore } from "@/store/useAuthStore";
import { seedDemoData } from "@/lib/seed";
import {
  isEduEmail,
  parseInstitutionName,
  generateOtp,
  verifyOtp,
  getPendingOtp,
} from "@/lib/verification/eduVerifier";
import { parseLinkedInUrl } from "@/lib/verification/linkedinParser";
import { VerificationRecord } from "@/types";

type Tab = "edu" | "linkedin";
type Step = "input" | "otp";

export default function VerifyPage() {
  const [tab, setTab] = useState<Tab>("edu");
  const [step, setStep] = useState<Step>("input");

  // Edu state
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [emailError, setEmailError] = useState("");
  const [otpError, setOtpError] = useState("");

  // LinkedIn state
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [linkedinError, setLinkedinError] = useState("");

  const [loading, setLoading] = useState(false);
  const { createVerifiedUser, isVerified, isOnboarded } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    seedDemoData();
    if (isVerified) {
      router.replace(isOnboarded ? "/dashboard" : "/onboarding");
    }
  }, [isVerified]);

  const handleEduSubmit = () => {
    setEmailError("");
    if (!isEduEmail(email)) {
      setEmailError("Please enter a valid .edu email address");
      return;
    }
    const code = generateOtp(email);
    setDemoOtp(code);
    setStep("otp");
  };

  const handleOtpSubmit = () => {
    setOtpError("");
    if (!verifyOtp(email, otp)) {
      setOtpError("Incorrect code. Try again.");
      return;
    }
    const verification: VerificationRecord = {
      method: "edu_email",
      verifiedAt: new Date().toISOString(),
      identifier: email,
      institutionName: parseInstitutionName(email),
      institutionType: "university",
    };
    createVerifiedUser(verification);
    router.push("/onboarding");
  };

  const handleLinkedInSubmit = () => {
    setLinkedinError("");
    const parsed = parseLinkedInUrl(linkedinUrl);
    if (!parsed.valid) {
      setLinkedinError("Please enter a valid LinkedIn URL (linkedin.com/in/...)");
      return;
    }
    const instName = employerName.trim() || parsed.displayName;
    if (!instName) {
      setLinkedinError("Please enter your school or employer name");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const verification: VerificationRecord = {
        method: "linkedin",
        verifiedAt: new Date().toISOString(),
        identifier: linkedinUrl,
        institutionName: instName,
        institutionType: "employer",
      };
      createVerifiedUser(verification);
      router.push("/onboarding");
    }, 1200);
  };

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Verify Your Identity</h1>
        <p className="text-sm text-gray-500">
          Sublease Switch is a trust-first platform. Verify with your university or employer to get started.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
        <button
          onClick={() => { setTab("edu"); setStep("input"); }}
          className={`flex-1 flex items-center justify-center gap-1.5 text-sm font-medium py-2 rounded-lg transition-all ${
            tab === "edu" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          University Email
        </button>
        <button
          onClick={() => { setTab("linkedin"); setStep("input"); }}
          className={`flex-1 flex items-center justify-center gap-1.5 text-sm font-medium py-2 rounded-lg transition-all ${
            tab === "linkedin" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Briefcase className="w-4 h-4" />
          LinkedIn
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
        {tab === "edu" && step === "input" && (
          <>
            <p className="text-sm text-gray-600">
              Enter your <strong>.edu</strong> email address. We&apos;ll send you a verification code.
            </p>
            <Input
              label="University Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={emailError}
              placeholder="you@university.edu"
            />
            <Button className="w-full" onClick={handleEduSubmit}>
              Send Verification Code <ArrowRight className="w-4 h-4" />
            </Button>
          </>
        )}

        {tab === "edu" && step === "otp" && (
          <>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Mail className="w-4 h-4 text-blue-500" />
              Code sent to <strong>{email}</strong>
            </div>
            {demoOtp && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
                <strong>Demo Mode:</strong> Your code is <strong className="font-mono text-base">{demoOtp}</strong>
              </div>
            )}
            <Input
              label="6-Digit Code"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              error={otpError}
              placeholder="123456"
              maxLength={6}
            />
            <Button className="w-full" onClick={handleOtpSubmit}>
              Verify Code <ShieldCheck className="w-4 h-4" />
            </Button>
            <button
              onClick={() => setStep("input")}
              className="w-full text-xs text-gray-400 hover:text-gray-600"
            >
              ← Use a different email
            </button>
          </>
        )}

        {tab === "linkedin" && (
          <>
            <p className="text-sm text-gray-600">
              Paste your LinkedIn profile URL to verify your professional identity.
            </p>
            <Input
              label="LinkedIn Profile URL"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              error={linkedinError}
              placeholder="https://linkedin.com/in/yourname"
            />
            <Input
              label="Your School or Employer"
              value={employerName}
              onChange={(e) => setEmployerName(e.target.value)}
              placeholder="e.g., Google, MIT, Deloitte"
              hint="This will appear on your Trust Badge"
            />
            <Button className="w-full" onClick={handleLinkedInSubmit} loading={loading}>
              Verify with LinkedIn <ShieldCheck className="w-4 h-4" />
            </Button>
          </>
        )}
      </div>

      <p className="text-center text-xs text-gray-400 mt-4">
        Your information is never shared without your consent.
      </p>
    </div>
  );
}
