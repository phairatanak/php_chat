import { Conversation, Message, User } from "@/types/chat";

export const API_BASE_URL =
  (process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1").replace(/\/+$/, "");

const TOKEN_KEY = "connecthub_token";

export const authStorage = {
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken(token: string): void {
    if (typeof window === "undefined") return;
    if (typeof token !== "string" || !token) {
      throw new Error("Laravel did not return a session token.");
    }
    localStorage.setItem(TOKEN_KEY, token);
  },
  clearToken(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(TOKEN_KEY);
  },
};

export interface AuthResponse {
  token: string;
  data: User;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  unwrap = true
): Promise<T> {
  const token = authStorage.getToken();

  const headers: HeadersInit = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  }).catch(() => {
    throw new ApiError("Could not reach the Laravel API.", 0);
  });

  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(data.message || `API Error (${res.status})`, res.status, data.errors);
  }

  return (unwrap ? data.data ?? data : data) as T;
}

export interface ApiMessage {
  id: string | number;
  conversation_id: string | number;
  sender_id: string | number;
  message: string;
  created_at: string;
  is_read?: boolean;
  image_attachments?: { id: number | string }[];
  sender?: {
    name?: string;
    avatar?: string | null;
  };
}

interface MessageCursorPage {
  data: ApiMessage[];
  next_cursor?: string | null;
}

interface MessageReadReceipt {
  id: number;
  message_id: number;
  user_id: number;
  read_at: string;
}

export interface MessagePage {
  messages: Message[];
  nextCursor: string | null;
}

export function normalizeMessage(
  message: ApiMessage,
  currentUserId: string
): Message {
  const createdAt = message.created_at;
  const createdDate = new Date(createdAt);

  return {
    id: String(message.id),
    conversationId: String(message.conversation_id),
    senderId: String(message.sender_id),
    senderName: message.sender?.name,
    senderAvatar: avatarUrl(message.sender?.avatar),
    content: message.message,
    images: message.image_attachments?.map(({ id }) => ({ id: String(id) })),
    timestamp: Number.isNaN(createdDate.getTime())
      ? ""
      : createdDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
    createdAt,
    dateGroup: "Today",
    isOwn: String(message.sender_id) === String(currentUserId),
    readStatus: message.is_read ? "read" : undefined,
  };
}

export function mergeMessages(
  current: Message[],
  incoming: Message[]
): Message[] {
  const merged = new Map(current.map((message) => [message.id, message]));

  for (const message of incoming) {
    const existing = merged.get(message.id);
    if (!existing) {
      merged.set(message.id, message);
    } else {
      merged.set(message.id, {
        ...existing,
        senderName: existing.senderName ?? message.senderName,
        senderAvatar: existing.senderAvatar ?? message.senderAvatar,
        readStatus: message.readStatus === "read" ? "read" : existing.readStatus,
      });
    }
  }

  return Array.from(merged.values()).sort((left, right) => {
    if (!left.createdAt || !right.createdAt) return 0;
    return Date.parse(left.createdAt) - Date.parse(right.createdAt) || Number(left.id) - Number(right.id);
  });
}

export const authApi = {
  register(payload: {
    name: string;
    username: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) {
    return request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }, false);
  },

  login(payload: { email: string; password: string }) {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }, false);
  },

  logout() {
    return request<void>("/auth/logout", {
      method: "POST",
    });
  },
};

type ApiUser = Omit<User, "id" | "avatar" | "status"> & {
  id: number | string;
  avatar?: string | null;
};

interface LaravelPage<T> {
  data: T[];
  current_page: number;
  last_page: number;
}

function mapPage<T, U>(page: LaravelPage<T>, map: (item: T) => U) {
  return {
    items: page.data.map(map),
    nextPage: page.current_page < page.last_page ? page.current_page + 1 : null,
  };
}

function avatarUrl(avatar?: string | null) {
  return avatar?.startsWith("/storage/")
    ? new URL(avatar, API_BASE_URL).href
    : avatar || undefined;
}

function normalizeUser(user: ApiUser): User {
  return { ...user, id: String(user.id), avatar: avatarUrl(user.avatar), status: "offline" };
}

interface ApiConversation {
  id: number | string;
  type: Conversation["type"];
  title: string | null;
  avatar: string | null;
  created_by: number | string;
  member_count?: number;
  users?: ApiUser[];
  latest_message?: Pick<ApiMessage, "id" | "message" | "created_at"> & { has_image?: boolean } | null;
}

export interface ConversationDetails {
  conversation: Conversation;
  ownerId: string;
  members: User[];
}

