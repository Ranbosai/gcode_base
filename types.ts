export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  username: string;
  password?: string; // Should not be stored in a real app
  role: UserRole;
  isBlocked: boolean;
  registrationDate: Date;
  region: string;
}

export interface Comment {
  id: string;
  videoId: string;
  author: string;
  text: string;
  timestamp: Date;
  isFlagged?: boolean;
}

export interface ChatMessage {
  id: string;
  author: string;
  text: string;
  timestamp: Date;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string;
  uploader: string;
  likes: number;
  dislikes: number;
}

export enum View {
  PLATFORM,
  LOGIN,
  REGISTER,
  ADMIN,
}

export enum PlatformTab {
  DESCRIPTION = 'DESCRIPTION',
  COMMENTS = 'COMMENTS',
  LIVE_CHAT = 'LIVE_CHAT',
}