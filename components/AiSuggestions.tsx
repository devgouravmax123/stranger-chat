"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BACKEND_URL } from "@/lib/api-config";

type MessageLike = {
  sender: string;
  text?: string;
  type?: string;
};

type AiSuggestionsProps = {
  conversationId?: string | null;
  messages: MessageLike[];
  currentUserId?: string;
  onSelectSuggestion: (suggestionText: string) => void;
  disabled?: boolean;
};

export default function AiSuggestions({
  conversationId,
  messages,
  currentUserId,
  onSelectSuggestion,
  disabled = false,
}: AiSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  // References to protect against async race conditions and track per-match repetition
  const conversationIdRef = useRef(conversationId);
  conversationIdRef.current = conversationId;

  const previousSuggestionsRef = useRef<string[]>([]);
  const cooldownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ==========================================
  // CONVERSATION ISOLATION: RESET ON NEW MATCH
  // ==========================================
  useEffect(() => {
    setSuggestions([]);
    setIsExpanded(false);
    setIsLoading(false);
    setErrorMessage(null);
    setInfoMessage(null);
    setCooldownSeconds(0);
    previousSuggestionsRef.current = [];

    if (cooldownTimerRef.current) {
      clearInterval(cooldownTimerRef.current);
    }
  }, [conversationId]);

  // ==========================================
  // COOLDOWN COUNTDOWN TIMER
  // ==========================================
  useEffect(() => {
    if (cooldownSeconds > 0) {
      cooldownTimerRef.current = setInterval(() => {
        setCooldownSeconds((prev) => {
          if (prev <= 1) {
            if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
    };
  }, [cooldownSeconds]);

  // Filter meaningful text messages (ignores audio, image, placeholder texts)
  const getMeaningfulTextMessages = () => {
    return (messages || []).filter((m) => {
      if (!m || !m.text) return false;
      if (m.type === "audio" || m.type === "image") return false;
      const t = m.text.trim();
      return (
        t.length > 0 &&
        t !== "📷 Photo message" &&
        t !== "🎙️ Voice message"
      );
    });
  };

  // ==========================================
  // EXPLICIT USER ACTION: REFRESH IDEAS
  // ==========================================
  const handleFetchSuggestions = async () => {
    if (isLoading || cooldownSeconds > 0 || disabled) return;

    const meaningfulTextMessages = getMeaningfulTextMessages();

    // STATE 1: Empty chat (0 messages)
    if (meaningfulTextMessages.length === 0) {
      setErrorMessage(null);
      setInfoMessage("Start chatting first, then I can suggest topics based on your conversation.");
      return;
    }

    // STATE 2: Not enough context (1 or 2 messages)
    if (meaningfulTextMessages.length < 3) {
      setErrorMessage(null);
      setInfoMessage("Chat a little more and I'll find some ideas for you.");
      return;
    }

    // Capture match ID to guard against async race conditions
    const activeMatchId = conversationId;

    // Resolve authentic user ID (prefer prop, fallback to session/local storage)
    const activeUserId =
      currentUserId && currentUserId !== "me" && currentUserId !== "anonymous"
        ? currentUserId
        : typeof window !== "undefined"
        ? sessionStorage.getItem("sc_user_id") ||
          sessionStorage.getItem("sc_session_user_id") ||
          localStorage.getItem("sc_auth_user_id") ||
          localStorage.getItem("sc_last_user_id") ||
          undefined
        : undefined;

    // STATE 4: Generating...
    setIsLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);

    const cleanedContext = meaningfulTextMessages.slice(-15).map((m) => ({
      sender:
        m.sender === "me" || (activeUserId && m.sender === activeUserId)
          ? "me"
          : "stranger",
      text: m.text!.trim().slice(0, 300),
    }));

    try {
      const response = await fetch(
        `${BACKEND_URL}/ai/conversation-suggestions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            conversationId: activeMatchId || undefined,
            messages: cleanedContext,
            userId: activeUserId,
            previousSuggestions: previousSuggestionsRef.current,
          }),
        }
      );

      const data = await response.json();

      // ASYNC RACE CONDITION GUARD:
      // If user switched to another stranger match while request was in flight, discard response!
      if (activeMatchId !== conversationIdRef.current) {
        return;
      }

      // FAILURE: If request fails, show error and do NOT start cooldown
      if (!response.ok) {
        setIsLoading(false);
        if (response.status === 429 && data.cooldownRemaining) {
          setCooldownSeconds(data.cooldownRemaining);
          setErrorMessage(
            data.error || "Please wait before requesting new suggestions."
          );
        } else {
          // Failure: NO cooldown, user can retry
          setCooldownSeconds(0);
          setErrorMessage(
            data.error || "Couldn't generate suggestions right now. Please try again."
          );
        }
        return;
      }

      if (data.message && (!data.suggestions || data.suggestions.length === 0)) {
        setIsLoading(false);
        setInfoMessage(data.message);
        return;
      }

      // SUCCESS: Valid suggestions received!
      if (Array.isArray(data.suggestions) && data.suggestions.length === 3) {
        setSuggestions(data.suggestions);
        setIsExpanded(true);
        // Track suggestions to avoid repetition within this match
        previousSuggestionsRef.current = [
          ...previousSuggestionsRef.current,
          ...data.suggestions,
        ].slice(-9);

        // ONLY START COOLDOWN ON SUCCESS (10s)
        setCooldownSeconds(data.cooldownSeconds || 10);
      } else {
        setCooldownSeconds(0);
        setErrorMessage("Couldn't generate suggestions right now. Please try again.");
      }
    } catch (err) {
      if (activeMatchId === conversationIdRef.current) {
        setCooldownSeconds(0);
        setErrorMessage("Couldn't generate suggestions right now. Please try again.");
      }
    } finally {
      if (activeMatchId === conversationIdRef.current) {
        setIsLoading(false);
      }
    }
  };

  const handleSuggestionClick = (text: string) => {
    onSelectSuggestion(text);
  };

  return (
    <div className="border-t border-chirp-line bg-chirp-panel px-3 py-2 text-xs">
      {/* Top action bar */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-chirp-muted">Conversation ideas</span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleFetchSuggestions}
            disabled={isLoading || cooldownSeconds > 0 || disabled}
            className="chirp-text-button flex items-center gap-2"
            title={
              cooldownSeconds > 0
                ? `Wait ${cooldownSeconds}s`
                : "Get suggestions based on your conversation"
            }
          >
            {isLoading ? (
              <>
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                <span>Generating...</span>
              </>
            ) : cooldownSeconds > 0 ? (
              <span>Wait {cooldownSeconds}s</span>
            ) : (
              <span>{suggestions.length ? "Refresh ideas" : "Get ideas"}</span>
            )}
          </button>

          {suggestions.length > 0 && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="rounded-md p-1 text-chirp-muted hover:bg-chirp-subtle hover:text-foreground"
              title={isExpanded ? "Collapse suggestions" : "Expand suggestions"}
              aria-label="Toggle suggestions"
              aria-expanded={isExpanded}
            >
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          )}
        </div>
      </div>

      {/* Info message: e.g. "Start chatting first..." or "Chat a little more..." */}
      {infoMessage && (
        <div className="mt-2 flex items-center justify-between rounded-lg bg-chirp-tint border border-chirp-line px-2.5 py-1.5 text-[11px] text-chirp-accent animate-fadeIn">
          <span>{infoMessage}</span>
          <button
            type="button"
            onClick={() => setInfoMessage(null)}
            className="chirp-icon-button" aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error message: e.g. "Couldn't generate suggestions right now. Please try again." */}
      {errorMessage && (
        <div className="mt-2 flex items-center justify-between rounded-lg bg-chirp-error-surface border border-chirp-error-line px-2.5 py-1.5 text-[11px] text-chirp-error animate-fadeIn">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="chirp-icon-button" aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Suggestions List */}
      {isExpanded && suggestions.length > 0 && (
        <div className="mt-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {suggestions.map((item, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleSuggestionClick(item)}
                disabled={disabled}
                className="rounded-lg border border-chirp-line px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-chirp-subtle disabled:opacity-50"
                title="Insert into message"
              >
                <span className="leading-snug">
                  {item}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
