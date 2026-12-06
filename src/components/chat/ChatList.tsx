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
  onSearchChange: (value: string) => void;
  onFilterChange: (tab: FilterTab) => void;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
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
}: ChatListProps) {
  return (
    <section className="w-80 xl:w-[340px] shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex flex-col">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Messages
          </h1>
          <button
            type="button"
            onClick={onNewConversation}
            title="Add chat"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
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
            className="w-full rounded-lg bg-slate-100 dark:bg-slate-800 pl-8 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { key: "all", label: "All" },
              { key: "unread", label: "Unread" },
              { key: "groups", label: "Groups" },
            ] as const
          ).map((tab) => {
            const active = filterTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onFilterChange(tab.key)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-[#4338CA] text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
        {conversations.map((conv) => {
          const isSelected = activeId === conv.id;
          return (
            <button
              key={conv.id}
              type="button"
              onClick={() => onSelectConversation(conv.id)}
              className={`w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer ${
                isSelected
                  ? "bg-indigo-50/70 dark:bg-indigo-950/40"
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
                  <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-[#4338CA] dark:text-indigo-200 font-semibold text-xs flex items-center justify-center">
                    {conv.initials}
                  </div>
                )}
                {conv.status === "online" && (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 absolute bottom-0 right-0" />
                )}
                {conv.status === "offline" && (
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 ring-2 ring-white dark:ring-slate-900 absolute bottom-0 right-0" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {conv.title}
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                    {conv.lastMessageTime}
                  </span>
                </div>

                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {conv.lastMessage}
                  </p>
                  {conv.unreadCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-[#4338CA] text-white text-[10px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}