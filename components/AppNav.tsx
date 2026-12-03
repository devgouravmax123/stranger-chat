import { Compass, MessageCircle, UsersRound } from "lucide-react";

export type SidebarTab = "chat" | "friends" | "discover" | "search-friends";

const links = [
  { tab: "chat", label: "Chat", title: "Stranger Chat", icon: MessageCircle },
  { tab: "friends", label: "Friends", title: "Friends List & Requests", icon: UsersRound },
  { tab: "discover", label: "Discover", title: "Discover Registered People", icon: Compass },
] as const;

type AppNavProps = {
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  pendingRequests?: number;
  layout: "sidebar" | "header";
};

export default function AppNav({ activeTab, onSelectTab, pendingRequests = 0, layout }: AppNavProps) {
  return (
    <nav aria-label={layout === "sidebar" ? "Sidebar navigation" : "Main navigation"} className={`chirp-nav chirp-nav-${layout}`}>
      {links.map(({ tab, label, title, icon: Icon }) => (
        <button
          key={tab}
          type="button"
          title={title}
          aria-current={activeTab === tab || (activeTab === "search-friends" && tab === "discover") ? "page" : undefined}
          onClick={() => onSelectTab(tab)}
        >
          <Icon size={18} aria-hidden="true" />
          <span>{label}</span>
          {tab === "friends" && pendingRequests > 0 && <span className="chirp-nav-count">{pendingRequests}</span>}
        </button>
      ))}
    </nav>
  );
}
