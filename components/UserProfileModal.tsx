"use client";

import { UserRound, X } from "lucide-react";
import { formatGoal } from "@/lib/interests";

type UserProfile = {
  id: string;
  username: string | null;
  age: number | null;
  gender: string | null;
  avatar: string | null;
  language: string | null;
  interests: string[];
  goal: string | null;
};

type UserProfileModalProps = {
  user: UserProfile | null;
  onClose: () => void;
  matchScore?: number | null;
  onAddFriend?: () => void;
  isAlreadyFriend?: boolean;
  friendRequestSent?: boolean;
  isSendingFriendRequest?: boolean;
};

export default function UserProfileModal({
  user,
  onClose,
  matchScore = null,
  onAddFriend,
  isAlreadyFriend = false,
  friendRequestSent = false,
  isSendingFriendRequest = false,
}: UserProfileModalProps) {
  if (!user) {
    return null;
  }

  const genderLabels: Record<string, string> = {
    male: "Male",
    female: "Female",
    "non-binary": "Non-binary",
    "prefer-not-to-say": "Prefer not to say",
  };

  const displayGoal = user.goal ? formatGoal(user.goal) : "Not specified";

  const displayGender = user.gender
    ? genderLabels[user.gender] || user.gender
    : "Not specified";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden chirp-card"
        onClick={(event) => event.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-chirp-line px-5 sm:px-6 py-4 shrink-0">
          <h2 id="user-profile-modal-title" className="text-lg font-semibold text-foreground">
            Profile
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="chirp-icon-button"
            aria-label="Close profile"
          >
            <X size={18} />
          </button>
        </div>

        {/* PROFILE CONTENT */}
        <div className="px-5 sm:px-6 py-5 overflow-y-auto flex-1">
          {/* AVATAR */}
          <div className="flex justify-center">
            <div className="chirp-avatar h-16! w-16! text-3xl!">
              {user.avatar || <UserRound size={24} aria-hidden="true" />}
            </div>
          </div>

          {/* USERNAME */}
          <div className="mt-4 text-center">
            <h3 className="text-xl font-bold text-foreground">
              {user.username || "Anonymous"}
            </h3>
          </div>

          {/* MATCH COMPATIBILITY (IF AVAILABLE) */}
          {matchScore !== null && matchScore !== undefined && (
            <div className="mt-4 flex items-center justify-between rounded-xl bg-chirp-tint border border-chirp-line px-4 py-2.5">
              <span className="text-xs font-semibold text-chirp-accent flex items-center gap-1.5">
                Match compatibility
              </span>
              <span className="text-sm font-bold text-chirp-accent">
                {Math.round(matchScore)}%
              </span>
            </div>
          )}

          {/* ADD FRIEND ACTION */}
          {onAddFriend && (
            <div className="mt-3">
              {isAlreadyFriend ? (
                <div className="text-sm text-chirp-muted">
                  <span>Already Friends</span>
                </div>
              ) : friendRequestSent ? (
                <div className="text-sm text-chirp-success">
                  <span>Friend request sent</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onAddFriend}
                  disabled={isSendingFriendRequest}
                  className="chirp-button chirp-button-accent w-full"
                >
                  <span>{isSendingFriendRequest ? "Sending request..." : "Add Friend"}</span>
                </button>
              )}
            </div>
          )}

          {/* DETAILS */}
          <div className="mt-6 divide-y divide-chirp-line">
            {/* AGE */}
            <div className="flex items-center justify-between gap-4 py-2">
              <span className="text-xs font-medium text-chirp-muted">
                Age
              </span>
              <span className="text-sm font-semibold text-foreground">
                {user.age ?? "Not specified"}
              </span>
            </div>

            {/* GENDER */}
            <div className="flex items-center justify-between gap-4 py-2">
              <span className="text-xs font-medium text-chirp-muted">
                Gender
              </span>
              <span className="text-sm font-semibold text-foreground">
                {displayGender}
              </span>
            </div>

            {/* LANGUAGE */}
            <div className="flex items-center justify-between gap-4 py-2">
              <span className="text-xs font-medium text-chirp-muted">
                Language
              </span>
              <span className="text-sm font-semibold text-foreground">
                {user.language || "Not specified"}
              </span>
            </div>

            {/* LOOKING FOR */}
            <div className="flex items-center justify-between gap-4 py-2">
              <span className="text-xs font-medium text-chirp-muted">
                Looking for
              </span>
              <span className="text-sm font-semibold text-chirp-accent">
                {displayGoal}
              </span>
            </div>
          </div>

          {/* INTERESTS */}
          <div className="mt-5">
            <p className="mb-2 text-xs font-medium text-chirp-muted">
              Interests
            </p>

            {user.interests && user.interests.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {user.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full bg-chirp-subtle border border-chirp-line px-3 py-1 text-xs font-medium text-foreground"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-chirp-muted">
                No interests added
              </p>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="border-t border-chirp-line px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="chirp-button chirp-button-outline w-full"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}