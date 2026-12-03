"use client";

import { useEffect, useState } from "react";
import { FileText, Globe2, Settings2, Trash2, UserRound, X } from "lucide-react";
import Image from "next/image";
import AppNav, { type SidebarTab } from "./AppNav";

type AppSidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  onOpenEditProfile: () => void;
  pendingRequestsCount?: number;
  onDeleteAccount?: () => void;
};

export default function AppSidebar({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  onOpenEditProfile,
  pendingRequestsCount = 0,
  onDeleteAccount,
}: AppSidebarProps) {
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsSubView, setSettingsSubView] = useState<"main" | "privacy" | "community">("main");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen || showSettingsModal || showConfirmDelete) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose, showSettingsModal, showConfirmDelete]);

  const selectTab = (tab: SidebarTab) => {
    onSelectTab(tab);
    if (window.matchMedia("(max-width: 767px)").matches) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <aside id="chirp-sidebar" aria-label="Workspace" hidden={!isOpen} className="chirp-sidebar">
        <div className="chirp-sidebar-mobile-brand">
          <div className="chirp-brand">
            <Image src="/chirp-logo.svg" alt="" width={32} height={32} />
            <span>Chirp</span>
          </div>
          <button type="button" className="chirp-icon-button" aria-label="Close sidebar" onClick={onClose}><X size={20} /></button>
        </div>
        <AppNav activeTab={activeTab} onSelectTab={selectTab} pendingRequests={pendingRequestsCount} layout="sidebar" />
        <div className="chirp-sidebar-footer">
          <button type="button" onClick={onOpenEditProfile} title="Edit Profile" aria-label="Edit Profile">
            <UserRound size={18} /> Edit profile
          </button>
          <button type="button" onClick={() => setShowSettingsModal(true)} title="Settings" aria-label="Application settings">
            <Settings2 size={18} /> Settings
          </button>
        </div>
      </aside>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => {
            setShowSettingsModal(false);
            setSettingsSubView("main");
          }}
        >
          <div
            className={`w-full ${
              settingsSubView === "privacy" ? "max-w-lg" : "max-w-sm"
            } chirp-card max-h-[calc(100dvh-2rem)] overflow-y-auto p-4 sm:p-6`}
            onClick={(e) => e.stopPropagation()}
          >
            {settingsSubView === "main" && (
              <>
                <div className="flex items-center justify-between pb-3 border-b border-chirp-line">
                  <h3 id="settings-modal-title" className="text-sm font-bold text-foreground flex items-center gap-2">
                    Application Settings
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSettingsModal(false);
                      setSettingsSubView("main");
                    }}
                    aria-label="Close application settings"
                    className="chirp-icon-button"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="py-4 space-y-2 text-sm text-foreground">
                  {/* Navigation item to Privacy Policy */}
                  <button
                    type="button"
                    onClick={() => setSettingsSubView("privacy")}
                    className="chirp-button chirp-button-quiet w-full justify-start"
                  >
                    <span className="flex items-center gap-2">
                      <FileText size={17} aria-hidden="true" />
                      <span>Privacy Policy</span>
                    </span>
                  </button>

                  {/* Navigation item to Community */}
                  <button
                    type="button"
                    onClick={() => setSettingsSubView("community")}
                    className="chirp-button chirp-button-quiet w-full justify-start"
                  >
                    <span className="flex items-center gap-2">
                      <Globe2 size={17} aria-hidden="true" />
                      <span>Community</span>
                    </span>
                  </button>
                </div>

                {/* Account Actions */}
                <div className="pt-2 pb-3 border-t border-chirp-line">
                  <button
                    type="button"
                    onClick={() => setShowConfirmDelete(true)}
                    className="w-full py-2.5 px-3 rounded-xl bg-chirp-error-surface hover:bg-chirp-error-surface border border-chirp-error-line text-xs font-semibold text-chirp-error hover:text-chirp-error flex items-center justify-center gap-2 transition"
                  >
                    <Trash2 size={16} /> Log Out & Delete Account
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setSettingsSubView("main");
                  }}
                  className="w-full py-2 rounded-xl bg-chirp-subtle hover:bg-chirp-tint text-xs font-semibold text-foreground transition"
                >
                  Close
                </button>
              </>
            )}

            {settingsSubView === "privacy" && (
              <div className="flex flex-col max-h-[80vh]">
                <div className="flex items-center justify-between pb-3 border-b border-chirp-line shrink-0">
                  <button
                    type="button"
                    onClick={() => setSettingsSubView("main")}
                    className="flex items-center gap-1.5 text-xs text-chirp-muted hover:text-foreground transition font-medium"
                  >
                    <span>←</span>
                    <span>Back</span>
                  </button>
                  <h3 id="settings-modal-title" className="text-sm font-bold text-foreground">
                    Privacy Policy
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSettingsModal(false);
                      setSettingsSubView("main");
                    }}
                    aria-label="Close application settings"
                    className="chirp-icon-button"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="py-4 overflow-y-auto space-y-3.5 text-xs text-foreground leading-relaxed pr-1 scrollbar-thin">
                  <h1 className="text-base font-bold text-foreground">Chirp Privacy Policy</h1>

                  <p>
                    Chirp allows users to create profiles, discover people, connect based on interests, and communicate with other users.
                  </p>

                  <div>
                    <p className="font-semibold text-foreground mb-1.5">We may collect information you provide, such as:</p>
                    <ul className="list-disc list-inside space-y-1 text-chirp-muted pl-1">
                      <li>username</li>
                      <li>age</li>
                      <li>gender</li>
                      <li>avatar</li>
                      <li>interests</li>
                      <li>messages and other information you choose to share</li>
                    </ul>
                  </div>

                  <div>
                    <p className="font-semibold text-foreground mb-1.5">We use this information to:</p>
                    <ul className="list-disc list-inside space-y-1 text-chirp-muted pl-1">
                      <li>create and display your profile</li>
                      <li>match you with people</li>
                      <li>provide Discover People</li>
                      <li>provide chat, friend, voice, image and video features</li>
                      <li>maintain security and prevent misuse</li>
                    </ul>
                  </div>

                  <p>Information included in your profile may be visible to other Chirp users.</p>

                  <p>
                    You are responsible for the personal information and content you choose to share with other users. Do not share passwords, financial information, government IDs, or other sensitive information with strangers.
                  </p>

                  <p>Chirp may use third-party services required to operate the platform.</p>

                  <p>You may delete your Chirp account using the account-deletion feature available in the application.</p>

                  <p>
                    By using Chirp, you understand that information you voluntarily share with another user may be outside Chirp&apos;s control once that user receives or copies it.
                  </p>

                  <div className="pt-2 border-t border-chirp-line text-[11px] text-chirp-muted font-medium">
                    Last updated: September 19, 2026
                  </div>
                </div>

                <div className="pt-3 border-t border-chirp-line shrink-0">
                  <button
                    type="button"
                    onClick={() => setSettingsSubView("main")}
                    className="w-full py-2 rounded-xl bg-chirp-subtle hover:bg-chirp-tint text-xs font-semibold text-foreground transition"
                  >
                    Back to Settings
                  </button>
                </div>
              </div>
            )}

            {settingsSubView === "community" && (
              <div className="flex flex-col">
                <div className="flex items-center justify-between pb-3 border-b border-chirp-line shrink-0">
                  <button
                    type="button"
                    onClick={() => setSettingsSubView("main")}
                    className="flex items-center gap-1.5 text-xs text-chirp-muted hover:text-foreground transition font-medium"
                  >
                    <span>←</span>
                    <span>Back</span>
                  </button>
                  <h3 id="settings-modal-title" className="text-sm font-bold text-foreground">
                    Community
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSettingsModal(false);
                      setSettingsSubView("main");
                    }}
                    aria-label="Close application settings"
                    className="chirp-icon-button"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="py-4">
                  <a
                    href="https://www.instagram.com/chirp_chat/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow Chirp on Instagram"
                    className="chirp-button chirp-button-outline"
                    title="Follow Chirp on Instagram"
                  >
                    Follow Chirp on Instagram
                  </a>
                </div>

                <div className="pt-3 border-t border-chirp-line shrink-0">
                  <button
                    type="button"
                    onClick={() => setSettingsSubView("main")}
                    className="w-full py-2 rounded-xl bg-chirp-subtle hover:bg-chirp-tint text-xs font-semibold text-foreground transition"
                  >
                    Back to Settings
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {showConfirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setShowConfirmDelete(false)}
        >
          <div
            className="chirp-card max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pb-3 border-b border-chirp-line">
              <h3 id="delete-account-modal-title" className="text-base font-bold text-foreground">Delete your account?</h3>
              <p className="text-[11px] text-chirp-error">This action cannot be undone.</p>
            </div>

            <div className="py-4 text-xs text-foreground space-y-2 leading-relaxed">
              <p className="text-chirp-muted font-medium">This will permanently delete your:</p>
              <ul className="list-disc list-inside space-y-1 text-foreground text-[11px]">
                <li>Profile & preferences</li>
                <li>Friends & friend requests</li>
                <li>Private 1-to-1 chats & messages</li>
                <li>Stranger-chat history & media</li>
                <li>Notifications & settings</li>
              </ul>
              <p className="text-[11px] text-chirp-muted pt-1">
                You will be logged out and returned to Create Profile.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-chirp-line">
              <button
                type="button"
                onClick={() => setShowConfirmDelete(false)}
                className="chirp-button chirp-button-outline flex-1"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmDelete(false);
                  setShowSettingsModal(false);
                  onDeleteAccount?.();
                }}
                className="chirp-button chirp-button-danger flex-1"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
