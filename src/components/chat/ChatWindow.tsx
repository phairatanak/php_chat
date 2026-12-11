import type { Conversation } from "@/types/chat";
import { ChatHeader } from "./ChatHeader";
import { MessageComposer, type MessageComposerProps } from "./MessageComposer";
import { MessageList, type MessageListProps } from "./MessageList";

interface ChatWindowProps
  extends Omit<MessageListProps, "conversation">,
    Omit<MessageComposerProps, "conversationTitle"> {
  conversation?: Conversation;
  onOpenInfo: () => void;
}

export default function ChatWindow({
  conversation,
  messages,
  loadingOlder,
  onLoadOlder,
  onOpenInfo,
  historyStatus,
  onEditMessage,
  onDeleteMessage,
  ...composerProps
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
      <ChatHeader conversation={conversation} onOpenInfo={onOpenInfo} />
      <MessageList
        key={conversation.id}
        conversation={conversation}
        messages={messages}
        loadingOlder={loadingOlder}
        onLoadOlder={onLoadOlder}
        historyStatus={historyStatus}
        onEditMessage={onEditMessage}
        onDeleteMessage={onDeleteMessage}
      />
      <MessageComposer conversationTitle={conversation.title} {...composerProps} />
    </main>
  );
}
