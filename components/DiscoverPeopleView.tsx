"use client";

import { useState, useEffect, useCallback } from "react";
import { CANONICAL_INTERESTS } from "@/lib/interests";
import { BACKEND_URL } from "@/lib/api-config";
import { Search, UserRound } from "lucide-react";

export type DiscoverUserResult = {
  id: string;
  username: string | null;
  age: number | null;
  gender: string | null;
  avatar: string | null;
  language: string | null;
  interests: string[];
  goal: string | null;
  lastSeenAt: string | null;
  isOnline: boolean;
  relationshipStatus: "none" | "friends" | "pending_sent" | "pending_received" | "blocked";
  incomingRequestId?: string;
};

type DiscoverPeopleViewProps = {
  currentUserId: string;
  onOpenProfile: (userId: string) => void;
  onOpenPrivateChat: (friend: {
    id: string;
    username: string | null;
    avatar: string | null;
    isOnline?: boolean;
    lastSeenAt?: string | null;
  }) => void;
  onAcceptRequest: (requestId: string) => Promise<void>;
  showNotification: (msg: string) => void;
  searchQuery?: string;
  onSearchQueryChange?: (q: string) => void;
};

const AVAILABLE_INTERESTS = CANONICAL_INTERESTS;

const GENDER_OPTIONS = [
  { value: "any", label: "Any Gender" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "non-binary", label: "Non-binary" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
];

export default function DiscoverPeopleView({
  currentUserId,
  onOpenProfile,
  onOpenPrivateChat,
  onAcceptRequest,
  showNotification,
  searchQuery: externalSearchQuery,
  onSearchQueryChange: externalOnSearchQueryChange,
}: DiscoverPeopleViewProps) {
  // Filters state
  const [internalSearchQuery, setInternalSearchQuery] = useState("");
  const isControlledSearch = externalSearchQuery !== undefined;
  const searchQuery = isControlledSearch ? externalSearchQuery : internalSearchQuery;

  const handleSearchChange = (val: string) => {
    if (isControlledSearch && externalOnSearchQueryChange) {
      externalOnSearchQueryChange(val);
    } else {
      setInternalSearchQuery(val);
    }
  };

  const [onlineOnly, setOnlineOnly] = useState(false);
  const [genderFilter, setGenderFilter] = useState("any");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);

  // Results & status state
  const [users, setUsers] = useState<DiscoverUserResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [sendingRequestIds, setSendingRequestIds] = useState<Record<string, boolean>>({});

  const [retryCount, setRetryCount] = useState(0);

  // Fetch users with current filters from backend
  const fetchDiscoverUsers = useCallback(
    async (signal: AbortSignal) => {
      if (!currentUserId) return;

      setIsLoading(true);
      setErrorMessage("");

      const query = searchQuery.trim();
      const params = new URLSearchParams();
      params.set("userId", currentUserId);

      if (query) {
        params.set("q", query);
      }
      if (onlineOnly) {
        params.set("onlineOnly", "true");
      }
      if (genderFilter && genderFilter !== "any") {
        params.set("gender", genderFilter);
      }
      if (selectedInterests.length > 0) {
        params.set("interests", selectedInterests.join(","));
      }

      try {
        const res = await fetch(`${BACKEND_URL}/friends/discover?${params.toString()}`, { signal });
        if (!res.ok) {
          throw new Error("Failed to discover users");
        }
        const data: DiscoverUserResult[] = await res.json();
        if (!signal.aborted) setUsers(data);
      } catch {
        if (!signal.aborted) setErrorMessage("Could not load people.");
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    },
    [currentUserId, searchQuery, onlineOnly, genderFilter, selectedInterests]
  );

  // Trigger search whenever filters change (with debounce on text query)
  useEffect(() => {
    const request = new AbortController();
    const timer = setTimeout(() => fetchDiscoverUsers(request.signal), 280);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [fetchDiscoverUsers, retryCount]);

  // Toggle single interest
  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  // Clear all filters back to default
  const handleClearFilters = () => {
    handleSearchChange("");
    setOnlineOnly(false);
    setGenderFilter("any");
    setSelectedInterests([]);
  };

  const hasActiveFilters =
    onlineOnly || genderFilter !== "any" || selectedInterests.length > 0 || !!searchQuery.trim();

  // Send Friend Request
  const handleSendFriendRequest = async (targetUserId: string) => {
    setSendingRequestIds((prev) => ({ ...prev, [targetUserId]: true }));
    try {
      const res = await fetch(`${BACKEND_URL}/friends/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: currentUserId,
          receiverId: targetUserId,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to send friend request");
      }

      setUsers((prev) =>
        prev.map((item) =>
          item.id === targetUserId ? { ...item, relationshipStatus: "pending_sent" } : item
        )
      );
      showNotification("Friend request sent!");
    } catch (err: any) {
      console.error("Send request error:", err);
      showNotification(err.message || "Could not send friend request");
    } finally {
      setSendingRequestIds((prev) => ({ ...prev, [targetUserId]: false }));
    }
  };

  // Accept incoming friend request
  const handleAcceptIncoming = async (targetUserId: string, requestId: string) => {
    setSendingRequestIds((prev) => ({ ...prev, [targetUserId]: true }));
    try {
      await onAcceptRequest(requestId);
      setUsers((prev) =>
        prev.map((item) =>
          item.id === targetUserId ? { ...item, relationshipStatus: "friends" } : item
        )
      );
      showNotification("Friend request accepted!");
    } catch (err: any) {
      showNotification(err.message || "Could not accept request");
    } finally {
      setSendingRequestIds((prev) => ({ ...prev, [targetUserId]: false }));
    }
  };

  return (
    <div className="chirp-workspace">
      <div className="chirp-workspace-inner">
        <header className="chirp-page-intro">
          <h1>Discover People</h1>
        </header>

        <section className="chirp-card chirp-directory-tools" aria-label="Search and filters">
          <div className="chirp-search-field">
            <Search size={19} aria-hidden="true" />
            <input type="search" aria-label="Search members by username" value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)} placeholder="Search by username..." />
          </div>
          <div className="chirp-directory-filters">
            <button type="button" className="chirp-button chirp-button-outline" aria-pressed={onlineOnly} onClick={() => setOnlineOnly(!onlineOnly)}>
              Online only
            </button>
            <select aria-label="Filter by gender" className="chirp-select" value={genderFilter} onChange={(event) => setGenderFilter(event.target.value)}>
              {GENDER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <button type="button" className="chirp-button chirp-button-outline" aria-expanded={showFilterDrawer}
              aria-controls="directory-interests" onClick={() => setShowFilterDrawer(!showFilterDrawer)}>
              Interests{selectedInterests.length > 0 ? ` (${selectedInterests.length})` : ""}
            </button>
            {hasActiveFilters && <button type="button" className="chirp-text-button" onClick={handleClearFilters}>Clear Filters</button>}
          </div>
          {showFilterDrawer && (
            <fieldset className="chirp-interests" id="directory-interests">
              <legend>Filter by interests</legend>
              <div>
                {AVAILABLE_INTERESTS.map((interest) => (
                  <button key={interest} type="button" aria-pressed={selectedInterests.includes(interest)} onClick={() => toggleInterest(interest)}>
                    {interest}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </section>

        {errorMessage ? (
          <div className="chirp-directory-error flex flex-wrap items-center justify-between gap-2">
            <p role="alert">{errorMessage}</p>
            <button type="button" className="chirp-button chirp-button-outline" onClick={() => setRetryCount((count) => count + 1)}>
              Try again
            </button>
          </div>
        ) : isLoading ? (
          <p className="chirp-empty-state" role="status">Loading people...</p>
        ) : users.length === 0 ? (
          <div className="chirp-empty-state">
            <h2>No people found</h2>
            {hasActiveFilters && <p>Try a different username or clear your filters.</p>}
          </div>
        ) : (
          <section className="chirp-directory-results" aria-labelledby="directory-heading">
            <h2 id="directory-heading">Members <span>{users.length}</span></h2>
            <div className="chirp-card chirp-member-list">
              {users.map((user) => {
                const isSending = !!sendingRequestIds[user.id];
                return (
                  <article key={user.id} className="chirp-member">
                    <div className="chirp-member-details">
                      <span className="chirp-avatar" aria-hidden="true">{user.avatar || <UserRound size={23} />}</span>
                      <div>
                        <h3>{user.username || "Anonymous"}</h3>
                        <p className="chirp-member-meta">
                          {user.age && <span>Age {user.age}</span>}
                          {user.language && <span>{user.language}</span>}
                        </p>
                      </div>
                      {user.isOnline && <span className="chirp-online">Online</span>}
                    </div>
                    {!!user.interests?.length && (
                      <div className="chirp-member-interests">
                        {user.interests.slice(0, 3).map((interest) => <span key={interest}>{interest}</span>)}
                        {user.interests.length > 3 && <span>+{user.interests.length - 3}</span>}
                      </div>
                    )}
                    <footer>
                      <button type="button" className="chirp-button chirp-button-quiet" onClick={() => onOpenProfile(user.id)}>View Profile</button>
                      {user.relationshipStatus === "friends" ? (
                        <button type="button" className="chirp-button chirp-button-outline" onClick={() => onOpenPrivateChat(user)}>Chat</button>
                      ) : user.relationshipStatus === "pending_sent" ? (
                        <button type="button" className="chirp-relationship" disabled>Request Sent</button>
                      ) : user.relationshipStatus === "pending_received" && user.incomingRequestId ? (
                        <button type="button" className="chirp-button chirp-button-outline" disabled={isSending}
                          onClick={() => handleAcceptIncoming(user.id, user.incomingRequestId!)}>Accept</button>
                      ) : user.relationshipStatus === "blocked" ? (
                        <span className="chirp-relationship">Blocked</span>
                      ) : (
                        <button type="button" className="chirp-button chirp-button-outline" disabled={isSending}
                          onClick={() => handleSendFriendRequest(user.id)}>
                          {isSending ? "Sending..." : "Add Friend"}
                        </button>
                      )}
                    </footer>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
