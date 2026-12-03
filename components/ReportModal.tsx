"use client";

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-chirp-panel border border-chirp-line p-6 shadow-2xl transition-all text-foreground"
        onClick={(e) => e.stopPropagation()}
      >
        {isSubmitted ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 border border-emerald-700/60 text-emerald-800 text-2xl font-bold">
              ✓
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">
              Report Submitted
            </h3>
            <p className="mt-1 text-sm text-chirp-muted">
              Thank you for helping keep Chirp safe.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="flex items-center justify-between border-b border-chirp-line pb-4">
              <h2 id="report-modal-title" className="text-lg font-bold text-foreground flex items-center gap-2">
                <span>🚩</span> Report Stranger
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close report dialog"
                className="rounded-lg p-1.5 text-chirp-muted hover:bg-chirp-subtle hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-foreground mb-2">
                Select Reason
              </label>
              <div className="grid grid-cols-2 gap-2">
                {reasons.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReason(r)}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      reason === r
                        ? "border-red-500 bg-rose-50 text-rose-700 font-semibold"
                        : "border-chirp-line bg-chirp-subtle text-foreground hover:bg-chirp-subtle"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-foreground mb-1">
                Additional Details (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Describe what happened..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-chirp-line bg-background p-3 text-sm text-foreground placeholder-chirp-muted outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
              />
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-chirp-line px-4 py-2 text-sm font-medium text-foreground hover:bg-chirp-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 shadow-sm"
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
