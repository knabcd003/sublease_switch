"use client";
import { useState } from "react";
import { Plus, Trash2, Link as LinkIcon } from "lucide-react";
import { Listing, ListingPhoto, HousemateInfo } from "@/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import PhotoUploader from "./PhotoUploader";
import { TOP_CITIES } from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";

const AMENITY_OPTIONS = [
  "WiFi", "Parking", "Gym", "Pool", "Laundry In-Unit", "Laundry In-Building",
  "Utilities Included", "AC", "Furnished", "Rooftop Access", "Doorman",
  "Dishwasher", "Near Metro", "Pet Friendly",
];

const NEIGHBORHOOD_TAG_OPTIONS = [
  "Walkable", "Nightlife", "Transit-Friendly", "Quiet", "Foodie Scene",
  "Parks & Outdoors", "Arts & Culture", "Young Professional", "Family-Friendly",
  "Coffee Shops", "Bike-Friendly", "Dog-Friendly Area",
];

interface ListingFormData {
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
  imageUrls: string[];
  neighborhoodTags: string[];
  bedroomCount?: number;
  bathroomCount?: number;
}

interface ListingFormProps {
  initialData?: Partial<ListingFormData>;
  onSubmit: (data: ListingFormData) => void;
  loading?: boolean;
}

const EMPTY_FORM: ListingFormData = {
  title: "",
  description: "",
  city: "",
  address: "",
  monthlyRent: 0,
  startDate: "",
  endDate: "",
  photos: [],
  housemates: [],
  amenities: [],
  petFriendly: false,
  smokingAllowed: false,
  imageUrls: [],
  neighborhoodTags: [],
};

