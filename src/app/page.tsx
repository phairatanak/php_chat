"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SidebarNav, { NavSection } from "@/components/chat/SidebarNav";
import ChatList, { FilterTab } from "@/components/chat/ChatList";
import ChatWindow from "@/components/chat/ChatWindow";
import { MobileChatBar, type MobilePane } from "@/components/chat/MobileChatBar";
import { useConversationMessages, type GroupMembershipEvent } from "@/components/chat/useConversationMessages";
import NewChatModal from "@/components/chat/NewChatModal";
import { ConversationInfo } from "@/components/chat/ConversationInfo";
import { Conversation, Message, User } from "@/types/chat";
import {
  ApiError,
  authApi,
  authStorage,
  conversationsApi,
  usersApi,
} from "@/lib/api";

const PROFILE_STORAGE_KEY = "chatme_profile_user";
const DESKTOP_CHAT = "(min-width: 768px)";

function updatePreview(
  conversations: Conversation[],
  message: Message,
  unreadCount = 0,
  fallback?: Conversation,
) {
  const index = conversations.findIndex((item) => item.id === message.conversationId);
  const conversation = conversations[index] ?? fallback;
  if (!conversation) return conversations;

  const previousId = Number(conversation.lastMessageId ?? 0);
  const incomingId = Number(message.id);
  const preview = incomingId < previousId ? conversation : {
    ...conversation,
    lastMessage: message.content || (message.images?.length ? "Photo" : ""),
    lastMessageId: message.id,
    lastMessageTime: message.timestamp,
  };
  const updated = { ...preview, unreadCount: conversation.unreadCount + unreadCount };
  if (index !== -1 && incomingId <= previousId) {
    return conversations.map((item, position) => position === index ? updated : item);
  }

  const remaining = conversations.filter((item) => item.id !== updated.id);
  const position = remaining.findIndex((item) => Number(item.lastMessageId ?? 0) < Number(updated.lastMessageId ?? 0));
  return position === -1 ? [...remaining, updated] : [
    ...remaining.slice(0, position), updated, ...remaining.slice(position),
  ];
}

