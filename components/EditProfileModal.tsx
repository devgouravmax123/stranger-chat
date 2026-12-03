"use client";

import { X } from "lucide-react";

import { useState, useEffect, useRef } from "react";
import { CANONICAL_INTERESTS, CANONICAL_GOALS } from "@/lib/interests";
import { BACKEND_URL } from "@/lib/api-config";

export type UserProfile = {
  id: string;
  username: string | null;
  age: number | null;
  gender: string | null;
  avatar: string | null;
  language: string | null;
  interests: string[];
  goal: string | null;
};

type EditProfileModalProps = {
  user: UserProfile;
  onClose: () => void;
  onSave: (updatedProfile: UserProfile) => void;
};

const avatars = ["🐶", "🐱", "🦊", "🐸", "🐼", "🐨", "🦁", "🐯", "🐰", "🦄"];

export default function EditProfileModal({
  user,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [username, setUsername] = useState(user.username || "");
  const [age, setAge] = useState(user.age ? String(user.age) : "");
  const [gender, setGender] = useState(user.gender || "prefer-not-to-say");
  const [avatar, setAvatar] = useState(user.avatar || "🐶");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    user.interests || []
  );
  const [language, setLanguage] = useState(user.language || "English");
  const [goal, setGoal] = useState(user.goal || "casual-chat");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    closeButtonRef.current?.focus();
    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      setError("Please enter a username.");
      return;
    }
    if (trimmedUsername.length < 3) {
      setError("Username must be at least 3 characters.");
      return;
    }

    const numericAge = Number(age);
    if (!numericAge || numericAge < 13 || numericAge > 100) {
      setError("Please enter a valid age between 13 and 100.");
      return;
    }

    setSaving(true);

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("sc_auth_token") ||
            sessionStorage.getItem("sc_session_token") ||
            localStorage.getItem("sc_session_token")
          : null;
      const response = await fetch(
        `${BACKEND_URL}/users/${user.id}/profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            username: trimmedUsername,
            age: numericAge,
            gender,
            avatar,
            interests: selectedInterests,
            language,
            goal,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (
          response.status === 409 ||
          data.message?.toString().toLowerCase().includes("username")
        ) {
          setError("That username is already taken. Please choose another.");
        } else {
          setError(data.message || "Failed to update profile.");
        }
        return;
      }

      setSuccess(true);
      onSave({
        ...user,
        username: data.username,
        age: data.age,
        gender: data.gender,
        avatar: data.avatar,
        interests: data.interests || selectedInterests,
        language: data.language || language,
        goal: data.goal || goal,
      });

      setTimeout(() => {
        onClose();
      }, 700);
    } catch (err) {
      console.error("Profile edit error:", err);
      setError("Could not connect to backend server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-modal-title"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
          return;
        }
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>("button:enabled, input:enabled, select:enabled");
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] flex flex-col chirp-card chirp-edit-profile p-5 sm:p-6 overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-chirp-line shrink-0">
          <h2 id="edit-profile-modal-title" className="text-lg font-semibold text-foreground">
            Edit Your Profile
          </h2>
          <button
            type="button"
            onClick={onClose}
            ref={closeButtonRef}
            aria-label="Close edit profile dialog"
            className="chirp-icon-button"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            {/* Avatar Selection */}
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Avatar</legend>
              <div className="flex flex-wrap gap-2">
                {avatars.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setAvatar(item)}
                    className="chirp-avatar-option"
                    aria-pressed={avatar === item}
                    aria-label={item}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Username */}
            <div>
              <label htmlFor="edit-profile-username" className="block text-sm font-medium mb-2">
                Username
              </label>
              <input
                id="edit-profile-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Alex_Code"
                maxLength={20}
                className="chirp-field w-full"
              />
            </div>

            {/* Age & Gender Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="edit-profile-age" className="block text-sm font-medium mb-2">
                  Age
                </label>
                <input
                  id="edit-profile-age"
                  type="number"
                  min={13}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="18"
                  className="chirp-field w-full"
                />
              </div>

              <div>
                <label htmlFor="edit-profile-gender" className="block text-sm font-medium mb-2">
                  Gender
                </label>
                <select
                  id="edit-profile-gender"
                  aria-label="Gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="chirp-select w-full"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="non-binary">Non-binary</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
              </div>
            </div>

            {/* Language & Goal Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="edit-profile-language" className="block text-sm font-medium mb-2">
                  Language
                </label>
                <select
                  id="edit-profile-language"
                  aria-label="Language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="chirp-select w-full"
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Kannada</option>
                  <option>Telugu</option>
                  <option>Tamil</option>
                  <option>Spanish</option>
                </select>
              </div>

              <div>
                <label htmlFor="edit-profile-goal" className="block text-sm font-medium mb-2">
                  Goal
                </label>
                <select
                  id="edit-profile-goal"
                  aria-label="Goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="chirp-select w-full"
                >
                  {CANONICAL_GOALS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Canonical Interests */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-foreground">
                  Interests
                </label>
                {selectedInterests.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedInterests([])}
                    className="text-[11px] text-chirp-muted hover:text-foreground transition"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div className="chirp-interests mt-0!">
                <div>
                  {CANONICAL_INTERESTS.map((interest) => {
                    const isSelected = selectedInterests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() =>
                          setSelectedInterests((prev) =>
                            prev.includes(interest)
                              ? prev.filter((i) => i !== interest)
                              : [...prev, interest]
                          )
                        }
                        aria-pressed={isSelected}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Feedback messages */}
            {error && (
              <div className="p-3 rounded-xl bg-chirp-error-surface border border-chirp-error-line text-xs text-chirp-error flex items-center gap-2">
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 rounded-xl bg-chirp-success-surface border border-chirp-success-line text-xs text-chirp-success flex items-center gap-2">
                <span>Profile updated successfully!</span>
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="mt-3 flex shrink-0 items-center justify-end gap-2 border-t border-chirp-line pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="chirp-button chirp-button-quiet"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="chirp-button chirp-button-accent"
            >
              {saving ? (
                <>
                  <span className="h-3 w-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
