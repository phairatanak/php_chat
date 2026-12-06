"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import SidebarNav, { NavSection } from "@/components/chat/SidebarNav";
import ChatList, { FilterTab } from "@/components/chat/ChatList";
import ChatWindow from "@/components/chat/ChatWindow";
import {
  CURRENT_USER,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
} from "@/data/mockChat";
import { Conversation, Message } from "@/types/chat";

export default function ChatDashboardPage() {
  const router = useRouter();

  const [darkMode, setDarkMode] = useState(false);
  const [navSection, setNavSection] = useState<NavSection>("all");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>(
    INITIAL_CONVERSATIONS
  );
  const [activeId, setActiveId] = useState<string>("c_maya");
  const [messagesByConv, setMessagesByConv] =
    useState<Record<string, Message[]>>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState("");
  const [loadingOlder, setLoadingOlder] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? conversations[0],
    [conversations, activeId]
  );

  const activeMessages = useMemo(
    () => (activeConversation ? messagesByConv[activeConversation.id] ?? [] : []),
    [messagesByConv, activeConversation]
  );

  const filteredConversations = useMemo(() => {
    return conversations.filter((conv) => {
      if (navSection === "private" && conv.type !== "private") return false;
      if (navSection === "groups" && conv.type !== "group") return false;
      if (filterTab === "unread" && conv.unreadCount === 0 && !conv.isUnread) {
        return false;
      }
      if (filterTab === "groups" && conv.type !== "group") return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          conv.title.toLowerCase().includes(q) ||
          conv.lastMessage.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [conversations, navSection, filterTab, searchQuery]);

  const handleSelectNav = (section: NavSection) => {
    setNavSection(section);
    if (section === "all") setFilterTab("all");
    if (section === "groups") setFilterTab("groups");
  };

  const handleSelectConversation = (convId: string) => {
    setActiveId(convId);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId ? { ...c, unreadCount: 0, isUnread: false } : c
      )
    );
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeConversation) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newMsg: Message = {
      id: `m_${Date.now()}`,
      conversationId: activeConversation.id,
      senderId: CURRENT_USER.id,
      senderName: CURRENT_USER.name,
      content: text,
      timestamp: nowTime,
      dateGroup: "Today",
      isOwn: true,
      readStatus: "read",
    };

    setMessagesByConv((prev) => ({
      ...prev,
      [activeConversation.id]: [...(prev[activeConversation.id] ?? []), newMsg],
    }));

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? { ...c, lastMessage: text, lastMessageTime: nowTime }
          : c
      )
    );

    setDraft("");
  };

  const handleLoadOlder = () => {
    if (!activeConversation || loadingOlder) return;
    setLoadingOlder(true);

    setTimeout(() => {
      const older: Message = {
        id: `m_old_${Date.now()}`,
        conversationId: activeConversation.id,
        senderId: "u_maya",
        senderName: activeConversation.title,
        senderAvatar: activeConversation.avatar,
        content: "Earlier thread context loaded from history.",
        timestamp: "9:50 AM",
        dateGroup: "Today",
        isOwn: false,
      };
      setMessagesByConv((prev) => ({
        ...prev,
        [activeConversation.id]: [older, ...(prev[activeConversation.id] ?? [])],
      }));
      setLoadingOlder(false);
    }, 300);
  };

  const handleNewConversation = () => {
    const newId = `c_new_${Date.now()}`;
    const newConv: Conversation = {
      id: newId,
      type: "private",
      title: "New Contact",
      subtitle: "Online now",
      initials: "NC",
      status: "online",
      lastMessage: "Start a new conversation...",
      lastMessageTime: "Now",
      unreadCount: 0,
    };
    setConversations((prev) => [newConv, ...prev]);
    setMessagesByConv((prev) => ({ ...prev, [newId]: [] }));
    setActiveId(newId);
  };

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="h-screen w-full overflow-hidden flex bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <SidebarNav
          currentUser={CURRENT_USER}
          navSection={navSection}
          darkMode={darkMode}
          allChatsBadge={4}
          onSelectNav={handleSelectNav}
          onNewConversation={handleNewConversation}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          onLogout={() => router.push("/login")}
        />

        <ChatList
          conversations={filteredConversations}
          activeId={activeConversation?.id ?? ""}
          searchQuery={searchQuery}
          filterTab={filterTab}
          onSearchChange={setSearchQuery}
          onFilterChange={setFilterTab}
          onSelectConversation={handleSelectConversation}
          onNewConversation={handleNewConversation}
        />

        <ChatWindow
          conversation={activeConversation}
          messages={activeMessages}
          draft={draft}
          loadingOlder={loadingOlder}
          onDraftChange={setDraft}
          onSendMessage={handleSendMessage}
          onLoadOlder={handleLoadOlder}
        />
      </div>
    </div>
  );
}