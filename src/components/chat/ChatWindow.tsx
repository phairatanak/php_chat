"use client";

import React from "react";
import {
  Phone,
  Video,
  Info,
  RotateCcw,
  Paperclip,
  Smile,
  Send,
  CheckCheck,
} from "lucide-react";
import { Conversation, Message } from "@/types/chat";

interface ChatWindowProps {
  conversation?: Conversation;
  messages: Message[];
  draft: string;
  loadingOlder: boolean;
  onDraftChange: (value: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
  onLoadOlder: () => void;
}

export default function ChatWindow({
  conversation,
  messages,
  draft,
  loadingOlder,
  onDraftChange,
  onSendMessage,
  onLoadOlder,
}: ChatWindowProps) {
  if (!conversation) {
    return (
      <main className="flex-1 flex items-center justify-center bg-[#F8FAFC] dark:bg-slate-950 text-xs text-slate-400">
        Select a conversation to start chatting.
      </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col bg-[#F8FAFC] dark:bg-slate-950 min-w-0">
      <header className="h-16 px-6 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            {conversation.avatar ? (
              <img
                src={conversation.avatar}
                alt={conversation.title}
                className="w-9 h-9 rounded-full object-cover"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-[#4338CA] dark:text-indigo-200 font-semibold text-xs flex items-center justify-center">
                {conversation.initials}
              </div>
            )}
            {conversation.status === "online" && (
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 absolute bottom-0 right-0" />
            )}
          </div>
          <div className="leading-tight min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {conversation.title}
            </h2>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              {conversation.subtitle ?? "Online now"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <button
            type="button"
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title="Voice call"
          >
            <Phone className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title="Video call"
          >
            <Video className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title="Conversation info"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onLoadOlder}
            disabled={loadingOlder}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{loadingOlder ? "Loading..." : "Load older messages"}</span>
          </button>
        </div>

        <div className="flex items-center justify-center">
          <span className="text-[11px] font-medium text-slate-400">Today</span>
        </div>

        <div className="space-y-4">
          {messages.map((msg) =>
            msg.isOwn ? (
              <div
                key={msg.id}
                className="flex flex-col items-end max-w-xl ml-auto"
              >
                <div className="bg-[#4338CA] text-white text-xs leading-relaxed px-4 py-3 rounded-[16px] rounded-br-[4px] shadow-xs">
                  {msg.content}
                </div>
                <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400 tabular-nums">
                  <span>{msg.timestamp}</span>
                  <CheckCheck className="w-3.5 h-3.5 text-[#4338CA] dark:text-indigo-400" />
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex items-end gap-2.5 max-w-xl">
                {msg.senderAvatar || conversation.avatar ? (
                  <img
                    src={msg.senderAvatar ?? conversation.avatar}
                    alt={msg.senderName ?? conversation.title}
                    className="w-7 h-7 rounded-full object-cover shrink-0 mb-4"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-indigo-100 text-[#4338CA] text-[10px] font-semibold flex items-center justify-center shrink-0 mb-4">
                    {conversation.initials ?? "U"}
                  </div>
                )}
                <div>
                  <div className="bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-slate-800 dark:text-slate-100 text-xs leading-relaxed px-4 py-3 rounded-[16px] rounded-bl-[4px] shadow-2xs">
                    {msg.content}
                  </div>
                  <span className="mt-1 block text-[10px] text-slate-400 tabular-nums">
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            )
          )}
        </div>
      </div>

      <form
        onSubmit={onSendMessage}
        className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5 shrink-0"
      >
        <button
          type="button"
          title="Attach file"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <Paperclip className="w-4 h-4" />
        </button>
        <button
          type="button"
          title="Insert emoji"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <Smile className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder={`Write a message to ${conversation.title}...`}
          className="flex-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
        />

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white text-xs font-medium px-4 py-2.5 shadow-xs transition cursor-pointer"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </main>
  );
}