"use client";
import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { ListingPhoto } from "@/types";
import { v4 as uuidv4 } from "uuid";
import { cn } from "@/lib/utils";

interface PhotoUploaderProps {
  photos: ListingPhoto[];
  onChange: (photos: ListingPhoto[]) => void;
  maxPhotos?: number;
}

const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2MB

export default function PhotoUploader({ photos, onChange, maxPhotos = 5 }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const handleFiles = (files: FileList) => {
    setError("");
    const toAdd: ListingPhoto[] = [];
    Array.from(files).forEach((file) => {
      if (photos.length + toAdd.length >= maxPhotos) return;
      if (file.size > MAX_SIZE_BYTES) {
        setError(`${file.name} exceeds 2MB limit`);
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        onChange([...photos, ...toAdd, { id: uuidv4(), base64 }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (id: string) => {
    onChange(photos.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-gray-700">
        Photos <span className="text-gray-400">({photos.length}/{maxPhotos})</span>
      </label>

      <div className="flex flex-wrap gap-3">
        {photos.map((photo) => (
          <div key={photo.id} className="relative w-24 h-24 rounded-xl overflow-hidden group">
            <img src={photo.base64} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removePhoto(photo.id)}
              className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        {photos.length < maxPhotos && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              "w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1",
              "hover:border-blue-400 hover:bg-blue-50 transition-colors text-gray-400 hover:text-blue-500"
            )}
          >
            <ImagePlus className="w-6 h-6" />
            <span className="text-xs">Add</span>
          </button>
        )}
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
      />
    </div>
  );
}
