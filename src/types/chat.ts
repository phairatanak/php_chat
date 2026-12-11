export type UserStatus = "online" | "offline" | "away";
export type ConversationType = "private" | "group";

export interface User {
  id: string;
  name: string;
  username: string;
  email?: string;
  avatar?: string;
  initials?: string;
  status: UserStatus;
  statusText?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName?: string;
  senderAvatar?: string;
  content: string;
  images?: { id: string }[];
  timestamp: string;
  createdAt?: string;
  dateGroup?: string;
  isOwn?: boolean;
  readStatus?: "sent" | "delivered" | "read";
}

export interface Conversation {
  id: string;
  type: ConversationType;
  title: string;
  subtitle?: string;
  memberCount?: number;
  avatar?: string;
  initials?: string;
  status?: UserStatus;
  lastMessage: string;
  lastMessageId?: string;
  lastMessageTime: string;
  unreadCount: number;
  isUnread?: boolean;
}
