"use client";

import { useState } from "react";

interface CallingModalProps {
  onCancel: () => void;
  targetName?: string | null;
}

export default function CallingModal({ onCancel, targetName }: CallingModalProps) {
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancelClick = () => {
    if (isCancelling) return;
    setIsCancelling(true);
    onCancel();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="calling-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
    >
      <div className="chirp-card w-full max-w-sm p-6">
        <h2 id="calling-modal-title" className="text-lg font-semibold text-foreground">
          {targetName ? `Calling ${targetName}...` : "Calling Stranger..."}
        </h2>

        <div className="mt-6">
          <button
            type="button"
            disabled={isCancelling}
            onClick={handleCancelClick}
            aria-label="Cancel video call"
            className="chirp-button chirp-button-outline w-full"
          >
            <span>{isCancelling ? "Cancelling..." : "Cancel"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
