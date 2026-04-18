import { ShieldCheck } from "lucide-react";
import { VerificationRecord } from "@/types";
import { cn, truncate } from "@/lib/utils";

interface TrustBadgeProps {
  verification: VerificationRecord;
  size?: "sm" | "md";
  className?: string;
}

export default function TrustBadge({ verification, size = "md", className }: TrustBadgeProps) {
  const isEdu = verification.institutionType === "university";
  const colorClass = isEdu
    ? "bg-blue-50 text-blue-700 border-blue-200"
    : "bg-purple-50 text-purple-700 border-purple-200";
  const iconColor = isEdu ? "text-blue-600" : "text-purple-600";

  const textSize = size === "sm" ? "text-xs" : "text-xs font-medium";
  const iconSize = size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5";
  const padding = size === "sm" ? "px-1.5 py-0.5" : "px-2 py-1";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border",
        colorClass,
        textSize,
        padding,
        className
      )}
    >
      <ShieldCheck className={cn(iconSize, iconColor)} />
      {truncate(verification.institutionName, 22)}
    </span>
  );
}
