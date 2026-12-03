"use client";

import { useState } from "react";

interface IncomingCallModalProps {
  onAccept: () => void;
  onDecline: () => void;
  callerName?: string | null;
  callerAvatar?: string | null;
}

export default function IncomingCallModal({
  onAccept,
  onDecline,
  callerName,
  callerAvatar,
}: IncomingCallModalProps) {
  const [isProcessing, setIsProcessing] = useState<"accepting" | "declining" | null>(null);

  const handleAcceptClick = () => {
    if (isProcessing) return;
    setIsProcessing("accepting");
    onAccept();
  };

  const handleDeclineClick = () => {
    if (isProcessing) return;
    setIsProcessing("declining");
    onDecline();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="incoming-call-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
    >
      <div className="chirp-card w-full max-w-sm p-6">
        {callerAvatar && <span className="chirp-avatar mb-4" aria-hidden="true">{callerAvatar}</span>}
        <h2 id="incoming-call-title" className="text-lg font-semibold text-foreground">
          Incoming Video Call
        </h2>
        <p className="mt-2 text-sm text-chirp-muted">
          {callerName
            ? `${callerName} is calling you.`
            : "A stranger is calling you."}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!!isProcessing}
            onClick={handleDeclineClick}
            aria-label="Decline video call"
            className="chirp-button chirp-button-outline w-full"
          >
            <span>{isProcessing === "declining" ? "Declining..." : "Decline"}</span>
          </button>

          <button
            type="button"
            disabled={!!isProcessing}
            onClick={handleAcceptClick}
            aria-label="Accept video call"
            className="chirp-button chirp-button-accent w-full"
          >
            <span>{isProcessing === "accepting" ? "Connecting..." : "Accept"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
