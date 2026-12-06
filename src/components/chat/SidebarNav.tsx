"use client";

import React from "react";
import {
  MessageSquare,
  SquarePen,
  MessagesSquare,
  MessageCircle,
  Users,
  Search,
  Settings,
  Moon,
  Sun,
  LogOut,
} from "lucide-react";
import { User } from "@/types/chat";

export type NavSection = "all" | "private" | "groups" | "search" | "settings";

interface SidebarNavProps {
  currentUser: User;
  navSection: NavSection;
  darkMode: boolean;
  allChatsBadge: number;
  onSelectNav: (section: NavSection) => void;
  onNewConversation: () => void;
  onToggleDarkMode: () => void;
  onLogout: () => void;
}

export default function SidebarNav({
  currentUser,
  navSection,
  darkMode,
  allChatsBadge,
  onSelectNav,
  onNewConversation,
  onToggleDarkMode,
  onLogout,
}: SidebarNavProps) {
  const navClass = (active: boolean) =>
    `w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
      active
        ? "bg-indigo-50 dark:bg-indigo-950/60 text-[#4338CA] dark:text-indigo-300"
        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
    }`;

  return (
    <aside className="w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2.5 px-1">
          <div className="w-8 h-8 rounded-lg bg-[#4338CA] text-white flex items-center justify-center shadow-sm">
            <MessageSquare className="w-4 h-4" />
          </div>
          <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
            ConnectHub
          </span>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 p-2.5 flex items-center gap-3">
          <div className="relative shrink-0">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-9 h-9 rounded-full object-cover"
            />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 absolute bottom-0 right-0" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-xs font-semibold truncate text-slate-900 dark:text-white">
              {currentUser.name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {currentUser.username}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNewConversation}
          className="w-full rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-xs font-medium py-2.5 px-3.5 flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
        >
          <SquarePen className="w-3.5 h-3.5" />
          <span>New conversation</span>
        </button>

        <nav className="space-y-1 pt-1">
          <button
            type="button"
            onClick={() => onSelectNav("all")}
            className={navClass(navSection === "all")}
          >
            <span className="flex items-center gap-2.5">
              <MessagesSquare className="w-4 h-4" />
              <span>All Chats</span>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-100 dark:bg-indigo-900/70 text-[#4338CA] dark:text-indigo-200 tabular-nums">
              {allChatsBadge}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectNav("private")}
            className={navClass(navSection === "private")}
          >
            <span className="flex items-center gap-2.5">
              <MessageCircle className="w-4 h-4" />
              <span>Private Messages</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectNav("groups")}
            className={navClass(navSection === "groups")}
          >
            <span className="flex items-center gap-2.5">
              <Users className="w-4 h-4" />
              <span>Group Chats</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectNav("search")}
            className={navClass(navSection === "search")}
          >
            <span className="flex items-center gap-2.5">
              <Search className="w-4 h-4" />
              <span>Search Users</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectNav("settings")}
            className={navClass(navSection === "settings")}
          >
            <span className="flex items-center gap-2.5">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </span>
          </button>
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200/70 dark:border-slate-800 space-y-1">
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          {darkMode ? (
            <>
              <Sun className="w-4 h-4" />
              <span>Light theme</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4" />
              <span>Dark theme</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}