export default function ListingForm({ initialData, onSubmit, loading }: ListingFormProps) {
  const [form, setForm] = useState<ListingFormData>({ ...EMPTY_FORM, ...initialData });
  const [errors, setErrors] = useState<Partial<Record<keyof ListingFormData, string>>>({});

  const set = (key: keyof ListingFormData, value: unknown) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggleAmenity = (a: string) => {
    set(
      "amenities",
      form.amenities.includes(a)
        ? form.amenities.filter((x) => x !== a)
        : [...form.amenities, a]
    );
  };

  const toggleTag = (tag: string) => {
    set(
      "neighborhoodTags",
      (form.neighborhoodTags ?? []).includes(tag)
        ? (form.neighborhoodTags ?? []).filter((x) => x !== tag)
        : [...(form.neighborhoodTags ?? []), tag]
    );
  };

  const addImageUrl = () => set("imageUrls", [...(form.imageUrls ?? []), ""]);
  const updateImageUrl = (i: number, val: string) => {
    const updated = [...(form.imageUrls ?? [])];
    updated[i] = val;
    set("imageUrls", updated);
  };
  const removeImageUrl = (i: number) =>
    set("imageUrls", (form.imageUrls ?? []).filter((_, idx) => idx !== i));

  const addHousemate = () => {
    set("housemates", [
      ...form.housemates,
      { name: "", occupation: "", bio: "" },
    ]);
  };

  const updateHousemate = (i: number, partial: Partial<HousemateInfo>) => {
    const updated = form.housemates.map((h, idx) =>
      idx === i ? { ...h, ...partial } : h
    );
    set("housemates", updated);
  };

  const removeHousemate = (i: number) => {
    set("housemates", form.housemates.filter((_, idx) => idx !== i));
  };

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!form.title.trim()) errs.title = "Required";
    if (!form.city) errs.city = "Required";
    if (!form.monthlyRent || form.monthlyRent <= 0) errs.monthlyRent = "Enter a valid rent";
    if (!form.startDate) errs.startDate = "Required";
    if (!form.endDate) errs.endDate = "Required";
    if (form.startDate && form.endDate && form.endDate <= form.startDate)
      errs.endDate = "End date must be after start date";
    if (!form.description.trim()) errs.description = "Required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Info */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900 pb-2 border-b border-gray-100">
          Basic Information
        </h2>
        <Input
          label="Listing Title"
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          error={errors.title}
          placeholder="e.g., Bright Studio in East Village"
        />
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">City</label>
            <select
              value={form.city}
              onChange={(e) => set("city", e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select city</option>
              {TOP_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.city && <p className="text-xs text-red-500">{errors.city}</p>}
          </div>
          <Input
            label="Neighborhood / Address"
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
            placeholder="e.g., East Village, Manhattan"
          />
        </div>
        <Textarea
          label="Description"
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          error={errors.description}
          rows={4}
          placeholder="Describe your place — the vibe, the neighborhood, what's nearby..."
        />
      </section>

      {/* Dates & Price */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900 pb-2 border-b border-gray-100">
          Dates & Price
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            value={form.startDate}
            onChange={(e) => set("startDate", e.target.value)}
            error={errors.startDate}
          />
          <Input
            label="End Date"
            type="date"
            value={form.endDate}
            onChange={(e) => set("endDate", e.target.value)}
            error={errors.endDate}
          />
        </div>
        <Input
          label="Monthly Rent (USD, utilities included)"
          type="number"
          value={form.monthlyRent || ""}
          onChange={(e) => set("monthlyRent", parseInt(e.target.value) || 0)}
          error={errors.monthlyRent}
          placeholder="e.g., 1800"
        />
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Bedrooms</label>
            <select
              value={form.bedroomCount ?? ""}
              onChange={(e) => set("bedroomCount", e.target.value === "" ? undefined : parseInt(e.target.value))}
              className="rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select</option>
              <option value="0">Studio</option>
              <option value="1">1 BR</option>
              <option value="2">2 BR</option>
              <option value="3">3 BR</option>
              <option value="4">4+ BR</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Bathrooms</label>
            <select
              value={form.bathroomCount ?? ""}
              onChange={(e) => set("bathroomCount", e.target.value === "" ? undefined : parseFloat(e.target.value))}
              className="rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select</option>
              <option value="1">1 BA</option>
              <option value="1.5">1.5 BA</option>
              <option value="2">2 BA</option>
              <option value="2.5">2.5 BA</option>
              <option value="3">3+ BA</option>
            </select>
          </div>
        </div>
      </section>

      {/* Photos */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900 pb-2 border-b border-gray-100">
          Photos
        </h2>
        <PhotoUploader photos={form.photos} onChange={(p) => set("photos", p)} />
      </section>

      {/* Photo URLs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Photo URLs</h2>
          <Button type="button" variant="secondary" size="sm" onClick={addImageUrl}>
            <Plus className="w-3.5 h-3.5" /> Add URL
          </Button>
        </div>
        {(form.imageUrls ?? []).length === 0 && (
          <p className="text-sm text-gray-400">Paste image URLs from Imgur, Google Drive, or any public source.</p>
        )}
        {(form.imageUrls ?? []).map((url, i) => (
          <div key={i} className="flex gap-2 items-center">
            <LinkIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input
              type="url"
              value={url}
              onChange={(e) => updateImageUrl(i, e.target.value)}
              placeholder="https://..."
              className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button type="button" onClick={() => removeImageUrl(i)} className="text-gray-400 hover:text-red-500">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </section>

      {/* Neighborhood Tags */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900 pb-2 border-b border-gray-100">
          Neighborhood Vibe
        </h2>
        <div className="flex flex-wrap gap-2">
          {NEIGHBORHOOD_TAG_OPTIONS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                (form.neighborhoodTags ?? []).includes(tag)
                  ? "bg-purple-600 text-white border-purple-600"
                  : "border-gray-300 text-gray-600 hover:border-purple-400 hover:text-purple-600"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {/* Amenities */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900 pb-2 border-b border-gray-100">
          Amenities
        </h2>
        <div className="flex flex-wrap gap-2">
          {AMENITY_OPTIONS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => toggleAmenity(a)}
              className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                form.amenities.includes(a)
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600"
              }`}
            >
              {a}
            </button>
          ))}
        </div>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.petFriendly}
              onChange={(e) => set("petFriendly", e.target.checked)}
              className="accent-blue-600 w-4 h-4"
            />
            <span className="text-sm text-gray-700">Pet Friendly</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.smokingAllowed}
              onChange={(e) => set("smokingAllowed", e.target.checked)}
              className="accent-blue-600 w-4 h-4"
            />
            <span className="text-sm text-gray-700">Smoking Allowed</span>
          </label>
        </div>
      </section>

      {/* Housemates */}
      <section className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Housemates</h2>
          <Button type="button" variant="secondary" size="sm" onClick={addHousemate}>
            <Plus className="w-3.5 h-3.5" /> Add
          </Button>
        </div>
        {form.housemates.length === 0 && (
          <p className="text-sm text-gray-400">
            No housemates? This will be a solo sublet. Add housemates if someone else will be living there.
          </p>
        )}
        {form.housemates.map((h, i) => (
          <div key={i} className="border border-gray-200 rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Housemate {i + 1}</span>
              <button
                type="button"
                onClick={() => removeHousemate(i)}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="First Name"
                value={h.name}
                onChange={(e) => updateHousemate(i, { name: e.target.value })}
                placeholder="Alex"
              />
              <Input
                label="Occupation"
                value={h.occupation}
                onChange={(e) => updateHousemate(i, { occupation: e.target.value })}
                placeholder="Software Engineer"
              />
            </div>
            <Textarea
              label="Short Bio"
              value={h.bio}
              onChange={(e) => updateHousemate(i, { bio: e.target.value })}
              rows={2}
              placeholder="Quiet, clean, loves hiking on weekends..."
            />
          </div>
        ))}
      </section>

      {/* Submit */}
      <div className="pt-2">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4 text-xs text-amber-800">
          <strong>Disclaimer:</strong> You are responsible for ensuring your specific apartment
          complex and lease agreement allow subleasing. Sublease Switch is not a party to any
          rental agreement and assumes no liability.
        </div>
        <Button type="submit" size="lg" loading={loading} className="w-full">
          Publish Listing
        </Button>
      </div>
    </form>
  );
}
