import { Conversation, Message, User } from "@/types/chat";

export const CURRENT_USER: User = {
  id: "u_alex",
  name: "Alex Rivera",
  username: "@arivera",
  email: "alex@connecthub.io",
  avatar:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&crop=faces",
  status: "online",
};

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "c_maya",
    type: "private",
    title: "Maya Lin",
    subtitle: "Online now",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=faces",
    status: "online",
    lastMessage: "Updated the Figma handoff tokens for ...",
    lastMessageTime: "10:42 AM",
    unreadCount: 0,
    isUnread: false,
  },
  {
    id: "c_design_team",
    type: "group",
    title: "Design Systems Team",
    subtitle: "12 members",
    initials: "DS",
    lastMessage: "Elena: Contrast audit passed on all...",
    lastMessageTime: "10:38 AM",
    unreadCount: 3,
    isUnread: true,
  },
  {
    id: "c_marcus",
    type: "private",
    title: "Marcus Vance",
    subtitle: "Online now",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&crop=faces",
    status: "online",
    lastMessage: "Can we review the WebSocket rec...",
    lastMessageTime: "9:15 AM",
    unreadCount: 1,
    isUnread: true,
  },
  {
    id: "c_elena",
    type: "private",
    title: "Elena Rostova",
    subtitle: "Online now",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&h=120&fit=crop&crop=faces",
    status: "online",
    lastMessage: "You: Thanks, I merged the typing indica...",
    lastMessageTime: "Yesterday",
    unreadCount: 0,
    isUnread: false,
  },
  {
    id: "c_sprint_14",
    type: "group",
    title: "Sprint 14 QA",
    subtitle: "8 members",
    initials: "QA",
    lastMessage: "Priya: Mobile drawer animations feel cri...",
    lastMessageTime: "Yesterday",
    unreadCount: 0,
    isUnread: false,
  },
  {
    id: "c_david",
    type: "private",
    title: "David Kim",
    subtitle: "Last seen Dec 3",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop&crop=faces",
    status: "offline",
    lastMessage: "Redis cluster failover test completed cl...",
    lastMessageTime: "Dec 3",
    unreadCount: 0,
    isUnread: false,
  },
];

export const INITIAL_MESSAGES: Record<string, Message[]> = {
  c_maya: [
    {
      id: "m_1",
      conversationId: "c_maya",
      senderId: "u_maya",
      senderName: "Maya Lin",
      senderAvatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=faces",
      content:
        "Morning Alex! Did you get a chance to review the updated message bubble spacing for desktop and mobile?",
      timestamp: "10:34 AM",
      dateGroup: "Today",
      isOwn: false,
    },
    {
      id: "m_2",
      conversationId: "c_maya",
      senderId: "u_alex",
      senderName: "Phai Ratanak",
      content:
        "Yes! The 16px outer radius with the 4px corner tail looks super clean. I also aligned the timestamps to tabular numbers.",
      timestamp: "10:36 AM",
      dateGroup: "Today",
      isOwn: true,
      readStatus: "read",
    },
    {
      id: "m_3",
      conversationId: "c_maya",
      senderId: "u_maya",
      senderName: "Keo Pharanith",
      senderAvatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=faces",
      content:
        "Love it. I just pushed the final Figma handoff tokens for the chat header and unread badges.",
      timestamp: "10:42 AM",
      dateGroup: "Today",
      isOwn: false,
    },
  ],
  c_design_team: [
    {
      id: "m_dt_1",
      conversationId: "c_design_team",
      senderId: "u_elena",
      senderName: "Sam Mengly",
      content: "Contrast audit passed on all light and dark bubble tokens.",
      timestamp: "10:38 AM",
      dateGroup: "Today",
      isOwn: false,
    },
  ],
  c_marcus: [
    {
      id: "m_mv_1",
      conversationId: "c_marcus",
      senderId: "u_marcus",
      senderName: "Marcus Vance",
      senderAvatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&crop=faces",
      content: "Can we review the WebSocket reconnection backoff logic today?",
      timestamp: "9:15 AM",
      dateGroup: "Today",
      isOwn: false,
    },
  ],
  c_elena: [
    {
      id: "m_er_1",
      conversationId: "c_elena",
      senderId: "u_alex",
      senderName: "Alex Rivera",
      content: "Thanks, I merged the typing indicator PR.",
      timestamp: "Yesterday",
      dateGroup: "Yesterday",
      isOwn: true,
      readStatus: "read",
    },
  ],
  c_sprint_14: [
    {
      id: "m_s14_1",
      conversationId: "c_sprint_14",
      senderId: "u_priya",
      senderName: "Priya",
      content: "Mobile drawer animations feel crisp at 60fps.",
      timestamp: "Yesterday",
      dateGroup: "Yesterday",
      isOwn: false,
    },
  ],
  c_david: [
    {
      id: "m_dk_1",
      conversationId: "c_david",
      senderId: "u_david",
      senderName: "David Kim",
      senderAvatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop&crop=faces",
      content:
        "Redis cluster failover test completed cleanly with zero dropped events.",
      timestamp: "Dec 3",
      dateGroup: "Dec 3",
      isOwn: false,
    },
  ],
};