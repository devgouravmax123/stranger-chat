"use client";

import { useEffect, useRef } from "react";
import { Bell, MessageCircle, UserRoundPlus, UsersRound } from "lucide-react";

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  body: string;
  data?: string | null;
  isRead: boolean;
  createdAt: string;
};

type NotificationDropdownProps = {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  unreadCount: number;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onSelectNotification: (notification: AppNotification) => void;
};

export default function NotificationDropdown({
  isOpen, onClose, notifications, unreadCount, onMarkAsRead, onMarkAllAsRead, onSelectNotification,
}: NotificationDropdownProps) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const trigger = document.querySelector<HTMLButtonElement>("[data-notification-trigger]");
    const handleClickOutside = (event: MouseEvent) => {
      if (event.target instanceof Node && !trigger?.contains(event.target) && !panelRef.current?.contains(event.target)) onClose();
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        trigger?.focus();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <section ref={panelRef} id="chirp-notifications" className="chirp-notifications" aria-labelledby="chirp-notifications-title">
      <header>
        <div>
          <h2 id="chirp-notifications-title">Notifications</h2>
          {unreadCount > 0 && <span className="chirp-nav-count">{unreadCount} unread</span>}
        </div>
        {unreadCount > 0 && <button type="button" onClick={onMarkAllAsRead}>Mark all as read</button>}
      </header>
      {notifications.length === 0 ? (
        <div className="chirp-notification-empty">
          <span className="chirp-icon-tile"><Bell size={20} /></span>
          <strong>No notifications yet</strong>
          <p>Friend requests and messages will appear here.</p>
        </div>
      ) : (
        <ul>
          {notifications.map((notification) => {
            const Icon = notification.type === "FRIEND_REQUEST" ? UserRoundPlus
              : notification.type === "FRIEND_ACCEPTED" ? UsersRound : MessageCircle;
            return (
              <li key={notification.id}>
                <button type="button" data-unread={!notification.isRead || undefined} onClick={() => {
                  if (!notification.isRead) onMarkAsRead(notification.id);
                  onSelectNotification(notification);
                }}>
                  <span className="chirp-icon-tile" aria-hidden="true"><Icon size={17} /></span>
                  <span className="chirp-notification-copy">
                    <strong>{notification.title}</strong>
                    <small>{notification.body}</small>
                  </span>
                  <time dateTime={notification.createdAt}>
                    {new Date(notification.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                  </time>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
