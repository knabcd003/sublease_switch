// Known international edu TLD patterns
const EDU_PATTERNS = [
  /\.edu$/,
  /\.ac\.uk$/,
  /\.edu\.au$/,
  /\.ac\.in$/,
  /\.edu\.sg$/,
];

const KNOWN_SCHOOLS: Record<string, string> = {
  "mit.edu": "MIT",
  "harvard.edu": "Harvard University",
  "stanford.edu": "Stanford University",
  "berkeley.edu": "UC Berkeley",
  "cmu.edu": "Carnegie Mellon",
  "columbia.edu": "Columbia University",
  "cornell.edu": "Cornell University",
  "yale.edu": "Yale University",
  "princeton.edu": "Princeton University",
  "nyu.edu": "New York University",
  "bu.edu": "Boston University",
  "northeastern.edu": "Northeastern University",
  "gatech.edu": "Georgia Tech",
  "umich.edu": "University of Michigan",
  "utexas.edu": "UT Austin",
  "usc.edu": "USC",
  "ucla.edu": "UCLA",
  "ufl.edu": "University of Florida",
};

export function isEduEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return EDU_PATTERNS.some((p) => p.test(domain));
}

export function parseInstitutionName(email: string): string {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  if (KNOWN_SCHOOLS[domain]) return KNOWN_SCHOOLS[domain];
  // Fallback: capitalize the main domain part
  const root = domain.split(".")[0];
  return root.charAt(0).toUpperCase() + root.slice(1);
}

// Simulated OTP — in a real app this would send an actual email
let pendingOtp: { email: string; code: string; expiresAt: number } | null = null;

export function generateOtp(email: string): string {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  pendingOtp = {
    email,
    code,
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
  };
  console.log(`[Sublease Switch Demo OTP] ${email} → ${code}`);
  return code;
}

export function verifyOtp(email: string, code: string): boolean {
  if (!pendingOtp) return false;
  if (pendingOtp.email !== email) return false;
  if (Date.now() > pendingOtp.expiresAt) return false;
  const valid = pendingOtp.code === code;
  if (valid) pendingOtp = null;
  return valid;
}

export function getPendingOtp(): string | null {
  return pendingOtp?.code ?? null;
}
