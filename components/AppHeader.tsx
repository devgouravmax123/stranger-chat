"use client";

import { useState } from "react";
import Image from "next/image";
import { Bell, PanelLeft, UserRound } from "lucide-react";
import AppNav, { type SidebarTab } from "./AppNav";
import NotificationDropdown, { type AppNotification } from "./NotificationDropdown";
import ThemeToggle from "./ThemeToggle";

type AppHeaderProps = {
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  pendingRequests: number;
  onOpenProfile: () => void;
  currentUsername?: string | null;
  currentAvatar?: string | null;
  unreadNotificationsCount?: number;
  notifications?: AppNotification[];
  onMarkNotificationAsRead?: (id: string) => void;
  onMarkAllNotificationsAsRead?: () => void;
  onSelectNotification?: (notification: AppNotification) => void;
  onOpenNotifications?: () => void;
};

export default function AppHeader({
  onToggleSidebar, sidebarOpen, activeTab, onSelectTab, pendingRequests, onOpenProfile,
  currentUsername, currentAvatar, unreadNotificationsCount = 0, notifications = [],
  onMarkNotificationAsRead, onMarkAllNotificationsAsRead, onSelectNotification, onOpenNotifications,
}: AppHeaderProps) {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  return (
    <header className="chirp-header">
      <div className="chirp-header-start">
        <button
          type="button"
          className="chirp-icon-button"
          onClick={onToggleSidebar}
          aria-label="Toggle Sidebar Navigation"
          aria-expanded={sidebarOpen}
          aria-controls="chirp-sidebar"
        >
          <PanelLeft size={20} />
        </button>
        <div className="chirp-brand">
          <Image src="/chirp-logo.svg" alt="" width={34} height={34} />
          <span>Chirp</span>
        </div>
      </div>
      {!sidebarOpen && <AppNav activeTab={activeTab} onSelectTab={onSelectTab} pendingRequests={pendingRequests} layout="header" />}
      <div className="chirp-header-actions">
        <ThemeToggle />
        <div className="chirp-notification-anchor">
          <button
            type="button"
            className="chirp-icon-button"
            data-notification-trigger="true"
            onClick={() => {
              if (!isNotificationOpen) onOpenNotifications?.();
              setIsNotificationOpen(!isNotificationOpen);
            }}
            aria-label={unreadNotificationsCount > 0 ? `Notifications (${unreadNotificationsCount} unread)` : "Notifications"}
            aria-expanded={isNotificationOpen}
            aria-controls="chirp-notifications"
          >
            <Bell size={20} />
            {unreadNotificationsCount > 0 && <span className="chirp-alert-count" aria-hidden="true">{Math.min(unreadNotificationsCount, 99)}</span>}
          </button>
          <NotificationDropdown
            isOpen={isNotificationOpen}
            onClose={() => setIsNotificationOpen(false)}
            notifications={notifications}
            unreadCount={unreadNotificationsCount}
            onMarkAsRead={(id) => onMarkNotificationAsRead?.(id)}
            onMarkAllAsRead={() => onMarkAllNotificationsAsRead?.()}
            onSelectNotification={(notification) => {
              setIsNotificationOpen(false);
              onSelectNotification?.(notification);
            }}
          />
        </div>
        <button type="button" onClick={onOpenProfile} className="chirp-profile-button" aria-label="View profile details" title="View profile details">
          <span className="chirp-avatar" aria-hidden="true">{currentAvatar || <UserRound size={17} />}</span>
          <span className="chirp-profile-name">{currentUsername || "Profile"}</span>
        </button>
      </div>
    </header>
  );
}
