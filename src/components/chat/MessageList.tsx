import { ArrowDown, CheckCheck, MoreHorizontal, RotateCcw } from "lucide-react";
import type { Conversation, Message } from "@/types/chat";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { messagesApi } from "@/lib/api";

const NEAR_BOTTOM_PX = 80;

export interface MessageListProps {
  conversation: Conversation;
  messages: Message[];
  loadingOlder: boolean;
  onLoadOlder: () => void;
  historyStatus: string;
  onEditMessage: (message: Message, body: string) => Promise<void>;
  onDeleteMessage: (message: Message) => Promise<void>;
}

export function MessageList({
  conversation,
  messages,
  loadingOlder,
  onLoadOlder,
  historyStatus,
  onEditMessage,
  onDeleteMessage,
}: MessageListProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const followLatest = useRef(true);
  const previousTail = useRef<string | undefined>(undefined);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const latestId = messages.at(-1)?.id;

  useLayoutEffect(() => {
    const previousId = previousTail.current;
    previousTail.current = latestId;
    const pane = scroller.current;
    if (!pane || latestId === previousId) return;

    if (followLatest.current) {
      pane.scrollTop = pane.scrollHeight;
    } else if (latestId && Number(latestId) > Number(previousId ?? 0)) {
      const frame = requestAnimationFrame(() => {
        if (!followLatest.current) setHasNewMessages(true);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [latestId]);

  useEffect(() => {
    const pane = scroller.current;
    const body = content.current;
    if (!pane || !body) return;
    const resize = new ResizeObserver(() => {
      if (followLatest.current) pane.scrollTop = pane.scrollHeight;
    });
    resize.observe(body);
    resize.observe(pane);
    return () => resize.disconnect();
  }, []);

  return (
  <div className="relative flex min-h-0 flex-1 flex-col">
  <div ref={scroller} role="region" aria-label="Conversation messages" tabIndex={0} className="min-h-0 flex-1 overflow-y-auto" onScroll={(event) => {
    const pane = event.currentTarget;
    if (!pane.clientHeight) return;
    followLatest.current = pane.scrollHeight - pane.clientHeight - pane.scrollTop <= NEAR_BOTTOM_PX;
    if (followLatest.current) setHasNewMessages(false);
  }}>
  <div ref={content} className="space-y-5 px-6 py-5">
    {historyStatus && <p role="status" className="text-center text-xs text-slate-500">{historyStatus}</p>}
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
      {!historyStatus && !messages.length && <p className="text-center text-xs text-slate-500">No messages yet.</p>}
      {messages.map((message) =>
        message.isOwn ? (
          <div
            key={message.id}
            className="flex flex-col items-end max-w-xl ml-auto"
          >
            <div className="bg-[#4338CA] text-white text-xs leading-relaxed px-4 py-3 rounded-[16px] rounded-br-[4px] shadow-xs">
              <MessageContent message={message} />
            </div>
            <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400 tabular-nums">
              <span>{message.timestamp}</span>
              <CheckCheck className="w-3.5 h-3.5 text-[#4338CA] dark:text-indigo-400" />
            </div>
            <MessageActions message={message} onEdit={onEditMessage} onDelete={onDeleteMessage} />
          </div>
        ) : (
          <div key={message.id} className="flex items-end gap-2.5 max-w-xl">
            {message.senderAvatar || conversation.avatar ? (
              <img
                src={message.senderAvatar ?? conversation.avatar}
                alt={message.senderName ?? conversation.title}
                className="w-7 h-7 rounded-full object-cover shrink-0 mb-4"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-indigo-100 text-[#4338CA] text-[10px] font-semibold flex items-center justify-center shrink-0 mb-4">
                {conversation.initials ?? "U"}
              </div>
            )}
            <div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-slate-800 dark:text-slate-100 text-xs leading-relaxed px-4 py-3 rounded-[16px] rounded-bl-[4px] shadow-2xs">
                <MessageContent message={message} />
              </div>
              <span className="mt-1 block text-[10px] text-slate-400 tabular-nums">
                {message.timestamp}
              </span>
              <MessageActions message={message} onEdit={onEditMessage} onDelete={onDeleteMessage} />
            </div>
          </div>
        )
      )}
    </div>
  </div>
  </div>
    {hasNewMessages && (
      <button type="button" className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-indigo-600 px-3 py-2 text-xs font-medium text-white shadow-md" onClick={() => {
        followLatest.current = true;
        if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
        setHasNewMessages(false);
      }}>
        <ArrowDown className="h-3.5 w-3.5" /> New messages
      </button>
    )}
  </div>
  );
}

function MessageContent({ message }: { message: Message }) {
  return (
    <div className="space-y-2 break-words">
      {message.images?.map(({ id }) => <MessageImage key={id} messageId={message.id} attachmentId={id} />)}
      {message.content && <p className="whitespace-pre-wrap">{message.content}</p>}
    </div>
  );
}

function MessageImage({ messageId, attachmentId }: { messageId: string; attachmentId: string }) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;
    void messagesApi.getImage(messageId, attachmentId, controller.signal).then((blob) => {
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [messageId, attachmentId]);

  if (failed) return <p>Could not load the photo.</p>;
  if (!url) return <p role="status">Loading photo…</p>;
  // eslint-disable-next-line @next/next/no-img-element -- The authenticated image is rendered from a blob URL.
  return <img src={url} alt="Photo attachment" className="max-h-80 max-w-full rounded-lg object-contain" />;
}

function MessageActions({ message, onEdit, onDelete }: {
  message: Message;
  onEdit: MessageListProps["onEditMessage"];
  onDelete: MessageListProps["onDeleteMessage"];
}) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [read, setRead] = useState(false);
  const isRead = read || message.readStatus === "read";
  const [error, setError] = useState("");
  const actionClass = "rounded px-1 text-xs text-indigo-600 disabled:opacity-50 dark:text-indigo-300";

  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not update the message.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-1 space-y-1">
      {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
      {editing ? (
        <form className="flex flex-wrap gap-1" onSubmit={(event) => {
          event.preventDefault();
          void run(async () => {
            await onEdit(message, body.trim());
            setEditing(false);
          });
        }}>
          <input aria-label="Edit message" className="rounded border border-slate-300 bg-transparent px-2 text-xs" value={body} onChange={(event) => setBody(event.target.value)} maxLength={5000} disabled={busy} />
          <button type="submit" className={actionClass} disabled={busy || !body.trim()}>Save</button>
          <button type="button" className={actionClass} disabled={busy} onClick={() => setEditing(false)}>Cancel</button>
        </form>
      ) : confirmDelete ? (
        <div className="flex gap-1">
          <button type="button" className={actionClass} disabled={busy} onClick={() => run(() => onDelete(message))}>Confirm delete</button>
          <button type="button" className={actionClass} disabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</button>
        </div>
      ) : message.isOwn ? (
        <details className="relative">
          <summary aria-label="Message actions" className="w-fit cursor-pointer list-none rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <MoreHorizontal className="h-4 w-4" />
          </summary>
          <div className="absolute right-0 z-10 grid min-w-32 gap-1 rounded-lg border border-slate-200 bg-white p-2 shadow-md dark:border-slate-700 dark:bg-slate-900">
            <button type="button" className={actionClass} onClick={() => { setBody(message.content); setEditing(true); }}>Edit message</button>
            <button type="button" className={actionClass} onClick={() => setConfirmDelete(true)}>Delete message</button>
          </div>
        </details>
      ) : (
        <button type="button" className={actionClass} disabled={busy || isRead} onClick={() => run(async () => {
          await messagesApi.markAsRead(message.id);
          setRead(true);
        })}>{isRead ? "Marked as read" : "Mark as read"}</button>
      )}
    </div>
  );
}
