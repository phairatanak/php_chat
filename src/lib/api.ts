import { Conversation, Message, User } from "@/types/chat";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";

const TOKEN_KEY = "connecthub_token";

export const authStorage = {
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(TOKEN_KEY, token);
  },
  clearToken(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(TOKEN_KEY);
  },
};

export interface AuthResponse {
  token: string;
  user: User;
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = authStorage.getToken();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `API Error (${res.status})`);
  }

  return (data.data ?? data) as T;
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
    });
  },

  login(payload: { identifier: string; password: string }) {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  logout() {
    return request<{ message: string }>("/auth/logout", {
      method: "POST",
    });
  },
};

export const usersApi = {
  getMe() {
    return request<User>("/users/me");
  },

  updateMe(payload: {
    name?: string;
    username?: string;
    email?: string;
    avatar?: string;
    statusText?: string;
  }) {
    return request<User>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  uploadAvatar(file: File) {
    const token = authStorage.getToken();
    const formData = new FormData();
    formData.append("avatar", file);

    return fetch(`${API_BASE_URL}/users/me/avatar`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Upload Error (${res.status})`);
      }
      return (data.data ?? data) as User;
    });
  },

  search(query = "") {
    const q = encodeURIComponent(query.trim());
    return request<User[]>(`/users?q=${q}`);
  },

  getById(id: string) {
    return request<User>(`/users/${encodeURIComponent(id)}`);
  },
};

export const conversationsApi = {
  list(params?: { filter?: "all" | "unread" | "groups"; q?: string }) {
    const search = new URLSearchParams();
    if (params?.filter) search.set("filter", params.filter);
    if (params?.q) search.set("q", params.q);
    const qs = search.toString() ? `?${search.toString()}` : "";
    return request<Conversation[]>(`/conversations${qs}`);
  },

  createPrivate(userId: string) {
    return request<Conversation>("/conversations/private", {
      method: "POST",
      body: JSON.stringify({ user_id: userId }),
    });
  },

  createGroup(payload: { title: string; subtitle?: string; memberIds: string[] }) {
    return request<Conversation>("/conversations/group", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getDetails(id: string) {
    return request<Conversation>(`/conversations/${encodeURIComponent(id)}`);
  },

  updateGroup(id: string, payload: { title?: string; subtitle?: string }) {
    return request<Conversation>(`/conversations/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  addMember(conversationId: string, userId: string) {
    return request<Conversation>(
      `/conversations/${encodeURIComponent(conversationId)}/members`,
      {
        method: "POST",
        body: JSON.stringify({ user_id: userId }),
      }
    );
  },

  removeMember(conversationId: string, userId: string) {
    return request<Conversation>(
      `/conversations/${encodeURIComponent(conversationId)}/members/${encodeURIComponent(userId)}`,
      {
        method: "DELETE",
      }
    );
  },
};

export const messagesApi = {
  list(conversationId: string, page = 1) {
    return request<Message[]>(
      `/conversations/${encodeURIComponent(conversationId)}/messages?page=${page}`
    );
  },

  send(conversationId: string, content: string) {
    return request<Message>(
      `/conversations/${encodeURIComponent(conversationId)}/messages`,
      {
        method: "POST",
        body: JSON.stringify({ content }),
      }
    );
  },

  edit(messageId: string, content: string) {
    return request<Message>(`/messages/${encodeURIComponent(messageId)}`, {
      method: "PATCH",
      body: JSON.stringify({ content }),
    });
  },

  remove(messageId: string) {
    return request<{ message: string }>(
      `/messages/${encodeURIComponent(messageId)}`,
      {
        method: "DELETE",
      }
    );
  },

  markAsRead(messageId: string) {
    return request<Message>(
      `/messages/${encodeURIComponent(messageId)}/read`,
      {
        method: "POST",
      }
    );
  },
};