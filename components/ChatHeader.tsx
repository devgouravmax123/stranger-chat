"use client";

import { useState } from "react";
import { ArrowLeft, Ellipsis, Flag, ShieldBan, SkipForward, UserRound, Video, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

type ChatHeaderProps = {
  status?: "online" | "offline" | "connecting" | "disconnected";
  onViewProfile: () => void;
  strangerAvatar?: string | null;
  onSkip?: () => void;
  onReport?: () => void;
  onBlock?: () => void;
  onBack?: () => void;
  onEndChat: () => void;
  onStartVideoCall?: () => void;
  isVideoCallActive?: boolean;
  isVideoCallDisabled?: boolean;
};

const statusLabels = {
  online: "Online",
  offline: "Offline",
  connecting: "Connecting?",
  disconnected: "Stranger disconnected",
};

export default function ChatHeader({
  status = "online", onViewProfile, strangerAvatar, onSkip, onReport, onBlock, onBack,
  onEndChat, onStartVideoCall, isVideoCallActive = false, isVideoCallDisabled = false,
}: ChatHeaderProps) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="chirp-chat-header">
      {onBack && (
        <button type="button" className="chirp-icon-button" onClick={onBack} title="Back" aria-label="Back">
          <ArrowLeft size={19} />
        </button>
      )}
      <div className="chirp-chat-person">
        <button type="button" className="chirp-avatar" onClick={onViewProfile} title="View Stranger Profile" aria-label="View stranger profile">
          {strangerAvatar || <UserRound size={20} />}
        </button>
        <div className="min-w-0">
          <h1>Stranger Chat</h1>
          <p className={status === "online" ? "chirp-presence" : ""}>{statusLabels[status]}</p>
        </div>
      </div>
      <div className="chirp-chat-actions">
        <ThemeToggle className="chirp-chat-theme-toggle" />
        {onStartVideoCall && (
          <button type="button" className="chirp-icon-button" onClick={onStartVideoCall}
            disabled={isVideoCallDisabled || isVideoCallActive || status === "disconnected"}
            aria-label="Start video call" title={isVideoCallActive ? "Video call in progress" : "Start video call"}>
            <Video size={20} />
          </button>
        )}
        {onSkip && (
          <button type="button" className="chirp-icon-button" onClick={onSkip} title="Next Stranger" aria-label="Next Stranger">
            <SkipForward size={19} />
          </button>
        )}
        {(onReport || onBlock) && (
          <div className="relative" onKeyDown={(event) => {
            if (event.key === "Escape") setShowMenu(false);
          }}>
            <button type="button" className="chirp-icon-button" onClick={() => setShowMenu(!showMenu)} title="Safety options" aria-label="Safety options" aria-expanded={showMenu}>
              <Ellipsis size={21} />
            </button>
            {showMenu && (
              <div className="chirp-safety-menu">
                {onReport && <button type="button" onClick={() => { setShowMenu(false); onReport(); }}><Flag size={16} /> Report Stranger</button>}
                {onBlock && <button type="button" onClick={() => { setShowMenu(false); onBlock(); }}><ShieldBan size={16} /> Block Stranger</button>}
              </div>
            )}
          </div>
        )}
        <button type="button" className="chirp-icon-button chirp-end-chat" onClick={onEndChat} title="End Chat" aria-label="End Chat">
          <X size={21} />
        </button>
      </div>
    </header>
  );
}
