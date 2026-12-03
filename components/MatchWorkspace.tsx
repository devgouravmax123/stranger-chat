import Image from "next/image";
import { Compass, Globe2, MessageCircle, Shuffle, SlidersHorizontal, UsersRound } from "lucide-react";
import { CANONICAL_GOALS } from "@/lib/interests";

type MatchWorkspaceProps = {
  mode: "idle" | "searching" | "no-one-live" | "keep-waiting";
  waiting: boolean;
  elapsed: number;
  hasActiveChat: boolean;
  pendingRequests: number;
  language: string;
  goal: string;
  interests: string[];
  availableInterests: readonly string[];
  savingPreferences: boolean;
  onFind: () => void;
  onReturn: () => void;
  onCancel: () => void;
  onKeepWaiting: () => void;
  onOpenDiscover: () => void;
  onOpenFriends: () => void;
  onLanguageChange: (value: string) => void;
  onGoalChange: (value: string) => void;
  onToggleInterest: (interest: string) => void;
  onSavePreferences: () => void;
};

const languages = ["English", "Hindi", "Kannada", "Telugu", "Tamil", "Spanish"];

export default function MatchWorkspace({
  mode, waiting, elapsed, hasActiveChat, pendingRequests, language, goal, interests,
  availableInterests, savingPreferences, onFind, onReturn, onCancel, onKeepWaiting,
  onOpenDiscover, onOpenFriends, onLanguageChange, onGoalChange, onToggleInterest,
  onSavePreferences,
}: MatchWorkspaceProps) {
  const searching = waiting || mode !== "idle";
  const noMatch = mode === "no-one-live";
  const elapsedLabel = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  return (
    <div className="chirp-workspace">
      <div className="chirp-workspace-inner">
        <header className="chirp-page-intro">
          <h1>Stranger Chat</h1>
          <p>Get matched for a private, one-on-one conversation.</p>
        </header>

        <section className="chirp-match-hero" aria-labelledby="match-heading">
          <div className="chirp-match-content">
            <div role="status">
              <h2 id="match-heading">
                {hasActiveChat ? "Your chat is still open" : noMatch ? "No one is live right now" : searching ? "Looking for a stranger..." : "Meet someone new"}
              </h2>
              <p>
                {hasActiveChat ? "Pick up where you left off." : noMatch ? "Stay in the queue or discover people on Chirp." : searching ? "We’ll connect you as soon as someone is available." : "Start with a hello. Let your interests guide who you meet."}
              </p>
            </div>
            <div className="chirp-match-actions">
              {hasActiveChat ? (
                <button type="button" className="chirp-button chirp-button-on-dark" onClick={onReturn}>
                  <MessageCircle size={17} /> Return to Chat
                </button>
              ) : !searching ? (
                <button type="button" className="chirp-button chirp-button-on-dark" onClick={onFind}>
                  <Shuffle size={17} /> Find a Stranger
                </button>
              ) : (
                <>
                  {noMatch ? (
                    <button type="button" className="chirp-button chirp-button-on-dark" onClick={onKeepWaiting}>Keep Waiting</button>
                  ) : (
                    <span className="chirp-search-time" aria-label={`Searching for ${elapsed} seconds`}>
                      <span className="chirp-spinner" aria-hidden="true" /> {elapsedLabel}
                    </span>
                  )}
                  <button type="button" className="chirp-button chirp-button-quiet-on-dark" onClick={onCancel}>Cancel Search</button>
                </>
              )}
            </div>
          </div>
          <Image className="chirp-match-art" src="/chirp-conversation.webp" alt="" width={680} height={510} preload sizes="(min-width: 900px) 410px, (min-width: 580px) 290px, 140px" />
        </section>

        <div className="chirp-match-details">
          <section className="chirp-card chirp-preferences" aria-labelledby="preferences-heading">
            <div className="chirp-section-heading">
              <span className="chirp-icon-tile"><SlidersHorizontal size={19} /></span>
              <h2 id="preferences-heading">Match preferences</h2>
            </div>
            <div className="chirp-preferences-grid">
              <label htmlFor="pref-language">
                Language
                <select className="chirp-select" id="pref-language" value={language} onChange={(event) => onLanguageChange(event.target.value)}>
                  {languages.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
              <label htmlFor="pref-goal">
                What are you looking for?
                <select className="chirp-select" id="pref-goal" value={goal} onChange={(event) => onGoalChange(event.target.value)}>
                  {CANONICAL_GOALS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>
            </div>
            <fieldset className="chirp-interests">
              <legend>Interests</legend>
              <div>
                {availableInterests.map((interest) => (
                  <button key={interest} type="button" aria-pressed={interests.includes(interest)} onClick={() => onToggleInterest(interest)}>
                    #{interest}
                  </button>
                ))}
              </div>
            </fieldset>
            <footer>
              <button type="button" className="chirp-button chirp-button-outline" disabled={savingPreferences} onClick={onSavePreferences}>
                {savingPreferences ? "Saving…" : "Save Preferences"}
              </button>
            </footer>
          </section>

          <section className="chirp-card chirp-shortcuts" aria-labelledby="connections-heading">
            <div className="chirp-section-heading">
              <span className="chirp-icon-tile chirp-icon-mint"><Globe2 size={19} /></span>
              <h2 id="connections-heading">Connections</h2>
            </div>
            <button type="button" onClick={onOpenDiscover}>
              <Compass size={21} />
              <span><strong>Discover People</strong><small>Browse profiles and find shared interests.</small></span>
            </button>
            <button type="button" onClick={onOpenFriends}>
              <UsersRound size={21} />
              <span>
                <strong>Friends &amp; Requests</strong>
                <small>{pendingRequests > 0 ? `${pendingRequests} pending ${pendingRequests === 1 ? "request" : "requests"}` : "Open a private chat or manage requests."}</small>
              </span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
