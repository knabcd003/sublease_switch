"use client";
import { useState } from "react";
import { Flag } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";
import { ReportReason } from "@/types";
import { appendReport } from "@/lib/storage/reports";
import { useAuthStore } from "@/store/useAuthStore";

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  targetId: string;
  targetType: "user" | "listing";
}

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "fake_listing", label: "Fake or fraudulent listing" },
  { value: "misleading_info", label: "Misleading information" },
  { value: "spam", label: "Spam" },
  { value: "harassment", label: "Harassment" },
  { value: "other", label: "Other" },
];

export default function ReportModal({ open, onClose, targetId, targetType }: ReportModalProps) {
  const { currentUser } = useAuthStore();
  const [reason, setReason] = useState<ReportReason>("fake_listing");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!currentUser) return;
    appendReport({ reporterId: currentUser.id, targetId, targetType, reason, details });
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setDetails("");
    setReason("fake_listing");
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Report">
      {submitted ? (
        <div className="text-center py-6">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Flag className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Report submitted</h3>
          <p className="text-sm text-gray-500">
            Thank you. Our team will review this report within 24 hours.
          </p>
          <Button className="mt-4" onClick={handleClose}>Close</Button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Help us keep Sublease Switch safe. Select a reason and provide details.
          </p>
          <div className="space-y-2">
            {REASONS.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="reason"
                  value={value}
                  checked={reason === value}
                  onChange={() => setReason(value)}
                  className="accent-blue-600"
                />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
          <Textarea
            label="Additional details (optional)"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={3}
            placeholder="Describe what you observed..."
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={handleClose}>Cancel</Button>
            <Button variant="danger" onClick={handleSubmit}>Submit Report</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
