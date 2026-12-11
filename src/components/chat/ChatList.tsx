"use client";

import React from "react";
import { Search, UserPlus } from "lucide-react";
import { Conversation } from "@/types/chat";

export type FilterTab = "all" | "unread" | "groups";

interface ChatListProps {
  conversations: Conversation[];
  activeId: string;
  searchQuery: string;
  filterTab: FilterTab;
  onSearchChange: (q: string) => void;
  onFilterChange: (tab: FilterTab) => void;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  paginationFooter?: React.ReactNode;
}

export default function ChatList({
  conversations,
  activeId,
  searchQuery,
  filterTab,
  onSearchChange,
  onFilterChange,
  onSelectConversation,
  onNewConversation,
  paginationFooter,
}: ChatListProps) {
  const statusDotColor = (status?: Conversation["status"]) => {
    if (status === "online") return "bg-emerald-500";
    if (status === "away") return "bg-amber-400";
    return "bg-slate-400";
  };

  return (
    <section className="w-full md:w-80 md:shrink-0 h-full min-h-0 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800">
      <div className="p-4 pb-3 space-y-3 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Messages
          </h1>
          <button
            type="button"
            onClick={onNewConversation}
            title="New conversation"
            aria-label="New conversation"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search conversations..."
            className="w-full rounded-lg bg-slate-100 dark:bg-slate-800/90 pl-8 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 transition"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "unread", label: "Unread" },
              { id: "groups", label: "Groups" },
            ] as const
          ).map((tab) => {
            const active = filterTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onFilterChange(tab.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-[#4338CA] text-white shadow-2xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
        {conversations.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No conversations match your filter.
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeId;
            const hasUnread = conv.unreadCount > 0 || Boolean(conv.isUnread);

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                className={`w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer ${
                  isActive
                    ? "bg-indigo-50/80 dark:bg-indigo-950/40"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                }`}
              >
                <div className="relative shrink-0 mt-0.5">
                  {conv.avatar ? (
                    <img
                      src={conv.avatar}
                      alt={conv.title}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-[#4338CA] dark:text-indigo-200 text-xs font-semibold flex items-center justify-center">
                      {conv.initials ?? conv.title.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${statusDotColor(
                      conv.status
                    )} ring-2 ring-white dark:ring-slate-900 absolute bottom-0 right-0`}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs truncate ${
                        hasUnread
                          ? "font-bold text-slate-900 dark:text-white"
                          : "font-semibold text-slate-800 dark:text-slate-100"
                      }`}
                    >
                      {conv.title}
                    </span>
                    <span
                      className={`text-[11px] shrink-0 tabular-nums ${
                        hasUnread
                          ? "font-semibold text-[#4338CA] dark:text-indigo-300"
                          : "text-slate-400"
                      }`}
                    >
                      {conv.lastMessageTime}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p
                      className={`text-xs truncate ${
                        hasUnread
                          ? "font-medium text-slate-700 dark:text-slate-200"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {conv.lastMessage}
                    </p>

                    {conv.unreadCount > 0 && (
                      <span aria-label={`${conv.unreadCount} unread ${conv.unreadCount === 1 ? "message" : "messages"}`} className="w-5 h-5 rounded-full bg-[#4338CA] text-white text-[11px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
      {paginationFooter}
    </section>
  );
}
