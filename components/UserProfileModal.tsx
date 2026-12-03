"use client";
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-chirp-panel border border-chirp-line shadow-2xl text-foreground"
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
            className="flex h-8 w-8 items-center justify-center rounded-full bg-chirp-subtle text-base text-chirp-muted hover:bg-chirp-subtle hover:text-foreground"
            aria-label="Close profile"
          >
            ✕
          </button>
        </div>

        {/* PROFILE CONTENT */}
        <div className="px-5 sm:px-6 py-5 overflow-y-auto flex-1">
          {/* AVATAR */}
          <div className="flex justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-chirp-line bg-chirp-subtle text-5xl shadow-inner">
              {user.avatar || "👤"}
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
                <span>✨</span> Match Compatibility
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
                <div className="w-full text-center bg-chirp-tint border border-chirp-line text-chirp-accent py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5">
                  <span>✓</span>
                  <span>Already Friends</span>
                </div>
              ) : friendRequestSent ? (
                <div className="w-full text-center bg-emerald-50 border border-emerald-200 text-emerald-800 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5">
                  <span>✓</span>
                  <span>Friend request sent</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onAddFriend}
                  disabled={isSendingFriendRequest}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-xs font-semibold transition disabled:bg-chirp-subtle disabled:text-chirp-muted disabled:cursor-not-allowed shadow-xs flex items-center justify-center gap-1.5 active:scale-98"
                >
                  <span>👥</span>
                  <span>{isSendingFriendRequest ? "Sending request..." : "Add Friend"}</span>
                </button>
              )}
            </div>
          )}

          {/* DETAILS */}
          <div className="mt-6 space-y-2.5">
            {/* AGE */}
            <div className="flex items-center justify-between rounded-xl bg-background border border-chirp-line px-4 py-2.5">
              <span className="text-xs font-medium text-chirp-muted">
                Age
              </span>
              <span className="text-sm font-semibold text-foreground">
                {user.age ?? "Not specified"}
              </span>
            </div>

            {/* GENDER */}
            <div className="flex items-center justify-between rounded-xl bg-background border border-chirp-line px-4 py-2.5">
              <span className="text-xs font-medium text-chirp-muted">
                Gender
              </span>
              <span className="text-sm font-semibold text-foreground">
                {displayGender}
              </span>
            </div>

            {/* LANGUAGE */}
            <div className="flex items-center justify-between rounded-xl bg-background border border-chirp-line px-4 py-2.5">
              <span className="text-xs font-medium text-chirp-muted">
                Language
              </span>
              <span className="text-sm font-semibold text-foreground">
                {user.language || "Not specified"}
              </span>
            </div>

            {/* LOOKING FOR */}
            <div className="flex items-center justify-between rounded-xl bg-background border border-chirp-line px-4 py-2.5">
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
            <p className="mb-2 text-xs font-medium text-chirp-muted uppercase tracking-wider">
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
            className="w-full rounded-xl bg-chirp-subtle border border-chirp-line px-4 py-2.5 text-sm font-medium text-foreground hover:bg-chirp-subtle transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}