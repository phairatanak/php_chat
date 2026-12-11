import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, mergeMessages, messagesApi, normalizeMessage, type ApiMessage } from "@/lib/api";
import { createChatEcho } from "@/lib/realtime";
import type { Message } from "@/types/chat";

export interface GroupMembershipEvent {
  conversation_id: number;
  departed_user_id: number | null;
}

interface MessageDeletedEvent {
  conversation_id: string | number;
  message_id: string | number;
}

export function useConversationMessages(
  activeId: string,
  userId: string,
  updateConversationPreview: (message: Message) => void,
  onLiveMessage: (message: Message) => void,
  onMembershipChange: (event: GroupMembershipEvent) => void,
  refreshDeletedPreview: (conversationId: string, messageId: string) => void,
) {
  const [messagesByConv, setMessagesByConv] = useState<Record<string, Message[]>>({});
  const [nextCursorByConv, setNextCursorByConv] = useState<Record<string, string | null>>({});
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState<{ conversationId: string; file: File }>();
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [history, setHistory] = useState<{ id: string; error: string }>();
  const deletedIds = useRef(new Set<string>());
  const image = attachment?.conversationId === activeId ? attachment.file : undefined;

  function selectImage(file?: File) {
    setSendError("");
    if (file && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024)) {
      setSendError("Select a JPG, PNG, or WebP image up to 2 MB.");
      return;
    }
    setAttachment(file ? { conversationId: activeId, file } : undefined);
  }

  const cacheMessage = useCallback((message: Message) => {
    if (deletedIds.current.has(message.id)) return false;
    const conversationId = message.conversationId;
    setMessagesByConv((previous) => ({
      ...previous,
      [conversationId]: mergeMessages(previous[conversationId] ?? [], [message]),
    }));
    return true;
  }, []);

  const removeMessage = useCallback((conversationId: string, messageId: string) => {
    if (deletedIds.current.has(messageId)) return;
    deletedIds.current.add(messageId);
    setMessagesByConv((previous) => ({
      ...previous,
      [conversationId]: (previous[conversationId] ?? []).filter((item) => item.id !== messageId),
    }));
    refreshDeletedPreview(conversationId, messageId);
  }, [refreshDeletedPreview]);

  useEffect(() => {
    if (!activeId) return;
    let active = true;
    const conversationId = activeId;

    async function loadMessages() {
      try {
        const page = await messagesApi.list(conversationId, userId);
        if (!active) return;
        setMessagesByConv((prev) => {
          const serverMessagesAlreadyReceived = (
            prev[conversationId] ?? []
          ).filter((message) => message.createdAt);

          return {
            ...prev,
            [conversationId]: mergeMessages(
              serverMessagesAlreadyReceived,
              page.messages.filter((message) => !deletedIds.current.has(message.id))
            ),
          };
        });
        setNextCursorByConv((prev) => ({
          ...prev,
          [conversationId]: page.nextCursor,
        }));
        setHistory({ id: conversationId, error: "" });
      } catch (error) {
        if (active) setHistory({ id: conversationId, error: error instanceof Error ? error.message : "Could not load messages." });
      }
    }

    loadMessages();
    return () => {
      active = false;
    };
  }, [activeId, userId]);

  useEffect(() => {
    if (!userId) return;
    const echo = createChatEcho();
    if (!echo) return;

    const personalName = `App.Models.User.${userId}`;
    const personalChannel = echo.private(personalName);
    const receivedIds = new Set<string>();
    personalChannel.listen(".group.membership.changed", onMembershipChange);
    const receiveDeletion = (event: MessageDeletedEvent) => {
      removeMessage(String(event.conversation_id), String(event.message_id));
    };
    personalChannel.listen(".message.deleted", receiveDeletion);
    const receiveMessage = (event: { message: ApiMessage }) => {
      const message = normalizeMessage(event.message, userId);
      if (receivedIds.has(message.id) || !cacheMessage(message)) return;
      receivedIds.add(message.id);
      onLiveMessage(message);
    };

    personalChannel.listen(".message.sent", receiveMessage);

    return () => {
      personalChannel.stopListening(".message.sent", receiveMessage);
      personalChannel.stopListening(".group.membership.changed", onMembershipChange);
      personalChannel.stopListening(".message.deleted", receiveDeletion);
      echo.leave(personalName);
      echo.disconnect();
    };
  }, [cacheMessage, onLiveMessage, onMembershipChange, removeMessage, userId]);

  const markConversationAsRead = async (conversationId: string) => {
    const messages = messagesByConv[conversationId] ?? [];
    const lastIncoming = [...messages].reverse().find((message) => !message.isOwn);
    if (lastIncoming) {
      try {
        await messagesApi.markAsRead(lastIncoming.id);
      } catch {
        // Ignore when offline
      }
    }
  };

  async function editMessage(message: Message, body: string) {
    const saved = await messagesApi.edit(message.id, body);
    setMessagesByConv((previous) => ({
      ...previous,
      [message.conversationId]: (previous[message.conversationId] ?? []).map((item) =>
        item.id === message.id ? { ...item, content: saved.content } : item
      ),
    }));
    if (messagesByConv[message.conversationId]?.at(-1)?.id === message.id) {
      updateConversationPreview(saved);
    }
  }

  async function deleteMessage(message: Message) {
    await messagesApi.remove(message.id);
    removeMessage(message.conversationId, message.id);
  }

  const handleSendMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = draft.trim();
    if ((!text && !image) || !activeId || sending) return;

    const conversationId = activeId;
    setSending(true);
    setSendError("");

    try {
      const savedMessage = await messagesApi.send(
        conversationId,
        text,
        userId,
        image,
      );
      if (cacheMessage(savedMessage)) updateConversationPreview(savedMessage);
      setAttachment((current) => current === attachment ? undefined : current);
      setDraft((currentDraft) =>
        currentDraft.trim() === text ? "" : currentDraft
      );
    } catch (error) {
      setSendError(
        image && error instanceof ApiError && error.status === 503
          ? "Photo storage is unavailable. Your message was not sent."
          : error instanceof Error ? error.message : "Message could not be sent."
      );
    } finally {
      setSending(false);
    }
  };

  const handleLoadOlder = async () => {
    if (!activeId || loadingOlder) return;

    const conversationId = activeId;
    const nextCursor = nextCursorByConv[conversationId];
    if (!nextCursor) return;

    setLoadingOlder(true);
    try {
      const page = await messagesApi.list(
        conversationId,
        userId,
        nextCursor
      );
      if (page.messages.length > 0) {
        setMessagesByConv((prev) => ({
          ...prev,
          [conversationId]: mergeMessages(
            prev[conversationId] ?? [],
            page.messages.filter((message) => !deletedIds.current.has(message.id))
          ),
        }));
        setNextCursorByConv((prev) => ({
          ...prev,
          [conversationId]: page.nextCursor,
        }));
      }
    } catch (error) {
      setHistory({ id: conversationId, error: error instanceof Error ? error.message : "Could not load older messages." });
    } finally {
      setLoadingOlder(false);
    }
  };

  return {
    activeMessages: messagesByConv[activeId] ?? [],
    draft,
    setDraft,
    image,
    selectImage,
    loadingOlder,
    sending,
    sendError,
    clearSendError: () => setSendError(""),
    markConversationAsRead,
    handleSendMessage,
    handleLoadOlder,
    historyStatus: history?.id === activeId ? history.error : "Loading messages…",
    editMessage,
    deleteMessage,
  };
}
