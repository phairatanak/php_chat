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
  timestamp: string;
  dateGroup?: string;
  isOwn?: boolean;
  readStatus?: "sent" | "delivered" | "read";
}

export interface Conversation {
  id: string;
  type: ConversationType;
  title: string;
  subtitle?: string;
  avatar?: string;
  initials?: string;
  status?: UserStatus;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isUnread?: boolean;
}