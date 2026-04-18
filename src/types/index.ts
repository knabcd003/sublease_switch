export type VerificationMethod = "edu_email" | "linkedin";

export type VerificationRecord = {
  method: VerificationMethod;
  verifiedAt: string;
  identifier: string;
  institutionName: string;
  institutionType: "university" | "employer";
};

export type MoveReason =
  | "internship"
  | "coop"
  | "study_abroad"
  | "student_housing"
  | "other";

export type MoveTerm =
  | "summer"
  | "fall"
  | "spring"
  | "academic_year"
  | "month_by_month"
  | "custom";

export type User = {
  id: string;
  displayName: string;
  avatarBase64?: string;
  bio: string;
  // Student details
  school?: string;
  year?: string;
  // Contact details
  phone?: string;
  publicEmail?: string;
  // Cities (kept for matching/search)
  homeCity: string;
  targetCity: string;
  // Preferences
  preferredUnitType?: "entire_place" | "private_room" | "shared_room" | "bed";
  // Full addresses for precise matching
  currentAddress?: string;       // Street address of their current apartment
  destinationAddress?: string;   // Workplace / campus they need to live near
  // Why they're moving
  moveReason?: MoveReason;
  otherMoveReason?: string;      // Required if moveReason is 'other'
  term?: MoveTerm;
  // When THEY need housing at the destination
  availableFrom: string;
  availableTo: string;
  // When THEIR place is available to sublease (can differ from above)
  subleaseFrom?: string;
  subleaseTo?: string;
  verification: VerificationRecord;
  createdAt: string;
  listingIds: string[];
  isActive: boolean;
  // Social / destination fields
  destinationOrg?: string;
  destinationRole?: string;
  instagram?: string;
  linkedin?: string;
};

export type RoommateGroup = {
  id: string;
  name: string;
  creatorId: string;
  memberIds: string[];
  targetCity: string;
  destinationOrg?: string;
  school?: string;
  budgetPerPerson: number;
  lookingForCount: number;
  description: string;
  createdAt: string;
  isActive: boolean;
};

export type ListingPhoto = {
  id: string;
  base64: string;
  caption?: string;
};

export type HousemateInfo = {
  name: string;
  age?: number;
  occupation: string;
  bio: string;
};

export type Listing = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  city: string;
  address: string;
  monthlyRent: number;
  startDate: string;
  endDate: string;
  photos: ListingPhoto[];
  housemates: HousemateInfo[];
  amenities: string[];
  petFriendly: boolean;
  smokingAllowed: boolean;
  createdAt: string;
  updatedAt: string;
  status: "active" | "paused" | "expired";
  // Enhanced fields
  imageUrls?: string[];          // External photo URLs
  neighborhoodTags?: string[];   // Vibe tags: Walkable, Nightlife, Transit, etc.
  bedroomCount?: number;
  bathroomCount?: number;
  squareFeet?: number;
};

export type SwapMatch = {
  user: User;
  listing: Listing;
  overlapDays: number;
  overlapStart: string;
  overlapEnd: string;
  matchScore: number;
  directionConfirmed: boolean;
};

export type Message = {
  id: string;
  senderId: string;
  content: string;
  sentAt: string;
  readAt?: string;
};

export type Conversation = {
  id: string;
  participantIds: [string, string];
  listingId?: string;
  messages: Message[];
  createdAt: string;
  lastMessageAt: string;
};

export type ReportReason =
  | "fake_listing"
  | "harassment"
  | "spam"
  | "misleading_info"
  | "other";

export type Report = {
  id: string;
  reporterId: string;
  targetId: string;
  targetType: "user" | "listing";
  reason: ReportReason;
  details: string;
  createdAt: string;
  status: "pending" | "reviewed" | "dismissed";
};
