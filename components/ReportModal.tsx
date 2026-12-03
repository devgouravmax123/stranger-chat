"use client";

import { X } from "lucide-react";
import { useState } from "react";

type ReportModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string, description: string) => void;
};

export default function ReportModal({
  isOpen,
  onClose,
  onSubmit,
}: ReportModalProps) {
  const [reason, setReason] = useState("Spam");
  const [description, setDescription] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const reasons = [
    "Spam",
    "Harassment",
    "Inappropriate Content",
    "Scam",
    "Abuse",
    "Other",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(reason, description);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setDescription("");
      onClose();
    }, 1500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto chirp-card p-4 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {isSubmitted ? (
          <div className="py-6 text-center">
            <h2 id="report-modal-title" className="text-lg font-semibold">Report submitted</h2>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="flex items-center justify-between border-b border-chirp-line pb-4">
              <h2 id="report-modal-title" className="text-lg font-bold text-foreground flex items-center gap-2">
                Report Stranger
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close report dialog"
                className="chirp-icon-button"
              >
                <X size={18} />
              </button>
            </div>

            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-medium">Reason</legend>
              <div className="grid grid-cols-2 gap-2">
                {reasons.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReason(r)}
                    className="chirp-button chirp-button-outline"
                    aria-pressed={reason === r}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-4">
              <label htmlFor="report-details" className="mb-2 block text-sm font-medium">
                Details (optional)
              </label>
              <textarea
                id="report-details"
                rows={3}
                placeholder="Describe what happened..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="chirp-field w-full"
              />
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="chirp-button chirp-button-quiet"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="chirp-button chirp-button-danger"
              >
                Submit Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
