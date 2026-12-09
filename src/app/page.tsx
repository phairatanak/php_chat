
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import { Menu, ArrowLeft, MessagesSquare } from "lucide-react";
import SidebarNav, { NavSection } from "@/components/chat/SidebarNav";
import ChatList, { FilterTab } from "@/components/chat/ChatList";
import ChatWindow from "@/components/chat/ChatWindow";
import NewChatModal from "@/components/chat/NewChatModal";
import {
  CURRENT_USER,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
} from "@/data/mockChat";
import { Conversation, Message, User } from "@/types/chat";
import {
  authApi,
  authStorage,
  conversationsApi,
  messagesApi,
  usersApi,
} from "@/lib/api";

const PROFILE_STORAGE_KEY = "chatme_profile_user";

function getStoredProfile(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<User>;
    if (!parsed?.name) return null;
    return {
      ...CURRENT_USER,
      ...parsed,
    };
  } catch {
    return null;
  }
}

export default function ChatDashboardPage() {
  const router = useRouter();
  const { user: clerkUser, isLoaded: isClerkLoaded } = useUser();
  const { signOut } = useClerk();

  const [currentUser, setCurrentUser] = useState<User>(CURRENT_USER);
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
  const [pageByConv, setPageByConv] = useState<Record<string, number>>({});
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [newChatMode, setNewChatMode] = useState<"private" | "group">("private");

  // Responsive mobile drawer & screen state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<"list" | "chat">("list");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    const syncStoredProfile = () => {
      const stored = getStoredProfile();
      if (stored) {
        setCurrentUser(stored);
      }
    };

    syncStoredProfile();
    window.addEventListener("focus", syncStoredProfile);
    window.addEventListener("storage", syncStoredProfile);

    return () => {
      window.removeEventListener("focus", syncStoredProfile);
      window.removeEventListener("storage", syncStoredProfile);
    };
  }, []);

  useEffect(() => {
    if (!isClerkLoaded || !clerkUser) return;

    const primaryEmail = clerkUser.primaryEmailAddress?.emailAddress;
    const fullName =
      clerkUser.fullName ||
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
      clerkUser.username ||
      primaryEmail?.split("@")[0] ||
      CURRENT_USER.name;

    const cleanHandle = (
      clerkUser.username ||
      primaryEmail?.split("@")[0] ||
      CURRENT_USER.username
    ).replace(/^@+/, "");

    const syncedClerkUser: User = {
      ...CURRENT_USER,
      id: clerkUser.id,
      name: fullName,
      username: `@${cleanHandle}`,
      email: primaryEmail,
      avatar: clerkUser.imageUrl || "/logo2.jpg",
      initials: fullName.slice(0, 2).toUpperCase(),
      status: "online",
    };

    setCurrentUser((prev) => {
      const merged = { ...prev, ...syncedClerkUser };
      if (typeof window !== "undefined") {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(merged));
      }
      return merged;
    });
  }, [isClerkLoaded, clerkUser]);

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      const stored = getStoredProfile();
      if (stored && active) {
        setCurrentUser(stored);
      }

      try {
        const [me, convs] = await Promise.all([
          usersApi.getMe(),
          conversationsApi.list(),
        ]);
        if (!active) return;
        if (me) {
          setCurrentUser(stored ? { ...me, ...stored } : me);
        }
        if (Array.isArray(convs) && convs.length > 0) {
          setConversations(convs);
          setActiveId(convs[0].id);
        }
      } catch {
        // Keep mock/local data while backend is offline
      }
    }

    loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeId) return;
    let active = true;

    async function loadMessages() {
      try {
        const msgs = await messagesApi.list(activeId, 1);
        if (!active || !Array.isArray(msgs)) return;
        setMessagesByConv((prev) => ({ ...prev, [activeId]: msgs }));
        setPageByConv((prev) => ({ ...prev, [activeId]: 1 }));
      } catch {
        // Keep mock/local messages while backend is offline
      }
    }

    loadMessages();
    return () => {
      active = false;
    };
  }, [activeId]);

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
    if (section === "search") {
      setNewChatMode("private");
      setIsNewChatOpen(true);
    }
    setMobilePane("list");
  };

  const handleSelectConversation = async (convId: string) => {
    setActiveId(convId);
    setMobilePane("chat");
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId ? { ...c, unreadCount: 0, isUnread: false } : c
      )
    );

    const convMsgs = messagesByConv[convId] ?? [];
    const lastIncoming = [...convMsgs].reverse().find((m) => !m.isOwn);
    if (lastIncoming) {
      try {
        await messagesApi.markAsRead(lastIncoming.id);
      } catch {
        // Ignore when offline
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeConversation) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const optimisticMsg: Message = {
      id: `m_${Date.now()}`,
      conversationId: activeConversation.id,
      senderId: currentUser.id,
      senderName: currentUser.name,
      content: text,
      timestamp: nowTime,
      dateGroup: "Today",
      isOwn: true,
      readStatus: "read",
    };

    setMessagesByConv((prev) => ({
      ...prev,
      [activeConversation.id]: [
        ...(prev[activeConversation.id] ?? []),
        optimisticMsg,
      ],
    }));

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? { ...c, lastMessage: text, lastMessageTime: nowTime }
          : c
      )
    );

    setDraft("");

    try {
      const savedMsg = await messagesApi.send(activeConversation.id, text);
      if (savedMsg?.id) {
        setMessagesByConv((prev) => ({
          ...prev,
          [activeConversation.id]: (prev[activeConversation.id] ?? []).map((m) =>
            m.id === optimisticMsg.id ? savedMsg : m
          ),
        }));
      }
    } catch {
      // Keep optimistic message while backend is offline
    }
  };

  const handleLoadOlder = async () => {
    if (!activeConversation || loadingOlder) return;
    setLoadingOlder(true);

    const nextPage = (pageByConv[activeConversation.id] ?? 1) + 1;

    try {
      const olderList = await messagesApi.list(activeConversation.id, nextPage);
      if (Array.isArray(olderList) && olderList.length > 0) {
        setMessagesByConv((prev) => ({
          ...prev,
          [activeConversation.id]: [
            ...olderList,
            ...(prev[activeConversation.id] ?? []),
          ],
        }));
        setPageByConv((prev) => ({
          ...prev,
          [activeConversation.id]: nextPage,
        }));
      }
    } catch {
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
        [activeConversation.id]: [
          older,
          ...(prev[activeConversation.id] ?? []),
        ],
      }));
    } finally {
      setLoadingOlder(false);
    }
  };

  const handleNewConversation = () => {
    setNewChatMode("private");
    setIsNewChatOpen(true);
  };

  const handleConversationCreated = (created: Conversation) => {
    setConversations((prev) => [created, ...prev]);
    setMessagesByConv((prev) => ({
      ...prev,
      [created.id]: prev[created.id] ?? [],
    }));
    setActiveId(created.id);
    setMobilePane("chat");
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore when offline
    } finally {
      authStorage.clearToken();
      if (typeof window !== "undefined") {
        localStorage.removeItem(PROFILE_STORAGE_KEY);
      }
      try {
        await signOut({ redirectUrl: "/login" });
      } catch {
        router.push("/login");
      }
    }
  };

  return (
    <div className={darkMode ? "dark w-full" : "w-full"}>
      <div className="h-screen w-full overflow-hidden flex flex-col md:flex-row bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        {/* Mobile Top Bar: Hamburger in Inbox, Back Arrow in Active Chat */}
        <header className="md:hidden h-14 w-full shrink-0 px-3.5 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {mobilePane === "chat" && activeConversation ? (
              <button
                type="button"
                onClick={() => setMobilePane("list")}
                aria-label="Back to conversations"
                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 truncate cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="truncate">{activeConversation.title}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src="/logo2.jpg"
                    alt="ChatMe logo"
                    className="w-7 h-7 rounded-lg object-contain bg-white p-0.5 border border-slate-200/80 dark:border-slate-700 shrink-0"
                  />
                  <span className="font-bold text-sm tracking-tight truncate">
                    ChatMe
                  </span>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              setMobilePane((prev) => (prev === "list" ? "chat" : "list"))
            }
            aria-label="Switch chat view"
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 text-[#4338CA] dark:text-indigo-300 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <MessagesSquare className="w-3.5 h-3.5" />
            <span>{mobilePane === "list" ? "Chat" : "Inbox"}</span>
          </button>
        </header>

        <SidebarNav
          currentUser={currentUser}
          navSection={navSection}
          darkMode={darkMode}
          allChatsBadge={conversations.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onSelectNav={handleSelectNav}
          onNewConversation={handleNewConversation}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          onLogout={handleLogout}
        />

        <div
          className={`${
            mobilePane === "list" ? "flex w-full" : "hidden"
          } md:flex md:w-80 md:shrink-0 h-full min-h-0 min-w-0`}
        >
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
        </div>

        <div
          className={`${
            mobilePane === "chat" ? "flex w-full" : "hidden"
          } md:flex md:flex-1 h-full min-h-0 min-w-0`}
        >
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

        <NewChatModal
          isOpen={isNewChatOpen}
          initialMode={newChatMode}
          onClose={() => setIsNewChatOpen(false)}
          onCreated={handleConversationCreated}
        />
      </div>
    </div>
  );
}