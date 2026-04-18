"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Home, 
  Briefcase, 
  Users, 
  MapPin, 
  ArrowRight, 
  Camera, 
  Check,
  ChevronRight,
  ShieldCheck,
  Building,
  Calendar,
  Info,
  User as UserIcon,
  Navigation
} from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import AddressInput from "@/components/ui/AddressInput";
import { useAuthStore } from "@/store/useAuthStore";
import type { MoveReason, User } from "@/types";
import Avatar from "@/components/ui/Avatar";

type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const UNIT_TYPES = [
  { value: "entire_place", label: "Entire Place", icon: Home },
  { value: "private_room", label: "Private Room", icon: Briefcase },
  { value: "shared_room", label: "Shared Room", icon: Users },
  { value: "bed", label: "Just a Bed", icon: MapPin },
] as const;

const SCHOOLS = [
  "University of Texas at Austin",
  "New York University",
  "Columbia University",
  "MIT",
  "Stanford University",
  "UC Berkeley",
  "Harvard University",
  "University of Michigan",
  "Georgia Tech",
  "Cornell University",
  "UPenn",
  "Other",
];

const YEARS = [
  "Freshman",
  "Sophomore",
  "Junior",
  "Senior",
  "Grad Student",
  "Alumni",
];

const MOVE_REASONS: { value: MoveReason; label: string; emoji: string }[] = [
  { value: "internship", label: "Internship", emoji: "💼" },
  { value: "coop", label: "Co-op", emoji: "🤝" },
  { value: "study_abroad", label: "Study Abroad", emoji: "✈️" },
  { value: "student_housing", label: "Student Housing", emoji: "🏠" },
  { value: "other", label: "Other", emoji: "✨" },
];

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>(0);

  // Step 0 — Profile
  const [displayName, setDisplayName] = useState("");
  const [avatarBase64, setAvatarBase64] = useState<string | undefined>();
  const fileRef = useRef<HTMLInputElement>(null);

  // Step 1 — Education
  const [school, setSchool] = useState("");
  const [year, setYear] = useState("");

  // Step 2 — The Move
  const [moveReason, setMoveReason] = useState<MoveReason | "">("");
  const [otherMoveReason, setOtherMoveReason] = useState("");

  // Step 3 — Preferences & Contact
  const [phone, setPhone] = useState("");
  const [publicEmail, setPublicEmail] = useState("");
  const [preferredUnitType, setPreferredUnitType] = useState<User["preferredUnitType"]>("entire_place");

  // Step 4 — Your Place (home)
  const [homeCity, setHomeCity] = useState("");
  const [currentAddress, setCurrentAddress] = useState("");
  const [subleaseFrom, setSubleaseFrom] = useState("");
  const [subleaseTo, setSubleaseTo] = useState("");

  // Step 5 — Destination
  const [targetCity, setTargetCity] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [availableFrom, setAvailableFrom] = useState("");
  const [availableTo, setAvailableTo] = useState("");
  const [destinationOrg, setDestinationOrg] = useState("");
  const [destinationRole, setDestinationRole] = useState("");

  // Step 6 — Bio
  const [bio, setBio] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const { isVerified, isOnboarded, completeOnboarding } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isVerified) router.replace("/verify");
    if (isOnboarded) router.replace("/dashboard");
  }, [isVerified, isOnboarded]);

  const handleAvatar = (files: FileList | null) => {
    if (!files?.[0]) return;
    const reader = new FileReader();
    reader.onload = (e) => setAvatarBase64(e.target?.result as string);
    reader.readAsDataURL(files[0]);
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (step === 0 && !displayName.trim()) errs.displayName = "Required";
    if (step === 1) {
      if (!school) errs.school = "Required";
      if (!year) errs.year = "Required";
    }
    if (step === 2) {
      if (!moveReason) errs.moveReason = "Please pick a reason";
      if (moveReason === "other" && !otherMoveReason.trim()) errs.otherMoveReason = "Please specify";
    }
    if (step === 3) {
      if (!phone.trim()) errs.phone = "Required for trust";
      if (!publicEmail.trim()) errs.publicEmail = "Required for coordination";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    if (!validate()) return;
    if (step < 6) setStep((s) => (s + 1) as Step);
    else submit();
  };

  const submit = () => {
    setLoading(true);
    setTimeout(() => {
      completeOnboarding({
        displayName: displayName.trim(),
        avatarBase64,
        bio,
        school,
        year,
        phone: phone.trim(),
        publicEmail: publicEmail.trim(),
        preferredUnitType,
        homeCity,
        targetCity,
        currentAddress: currentAddress.trim() || undefined,
        destinationAddress: destinationAddress.trim() || undefined,
        moveReason: moveReason || undefined,
        otherMoveReason: moveReason === "other" ? otherMoveReason : undefined,
        availableFrom,
        availableTo,
        subleaseFrom: subleaseFrom || undefined,
        subleaseTo: subleaseTo || undefined,
        destinationOrg: destinationOrg.trim() || undefined,
        destinationRole: destinationRole.trim() || undefined,
      });
      router.push("/dashboard");
    }, 600);
  };

  const STEPS = [
    { label: "You", icon: UserIcon },
    { label: "College", icon: Briefcase },
    { label: "The Move", icon: Calendar },
    { label: "Connect", icon: Navigation },
    { label: "Your Place", icon: Home },
    { label: "Destination", icon: Navigation },
    { label: "Bio", icon: UserIcon },
  ];

  return (
    <div className="w-full max-w-lg mb-20">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md mb-2">
          Step {step + 1} of 7
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Set Up Your Profile</h1>
        <p className="text-sm text-gray-500">Connecting verified student peers</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center mb-8 px-2">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              i < step ? "bg-blue-600" :
              i === step ? "bg-blue-600 ring-4 ring-blue-100" :
              "bg-gray-200"
            }`} />
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 transition-colors ${i < step ? "bg-blue-600" : "bg-gray-100"}`} />
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-xl shadow-blue-900/5 p-8 space-y-6">

        {/* ── Step 0: Who are you ── */}
        {step === 0 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h2 className="text-xl font-bold text-gray-900">What should we call you?</h2>
              <p className="text-sm text-gray-500 mt-1">This is your public name on the platform.</p>
            </div>
            
            <div className="flex flex-col items-center gap-3">
              <div
                onClick={() => fileRef.current?.click()}
                className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-50 to-indigo-100 ring-4 ring-white shadow-md flex items-center justify-center cursor-pointer hover:shadow-lg transition-all overflow-hidden relative group"
              >
                {avatarBase64
                  ? <img src={avatarBase64} className="w-full h-full object-cover" alt="avatar" />
                  : <UserIcon className="w-10 h-10 text-blue-300 group-hover:text-blue-400 transition-colors" />}
              </div>
              <span className="text-xs font-medium text-blue-600 cursor-pointer" onClick={() => fileRef.current?.click()}>
                Add photo (optional)
              </span>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleAvatar(e.target.files)} />
            </div>

            <Input
              label="Display Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              error={errors.displayName}
              placeholder="e.g. Alex Chen"
            />
          </div>
        )}

        {/* ── Step 1: Education ── */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Where do you study?</h2>
              <p className="text-sm text-gray-500 mt-1">Exclusive to the student community.</p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">University</label>
                <select
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  className={`w-full rounded-2xl border ${errors.school ? "border-red-500 bg-red-50" : "border-gray-200 bg-gray-50"} px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none`}
                >
                  <option value="">Select your school</option>
                  {SCHOOLS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.school && <p className="text-xs font-medium text-red-500">{errors.school}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">Year</label>
                <div className="grid grid-cols-2 gap-2">
                  {YEARS.map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setYear(y)}
                      className={`text-xs px-3 py-2.5 rounded-xl border font-medium transition-all ${
                        year === y
                          ? "bg-blue-600 text-white border-blue-600 shadow-md"
                          : "border-gray-200 text-gray-600 hover:border-blue-300 hover:bg-blue-50/30"
                      }`}
                    >
                      {y}
                    </button>
                  ))}
                </div>
                {errors.year && <p className="text-xs font-medium text-red-500 mt-1">{errors.year}</p>}
              </div>
            </div>
          </div>
        )}

        {/* ── Step 2: The Move ── */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Why are you moving?</h2>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {MOVE_REASONS.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => {
                    setMoveReason(r.value);
                    if (r.value !== "other") setOtherMoveReason("");
                  }}
                  className={`flex items-center justify-between px-5 py-4 rounded-2xl border text-sm font-semibold transition-all ${
                    moveReason === r.value
                      ? "bg-blue-50 border-blue-600 text-blue-700 ring-1 ring-blue-600"
                      : "border-gray-200 text-gray-700 hover:border-blue-400"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{r.emoji}</span>
                    {r.label}
                  </div>
                  {moveReason === r.value && <Check className="w-5 h-5 text-blue-600" />}
                </button>
              ))}
            </div>

            {moveReason === "other" && (
              <Input
                label="Please specify"
                value={otherMoveReason}
                onChange={(e) => setOtherMoveReason(e.target.value)}
                error={errors.otherMoveReason}
                placeholder="e.g. Summer Research Program"
              />
            )}
          </div>
        )}

        {/* ── Step 3: Contact & Prefs ── */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Contact & Preferences</h2>
              <p className="text-sm text-gray-500 mt-1">This helps peers reach out to coordinate swaps.</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <Input
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone}
                placeholder="+1 (512) 555-0123"
              />
              <Input
                label="Public Email"
                value={publicEmail}
                onChange={(e) => setPublicEmail(e.target.value)}
                error={errors.publicEmail}
                placeholder="alex.chen@example.com"
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700">What are you looking for?</label>
              <div className="grid grid-cols-1 gap-2">
                {UNIT_TYPES.map((u) => (
                  <button
                    key={u.value}
                    type="button"
                    onClick={() => setPreferredUnitType(u.value)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl border text-sm font-medium transition-all ${
                      preferredUnitType === u.value 
                        ? "bg-gray-900 text-white border-gray-900" 
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <u.icon className="w-4 h-4" />
                    {u.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Step 4: Your Place ── */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Your current place</h2>
              <p className="text-sm text-gray-500 mt-1">Are you subleasing your current space?</p>
            </div>

            <AddressInput
              label="Street Address (Optional)"
              value={currentAddress}
              onChange={(val, details) => {
                setCurrentAddress(val);
                if (details) setHomeCity(details.city);
              }}
              placeholder="Start typing your address..."
            />

            <div className="grid grid-cols-2 gap-4">
              <Input label="Available From" type="date" value={subleaseFrom} onChange={(e) => setSubleaseFrom(e.target.value)} />
              <Input label="Available Until" type="date" value={subleaseTo} onChange={(e) => setSubleaseTo(e.target.value)} />
            </div>
          </div>
        )}

        {/* ── Step 5: Destination ── */}
        {step === 5 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Where are you going?</h2>
            </div>
            <AddressInput
              label="Work/School Location (Optional)"
              value={destinationAddress}
              onChange={(val, details) => {
                setDestinationAddress(val);
                if (details) setTargetCity(details.city);
              }}
              placeholder="e.g. 383 Madison Ave..."
            />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Employer/Org" value={destinationOrg} onChange={(e) => setDestinationOrg(e.target.value)} />
              <Input label="Title/Role" value={destinationRole} onChange={(e) => setDestinationRole(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Need From" type="date" value={availableFrom} onChange={(e) => setAvailableFrom(e.target.value)} />
              <Input label="Need Until" type="date" value={availableTo} onChange={(e) => setAvailableTo(e.target.value)} />
            </div>
          </div>
        )}

        {/* ── Step 6: Bio ── */}
        {step === 6 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Bio</h2>
              <p className="text-sm text-gray-500 mt-1">Share a bit about yourself with the community.</p>
            </div>
            <Textarea
              label="About You"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={6}
              placeholder="I'm a junior at UT Austin..."
            />
          </div>
        )}

        <div className="flex flex-col gap-3 pt-2">
          <Button className="w-full h-14 text-base font-bold rounded-2xl shadow-lg" onClick={next} loading={loading}>
            {step === 6 ? "Complete Profile" : "Continue"}
            {step < 6 && <ArrowRight className="w-5 h-5 ml-2" />}
          </Button>
          {step > 0 && (
            <button onClick={() => setStep((s) => (s - 1) as Step)} className="w-full py-2 text-sm font-semibold text-gray-400">
              Go back
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
