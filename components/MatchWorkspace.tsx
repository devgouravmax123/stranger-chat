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
        <section className="chirp-card chirp-match-panel" aria-labelledby="match-heading">
          <div>
            <h1 id="match-heading">Stranger Chat</h1>
            {hasActiveChat || searching ? (
              <div className="chirp-match-status" role="status">
                {hasActiveChat ? "Your chat is still open" : noMatch ? "No one is live right now" : "Looking for a stranger..."}
              </div>
            ) : (
              <p className="chirp-match-status">Get matched for a private, one-on-one conversation.</p>
            )}
          </div>
          <div className="chirp-match-actions">
            {hasActiveChat ? (
              <button type="button" className="chirp-button chirp-button-accent" onClick={onReturn}>
                Return to Chat
              </button>
            ) : !searching ? (
              <button type="button" className="chirp-button chirp-button-accent" onClick={onFind}>
                Find a Stranger
              </button>
            ) : (
              <>
                {noMatch ? (
                  <button type="button" className="chirp-button chirp-button-accent" onClick={onKeepWaiting}>Keep Waiting</button>
                ) : (
                  <span className="chirp-search-time" aria-label={`Searching for ${elapsed} seconds`}>
                    <span className="chirp-spinner" aria-hidden="true" /> {elapsedLabel}
                  </span>
                )}
                <button type="button" className="chirp-button chirp-button-quiet" onClick={onCancel}>Cancel Search</button>
              </>
            )}
          </div>
        </section>

        <div className="chirp-match-details">
          <section className="chirp-card chirp-preferences" aria-labelledby="preferences-heading">
            <div className="chirp-section-heading">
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
                    {interest}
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
              <h2 id="connections-heading">Connections</h2>
            </div>
            <button type="button" onClick={onOpenDiscover}>
              <strong>Discover People</strong>
            </button>
            <button type="button" onClick={onOpenFriends}>
              <span>
                <strong>Friends &amp; Requests</strong>
                {pendingRequests > 0 && <small>{pendingRequests} pending {pendingRequests === 1 ? "request" : "requests"}</small>}
              </span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
