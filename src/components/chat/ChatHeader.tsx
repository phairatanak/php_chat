import { Phone, Video, Info } from "lucide-react";
import type { Conversation } from "@/types/chat";

export function ChatHeader({ conversation, onOpenInfo }: {
  conversation: Conversation;
  onOpenInfo: () => void;
}) {
  const count = conversation.memberCount;
  const subtitle = conversation.type === "group"
    ? count === undefined ? "Group chat" : `${count} ${count === 1 ? "member" : "members"}`
    : conversation.subtitle ?? "Online now";
  return (
  <header className="h-16 px-6 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between shrink-0">
    <button type="button" onClick={onOpenInfo} aria-label={`View ${conversation.title} profile`} aria-haspopup="dialog" className="flex items-center gap-3 min-w-0 rounded-lg text-left cursor-pointer">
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
        <span className="block text-sm font-semibold text-slate-900 dark:text-white truncate">
          {conversation.title}
        </span>
        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
          {subtitle}
        </p>
      </div>
    </button>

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
        aria-haspopup="dialog"
        onClick={onOpenInfo}
      >
        <Info className="w-4 h-4" />
      </button>
    </div>
  </header>
  );
}