function normalizeConversation(data: ApiConversation, currentUserId: string): Conversation {
  const peer = data.type === "private"
    ? data.users?.find((user) => String(user.id) !== currentUserId)
    : undefined;
  const title = data.title || peer?.name || "Conversation";
  return {
    id: String(data.id),
    type: data.type,
    title,
    avatar: avatarUrl(data.avatar || peer?.avatar),
    initials: title.slice(0, 2).toUpperCase(),
    memberCount: data.type === "group" ? data.member_count ?? data.users?.length : undefined,
    lastMessage: data.latest_message?.message || (data.latest_message?.has_image ? "Photo" : ""),
    lastMessageId: data.latest_message ? String(data.latest_message.id) : undefined,
    lastMessageTime: data.latest_message
      ? new Date(data.latest_message.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "",
    unreadCount: 0,
  };
}

function conversationPath(id: string) {
  return `/conversation/${encodeURIComponent(id)}`;
}

export const usersApi = {
  getMe() {
    return request<ApiUser>("/users/me").then(normalizeUser);
  },

  updateMe(payload: { name?: string; username?: string; email?: string }) {
    return request<ApiUser>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }).then(normalizeUser);
  },

  uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append("avatar", file);
    return request<ApiUser>("/users/me/avatar", {
      method: "POST",
      body: formData,
    }).then(normalizeUser);
  },

  async search(query = "", page = 1) {
    const params = new URLSearchParams({ search: query.trim().replace(/^@+/, ""), page: String(page) });
    return mapPage(await request<LaravelPage<ApiUser>>(`/user?${params}`), normalizeUser);
  },

  getById(id: string) {
    return request<ApiUser>(`/user/${encodeURIComponent(id)}`).then(normalizeUser);
  },
};

export const conversationsApi = {
  async list(currentUserId: string, page = 1) {
    const result = await request<LaravelPage<ApiConversation>>(`/conversations?page=${page}`);
    return mapPage(result, (conversation) => normalizeConversation(conversation, currentUserId));
  },

  async createPrivate(userId: string, currentUserId: string) {
    const result = await request<ApiConversation>("/conversations/private", {
      method: "POST",
      body: JSON.stringify({ user_id: userId }),
    });
    return normalizeConversation(result, currentUserId);
  },

  async createGroup(payload: { title: string; memberIds: string[] }, currentUserId: string) {
    const result = await request<ApiConversation>("/conversation/group", {
      method: "POST",
      body: JSON.stringify({ title: payload.title, member_ids: payload.memberIds }),
    });
    return normalizeConversation(result, currentUserId);
  },

  async getDetails(id: string, currentUserId: string): Promise<ConversationDetails> {
    const result = await request<ApiConversation>(conversationPath(id));
    return {
      conversation: normalizeConversation(result, currentUserId),
      ownerId: String(result.created_by),
      members: (result.users ?? []).map(normalizeUser),
    };
  },

  updateGroup(id: string, title: string, photo?: File) {
    const body = new FormData();
    if (photo) {
      body.set("_method", "PATCH");
      body.set("title", title);
      body.set("photo", photo);
    }
    return request<ApiConversation>(`/conversations/${encodeURIComponent(id)}`, {
      method: photo ? "POST" : "PATCH",
      body: photo ? body : JSON.stringify({ title }),
    });
  },

  addMember(id: string, userId: string) {
    return request<{ success: boolean; message: string }>(`${conversationPath(id)}/members`, {
      method: "POST",
      body: JSON.stringify({ user_id: userId }),
    });
  },

  removeMember(id: string, userId: string) {
    return request<{ success: boolean; message: string }>(
      `${conversationPath(id)}/members/${encodeURIComponent(userId)}`,
      { method: "DELETE" }
    );
  },

  leaveGroup(id: string, successorId?: string) {
    return request<{ success: boolean; message: string }>(
      `/conversations/${encodeURIComponent(id)}/members/me`,
      { method: "DELETE", body: JSON.stringify(successorId ? { successor_id: successorId } : {}) }
    );
  },
};

export const messagesApi = {
  async list(
    conversationId: string,
    currentUserId: string,
    cursor?: string
  ): Promise<MessagePage> {
    const search = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    const page = await request<MessageCursorPage>(
      `/conversations/${encodeURIComponent(conversationId)}/messages${search}`
    );

    return {
      messages: page.data
        .map((message) => normalizeMessage(message, currentUserId))
        .reverse(),
      nextCursor: page.next_cursor ?? null,
    };
  },

  async send(
    conversationId: string,
    content: string,
    currentUserId: string,
    image?: File,
  ): Promise<Message> {
    const form = new FormData();
    if (image) {
      form.set("image", image);
      if (content) form.set("body", content);
    }
    const message = await request<ApiMessage>(
      `/conversations/${encodeURIComponent(conversationId)}/messages`,
      {
        method: "POST",
        body: image ? form : JSON.stringify({ body: content }),
      }
    );

    return normalizeMessage(message, currentUserId);
  },

  async getImage(messageId: string, attachmentId: string, signal: AbortSignal): Promise<Blob> {
    const token = authStorage.getToken();
    const path = `/messages/${encodeURIComponent(messageId)}/attachments/${encodeURIComponent(attachmentId)}`;
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal,
    });
    if (!response.ok) throw new ApiError("Could not load the photo.", response.status);
    return response.blob();
  },

  async edit(messageId: string, content: string): Promise<Message> {
    const message = await request<ApiMessage>(`/messages/${encodeURIComponent(messageId)}`, {
      method: "PATCH",
      body: JSON.stringify({ body: content }),
    });

    return normalizeMessage(message, String(message.sender_id));
  },

  remove(messageId: string) {
    return request<void>(
      `/messages/${encodeURIComponent(messageId)}`,
      {
        method: "DELETE",
      }
    );
  },

  markAsRead(messageId: string) {
    return request<MessageReadReceipt>(
      `/messages/${encodeURIComponent(messageId)}/read`,
      {
        method: "POST",
      }
    );
  },
};