export default function ChatDashboardPage() {
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [navSection, setNavSection] = useState<NavSection>("all");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState("");
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<{ message: string; signIn?: boolean }>();
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [infoConversationId, setInfoConversationId] = useState("");
  const [membershipChanges, setMembershipChanges] = useState<Record<string, number>>({});
  const membershipRequests = useRef(new Map<string, symbol>());
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [listError, setListError] = useState("");

  // Responsive mobile drawer & screen state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<MobilePane>("list");
  const currentView = useRef({ activeId: "", mobilePane: "list" as MobilePane, conversations: [] as Conversation[] });
  const pendingConversations = useRef(new Map<string, { latest: Message; unreadCount: number }>());

  useEffect(() => {
    currentView.current = { activeId, mobilePane, conversations };
  }, [activeId, mobilePane, conversations]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      if (!authStorage.getToken()) {
        router.replace("/login");
        return;
      }

      let resource = "your profile";
      try {
        const me = await usersApi.getMe();
        const userId = String(me.id);
        const initials = me.name.slice(0, 2).toUpperCase();
        resource = "your conversations";
        const { items, nextPage } = await conversationsApi.list(userId);
        if (!active) return;

        setCurrentUser({
          ...me,
          id: userId,
          initials,
          status: "online",
        });
        setConversations(items);
        setNextPage(nextPage);
        setActiveId(items[0]?.id ?? "");
        setReady(true);
      } catch (error) {
        if (!active) return;
        const status = error instanceof ApiError ? error.status : undefined;
        if (status === 401) {
          authStorage.clearToken();
          setLoadError({ message: "Your session expired. Sign in again to open your chats.", signIn: true });
        } else if (status === 403) {
          setLoadError({ message: `Laravel denied access to ${resource} (HTTP 403).` });
        } else if (status === 0) {
          setLoadError({ message: `Could not reach the Laravel API to load ${resource}. Check the connection and reload.` });
        } else if (status !== undefined) {
          setLoadError({ message: `Laravel could not load ${resource} (HTTP ${status}).` });
        } else {
          setLoadError({ message: `ChatMe could not read ${resource} from the Laravel API response.` });
        }
      }
    }

    void loadInitialData();
    return () => {
      active = false;
    };
  }, [router]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId),
    [conversations, activeId]
  );
  const currentUserId = currentUser?.id ?? "";
  const infoConversation = conversations.find((item) => item.id === infoConversationId);

  const removeConversation = useCallback((id: string) => {
    pendingConversations.current.delete(id);
    setConversations((previous) => previous.filter((item) => item.id !== id));
    setActiveId((previous) => previous === id ? "" : previous);
    setInfoConversationId((previous) => previous === id ? "" : previous);
  }, []);

  const onMembershipChange = useCallback((event: GroupMembershipEvent) => {
    const id = String(event.conversation_id);
    if (String(event.departed_user_id) === currentUserId) {
      membershipRequests.current.delete(id);
      removeConversation(id);
      return;
    }
    setMembershipChanges((previous) => ({ ...previous, [id]: (previous[id] ?? 0) + 1 }));
    const revision = Symbol();
    membershipRequests.current.set(id, revision);
    void conversationsApi.getDetails(id, currentUserId).then(({ conversation }) => {
      if (membershipRequests.current.get(id) !== revision) return;
      setConversations((previous) => previous.some((item) => item.id === id)
        ? previous.map((item) => item.id === id ? {
          ...item, memberCount: conversation.memberCount, title: conversation.title, avatar: conversation.avatar,
        } : item)
        : [conversation, ...previous]);
    }).catch((error: unknown) => {
      if (membershipRequests.current.get(id) === revision && error instanceof ApiError && error.status === 404) {
        removeConversation(id);
      }
    });
  }, [currentUserId, removeConversation]);

  const updateConversationDetails = useCallback((updated: Conversation) => {
    setConversations((previous) => previous.map((item) =>
      item.id === updated.id ? {
        ...item, title: updated.title, avatar: updated.avatar, initials: updated.initials,
        subtitle: updated.subtitle, memberCount: updated.memberCount,
      } : item
    ));
  }, []);

  const updateConversationPreview = useCallback((message: Message) => {
    setConversations((previous) => updatePreview(previous, message));
  }, []);

  const onLiveMessage = useCallback((message: Message) => {
    const view = currentView.current;
    const id = message.conversationId;
    const isOpen = view.activeId === id && (view.mobilePane === "chat" || window.matchMedia(DESKTOP_CHAT).matches);
    const unreadCount = !message.isOwn && !isOpen ? 1 : 0;
    if (view.conversations.some((conversation) => conversation.id === id)) {
      setConversations((previous) => updatePreview(previous, message, unreadCount));
      return;
    }

    const pending = pendingConversations.current.get(id);
    if (pending) {
      pending.unreadCount += unreadCount;
      if (Number(message.id) > Number(pending.latest.id)) pending.latest = message;
      return;
    }

    const activity = { latest: message, unreadCount };
    pendingConversations.current.set(id, activity);
    void conversationsApi.getDetails(id, currentUserId).then(({ conversation }) => {
      if (pendingConversations.current.get(id) !== activity) return;
      const { latest, unreadCount } = activity;
      setConversations((previous) => updatePreview(previous, latest, unreadCount, conversation));
    }).catch(() => {
      // A later message can retry the lookup if the conversation is still accessible.
    }).finally(() => {
      if (pendingConversations.current.get(id) === activity) pendingConversations.current.delete(id);
    });
  }, [currentUserId]);

  const refreshDeletedPreview = useCallback((id: string, messageId: string) => {
    void conversationsApi.getDetails(id, currentUserId).then(({ conversation }) => {
      setConversations((previous) => previous.map((item) =>
        item.id === id && item.lastMessageId === messageId ? {
          ...item,
          lastMessage: conversation.lastMessage,
          lastMessageTime: conversation.lastMessageTime,
          lastMessageId: conversation.lastMessageId,
        } : item
      ));
    }).catch(() => {
      setConversations((previous) => previous.map((item) =>
        item.id === id && item.lastMessageId === messageId
          ? { ...item, lastMessage: "", lastMessageTime: "", lastMessageId: undefined }
          : item
      ));
    });
  }, [currentUserId]);

  const {
    activeMessages,
    draft,
    setDraft,
    image,
    selectImage,
    loadingOlder,
    sending,
    sendError,
    clearSendError,
    markConversationAsRead,
    handleSendMessage,
    handleLoadOlder,
    historyStatus,
    editMessage,
    deleteMessage,
  } = useConversationMessages(
    activeConversation?.id ?? "",
    currentUserId,
    updateConversationPreview,
    onLiveMessage,
    onMembershipChange,
    refreshDeletedPreview,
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
      setIsNewChatOpen(true);
    }
    setMobilePane("list");
  };

  const handleSelectConversation = async (convId: string) => {
    setInfoConversationId("");
    setActiveId(convId);
    clearSendError();
    setMobilePane("chat");
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId ? { ...c, unreadCount: 0, isUnread: false } : c
      )
    );

    await markConversationAsRead(convId);
  };

  const handleNewConversation = () => {
    setIsNewChatOpen(true);
  };

  const handleConversationCreated = (created: Conversation) => {
    setConversations((prev) => prev.some((conversation) => conversation.id === created.id)
      ? prev
      : [created, ...prev]);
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
      router.replace("/login");
    }
  };

  const loadMoreConversations = async () => {
    if (!currentUser || !nextPage || loadingMore) return;
    setLoadingMore(true);
    setListError("");
    try {
      const page = await conversationsApi.list(currentUser.id, nextPage);
      setConversations((previous) => [
        ...previous,
        ...page.items.filter((item) => !previous.some((existing) => existing.id === item.id)),
      ]);
      setNextPage(page.nextPage);
    } catch (error) {
      setListError(error instanceof Error ? error.message : "Could not load more chats.");
    } finally {
      setLoadingMore(false);
    }
  };

  if (!ready || !currentUser) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6 text-sm">
        {loadError ? (
          <div className="space-y-2 text-center">
            <p role="alert">{loadError.message}</p>
            {loadError.signIn && <Link href="/login" className="font-medium text-indigo-600 underline">Sign in</Link>}
          </div>
        ) : <p role="status">Loading chats…</p>}
      </main>
    );
  }

  return (
    <div className={darkMode ? "dark w-full" : "w-full"}>
      <div className="h-screen w-full overflow-hidden flex flex-col md:flex-row bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <MobileChatBar
          mobilePane={mobilePane}
          conversationTitle={activeConversation?.title}
          onOpenGroupProfile={activeConversation?.type === "group"
            ? () => setInfoConversationId(activeConversation.id) : undefined}
          onBackToList={() => setMobilePane("list")}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onSwitchPane={() => setMobilePane((pane) => pane === "list" ? "chat" : "list")}
        />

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
            paginationFooter={<>
              {nextPage && <button type="button" className="shrink-0 p-2 text-xs text-indigo-600 dark:text-indigo-300" disabled={loadingMore} onClick={loadMoreConversations}>{loadingMore ? "Loading…" : "Load more chats"}</button>}
              {listError && <p role="alert" className="p-2 text-xs text-rose-600">{listError}</p>}
            </>}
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
            image={image}
            onImageChange={selectImage}
            loadingOlder={loadingOlder}
            sending={sending}
            sendError={sendError}
            onDraftChange={setDraft}
            onSendMessage={handleSendMessage}
            onLoadOlder={handleLoadOlder}
            historyStatus={historyStatus}
            onEditMessage={editMessage}
            onDeleteMessage={deleteMessage}
            onOpenInfo={() => setInfoConversationId(activeConversation?.id ?? "")}
          />
        </div>

        <NewChatModal
          isOpen={isNewChatOpen}
          currentUserId={currentUser.id}
          onClose={() => setIsNewChatOpen(false)}
          onCreated={handleConversationCreated}
        />
        {infoConversation && (
          <ConversationInfo
            key={infoConversation.id}
            conversation={infoConversation}
            currentUserId={currentUser.id}
            membershipRevision={membershipChanges[infoConversation.id] ?? 0}
            onClose={() => setInfoConversationId("")}
            onUpdated={updateConversationDetails}
            onLeft={() => {
              removeConversation(infoConversation.id);
              setDraft("");
              setMobilePane("list");
            }}
          />
        )}
      </div>
    </div>
  );
}
