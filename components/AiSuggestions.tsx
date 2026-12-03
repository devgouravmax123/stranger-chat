"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BACKEND_URL } from "@/lib/api-config";
import type { Message } from "./MessageList";

const starters = [
  "What have you been enjoying lately?",
  "What's a song you always come back to?",
  "What do you like doing on a free afternoon?",
  "What made you laugh this week?",
  "Is there a place you'd love to visit?",
  "What's a hobby you've always wanted to try?",
  "What's a film or show you'd recommend?",
  "What's something you're looking forward to?",
  "What's one small thing that made your day better?",
];

type AiSuggestionsProps = {
  conversationId?: string | null;
  messages: Message[];
  currentUserId?: string;
  onSelectSuggestion: (suggestionText: string) => void;
  disabled?: boolean;
};

type Ideas = {
  items: string[];
  source: "ai" | "starters";
  note?: string;
};

type SuggestionsResponse = {
  suggestions?: unknown;
  cooldownSeconds?: number;
  cooldownRemaining?: number;
  error?: string;
};

function isSuggestions(value: unknown): value is string[] {
  return Array.isArray(value) && value.length === 3 &&
    value.every((item) => typeof item === "string" && item.trim().length > 0);
}

export default function AiSuggestions({
  conversationId,
  messages,
  currentUserId,
  onSelectSuggestion,
  disabled = false,
}: AiSuggestionsProps) {
  const [ideas, setIdeas] = useState<Ideas | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const requestRef = useRef<AbortController | null>(null);
  const previousIdeas = useRef<string[]>([]);
  const starterIndex = useRef(0);

  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setTimeout(() => setCooldownSeconds((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldownSeconds]);

  function showStarters(note: string) {
    const offset = starterIndex.current;
    const items = starters.slice(offset, offset + 3);
    starterIndex.current = (offset + 3) % starters.length;
    setIdeas({ items, source: "starters", note });
    setIsExpanded(true);
  }

  async function getIdeas() {
    if (requestRef.current || cooldownSeconds > 0 || disabled) return;

    const context = messages
      .filter((message) => !message.deletedAt && (!message.type || message.type === "text") && message.text.trim())
      .slice(-15)
      .map(({ sender, text }) => ({ sender, text: text.trim().slice(0, 300) }));

    if (context.length < 3) {
      showStarters("Send three text messages to get ideas based on this chat.");
      return;
    }
    if (!currentUserId) {
      showStarters("AI ideas will be available once your session connects.");
      return;
    }

    const request = new AbortController();
    requestRef.current = request;
    setIsLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/ai/conversation-suggestions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(20000)]),
        body: JSON.stringify({
          conversationId: conversationId || undefined,
          messages: context,
          userId: currentUserId,
          previousSuggestions: previousIdeas.current,
        }),
      });
      const data: SuggestionsResponse = await response.json();
      if (request.signal.aborted) return;

      if (response.ok && isSuggestions(data.suggestions)) {
        setIdeas({ items: data.suggestions, source: "ai" });
        setIsExpanded(true);
        previousIdeas.current = [...previousIdeas.current, ...data.suggestions].slice(-9);
        setCooldownSeconds(data.cooldownSeconds ?? 10);
      } else {
        if (response.status === 429 && data.cooldownRemaining) {
          setCooldownSeconds(data.cooldownRemaining);
        }
        showStarters(response.status === 429 && data.error ? data.error : "AI ideas are unavailable right now.");
      }
    } catch {
      if (!request.signal.aborted) showStarters("AI ideas are unavailable right now.");
    } finally {
      requestRef.current = null;
      if (!request.signal.aborted) setIsLoading(false);
    }
  }

  return (
    <section aria-label="Conversation ideas" className="shrink-0 border-t border-chirp-line bg-chirp-panel px-3 text-xs">
      <div className="flex min-h-10 items-center justify-between gap-2">
        <span className="font-medium text-chirp-muted">Conversation ideas</span>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={getIdeas}
            disabled={isLoading || cooldownSeconds > 0 || disabled}
            className="chirp-text-button"
            title="AI ideas use recent text messages from this chat"
          >
            {isLoading ? "Generating..." : cooldownSeconds > 0 ? `Wait ${cooldownSeconds}s` : ideas?.source === "ai" ? "Refresh ideas" : "Get ideas"}
          </button>
          {ideas && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="chirp-icon-button size-8!"
              aria-label="Toggle suggestions"
              aria-expanded={isExpanded}
              title={isExpanded ? "Hide suggestions" : "Show suggestions"}
            >
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          )}
        </div>
      </div>
      {isExpanded && ideas && (
        <div className="max-h-[min(36dvh,13rem)] overflow-y-auto pb-2">
          {ideas.note && <p role="status" className="mb-2 text-chirp-muted">{ideas.note}</p>}
          <ul aria-label={ideas.source === "starters" ? "Conversation starters" : "AI suggestions"} className="grid gap-2 sm:grid-cols-3">
            {ideas.items.map((idea, index) => (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSuggestion(idea);
                    setIsExpanded(false);
                  }}
                  disabled={disabled}
                  className="min-h-10 w-full rounded-lg border border-chirp-line px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-chirp-subtle disabled:opacity-50"
                  title="Insert into message"
                >
                  {idea}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
