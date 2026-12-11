"use client";

import React, { useEffect, useState } from "react";
import { X, Search, Users, MessageCircle } from "lucide-react";
import { Conversation, User } from "@/types/chat";
import { conversationsApi, usersApi } from "@/lib/api";

interface NewChatModalProps {
  isOpen: boolean;
  currentUserId: string;
  onClose: () => void;
  onCreated: (conversation: Conversation) => void;
}

export default function NewChatModal({
  isOpen,
  currentUserId,
  onClose,
  onCreated,
}: NewChatModalProps) {
  const [mode, setMode] = useState<"private" | "group">("private");
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [groupTitle, setGroupTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [pageNumber, setPageNumber] = useState(1);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchError, setSearchError] = useState("");
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    void usersApi.search(query, pageNumber).then(({ items, nextPage }) => {
      if (!active) return;
      const otherUsers = items.filter((user) => user.id !== currentUserId);
      setUsers((previous) => pageNumber === 1 ? otherUsers : [
        ...previous, ...otherUsers.filter((user) => !previous.some((item) => item.id === user.id)),
      ]);
      setNextPage(nextPage);
      setSearchError("");
    }).catch((error: Error) => {
      if (active) setSearchError(error.message || "Could not load users.");
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, [currentUserId, isOpen, pageNumber, query]);

  const toggleMember = (id: string) => {
    setSelectedIds((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]
    );
  };

  async function createConversation(create: () => Promise<Conversation>) {
    if (submitting) return;
    setSubmitting(true);
    setCreateError("");
    try {
      onCreated(await create());
      setGroupTitle("");
      setSelectedIds([]);
      onClose();
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : "Could not create the conversation.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleCreateGroup(event: React.FormEvent) {
    event.preventDefault();
    if (!groupTitle.trim() || !selectedIds.length) return;
    void createConversation(() => conversationsApi.createGroup({
      title: groupTitle.trim(), memberIds: selectedIds,
    }, currentUserId));
  }

  if (!isOpen) return null;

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
              onChange={(e) => {
                setQuery(e.target.value);
                setPageNumber(1);
                setUsers([]);
                setNextPage(null);
                setLoading(true);
                setSearchError("");
              }}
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
                      onClick={() => createConversation(() => conversationsApi.createPrivate(user.id, currentUserId))}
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

          {loading && <p role="status" className="text-xs">Loading users…</p>}
          {searchError && <p role="alert" className="text-xs text-rose-600">{searchError}</p>}
          {createError && <p role="alert" className="text-xs text-rose-600">{createError}</p>}
          {!loading && !searchError && !users.length && <p className="text-xs">No users found.</p>}
          {nextPage && (
            <button type="button" disabled={loading} className="text-xs text-indigo-600" onClick={() => {
              setLoading(true);
              setPageNumber(nextPage);
            }}>Load more users</button>
          )}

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
