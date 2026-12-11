import { ArrowLeft, Menu, MessagesSquare } from "lucide-react";

export type MobilePane = "list" | "chat";

interface MobileChatBarProps {
  mobilePane: MobilePane;
  conversationTitle?: string;
  onOpenGroupProfile?: () => void;
  onBackToList: () => void;
  onOpenMenu: () => void;
  onSwitchPane: () => void;
}

export function MobileChatBar({
  mobilePane,
  conversationTitle,
  onOpenGroupProfile,
  onBackToList,
  onOpenMenu,
  onSwitchPane,
}: MobileChatBarProps) {
  return (
    <header className="md:hidden h-14 w-full shrink-0 px-3.5 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        {mobilePane === "chat" && conversationTitle !== undefined ? (
          <>
            <button type="button" onClick={onBackToList} aria-label="Back to conversations" className="shrink-0 rounded-lg p-1.5 text-slate-800 dark:text-slate-100">
              <ArrowLeft className="w-4 h-4" />
            </button>
            {onOpenGroupProfile ? (
              <button type="button" onClick={onOpenGroupProfile} aria-label={`Open ${conversationTitle} group profile`} aria-haspopup="dialog" className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                {conversationTitle}
              </button>
            ) : (
              <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{conversationTitle}</span>
            )}
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onOpenMenu}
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
        onClick={onSwitchPane}
        aria-label="Switch chat view"
        className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 text-[#4338CA] dark:text-indigo-300 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
      >
        <MessagesSquare className="w-3.5 h-3.5" />
        <span>{mobilePane === "list" ? "Chat" : "Inbox"}</span>
      </button>
    </header>
  );
}
