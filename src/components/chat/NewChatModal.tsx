"use client";

import React, { useEffect, useState } from "react";
import { X, Search, Users, MessageCircle } from "lucide-react";
import { Conversation, User } from "@/types/chat";
import { conversationsApi, usersApi } from "@/lib/api";

interface NewChatModalProps {
  isOpen: boolean;
  initialMode?: "private" | "group";
  onClose: () => void;
  onCreated: (conversation: Conversation) => void;
}

const FALLBACK_USERS: User[] = [
  {
    id: "u_maya",
    name: "Maya Lin",
    username: "@mayalin",
    avatar: "https://i.pravatar.cc/150?img=32",
    status: "online",
  },
  {
    id: "u_alex",
    name: "Alex Rivera",
    username: "@arivera",
    avatar: "https://i.pravatar.cc/150?img=12",
    status: "online",
  },
  {
    id: "u_sara",
    name: "Sara Chen",
    username: "@sarachen",
    initials: "SC",
    status: "offline",
  },
];

export default function NewChatModal({
  isOpen,
  initialMode = "private",
  onClose,
  onCreated,
}: NewChatModalProps) {
  const [mode, setMode] = useState<"private" | "group">(initialMode);
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<User[]>(FALLBACK_USERS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [groupTitle, setGroupTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    async function fetchUsers() {
      try {
        const list = await usersApi.search(query);
        if (active && Array.isArray(list)) {
          setUsers(list);
        }
      } catch {
        if (!active) return;
        const q = query.trim().toLowerCase();
        setUsers(
          q
            ? FALLBACK_USERS.filter(
                (u) =>
                  u.name.toLowerCase().includes(q) ||
                  u.username.toLowerCase().includes(q)
              )
            : FALLBACK_USERS
        );
      }
    }

    fetchUsers();
    return () => {
      active = false;
    };
  }, [isOpen, query]);

  if (!isOpen) return null;

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStartPrivate = async (user: User) => {
    setSubmitting(true);
    try {
      const created = await conversationsApi.createPrivate(user.id);
      onCreated(created);
      onClose();
    } catch {
      const fallbackConv: Conversation = {
        id: `c_priv_${Date.now()}`,
        type: "private",
        title: user.name,
        subtitle: user.status === "online" ? "Online now" : "Offline",
        avatar: user.avatar,
        initials: user.initials ?? user.name.slice(0, 2).toUpperCase(),
        status: user.status,
        lastMessage: "Started a private conversation",
        lastMessageTime: "Now",
        unreadCount: 0,
      };
      onCreated(fallbackConv);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupTitle.trim() || selectedIds.length === 0) return;

    setSubmitting(true);
    try {
      const created = await conversationsApi.createGroup({
        title: groupTitle.trim(),
        memberIds: selectedIds,
      });
      onCreated(created);
      setGroupTitle("");
      setSelectedIds([]);
      onClose();
    } catch {
      const initials = groupTitle
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      const fallbackGroup: Conversation = {
        id: `c_grp_${Date.now()}`,
        type: "group",
        title: groupTitle.trim(),
        subtitle: `${selectedIds.length + 1} members`,
        initials: initials || "GP",
        status: "online",
        lastMessage: "Group created",
        lastMessageTime: "Now",
        unreadCount: 0,
      };
      onCreated(fallbackGroup);
      setGroupTitle("");
      setSelectedIds([]);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode("private")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                mode === "private"
                  ? "bg-[#4338CA] text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Private Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("group")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                mode === "group"
                  ? "bg-[#4338CA] text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Group Chat</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleCreateGroup} className="p-5 space-y-4">
          {mode === "group" && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Group Name
              </label>
              <input
                type="text"
                value={groupTitle}
                onChange={(e) => setGroupTitle(e.target.value)}
                placeholder="e.g., Backend & PHP Team"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>
          )}

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users by name or @username..."
              className="w-full rounded-lg bg-slate-100 dark:bg-slate-800 pl-8 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-100 dark:border-slate-800">
            {users.map((user) => {
              const checked = selectedIds.includes(user.id);
              return (
                <div
                  key={user.id}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-[#4338CA] text-xs font-semibold flex items-center justify-center shrink-0">
                        {user.initials ?? user.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 leading-tight">
                      <p className="text-xs font-semibold truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {user.username}
                      </p>
                    </div>
                  </div>

                  {mode === "private" ? (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleStartPrivate(user)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-[#4338CA] dark:text-indigo-300 text-xs font-medium hover:bg-indigo-100 transition cursor-pointer"
                    >
                      Chat
                    </button>
                  ) : (
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMember(user.id)}
                      className="rounded border-slate-300 text-[#4338CA] cursor-pointer"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {mode === "group" && (
            <button
              type="submit"
              disabled={submitting || !groupTitle.trim() || selectedIds.length === 0}
              className="w-full rounded-lg bg-[#4338CA] hover:bg-[#3730A3] disabled:opacity-50 text-white text-xs font-medium py-2.5 transition cursor-pointer"
            >
              {submitting
                ? "Creating..."
                : `Create Group (${selectedIds.length} selected)`}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}