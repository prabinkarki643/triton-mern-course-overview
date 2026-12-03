// src/types/notification.ts
// Mirrors the backend Notification model. `readAt` is optional rather than
// a boolean: absent means unread, and when present it tells you when.
import type { PaginationMeta } from "./room";

export type NotificationType =
  | "booking_created"
  | "booking_confirmed"
  | "booking_cancelled"
  | "payment_received";

export interface Notification {
  _id: string;
  user: string;
  type: NotificationType;
  title: string;
  body?: string;
  // A path inside this app, e.g. "/bookings/652f..." -- never a full URL.
  linkPath?: string;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationFilters {
  unreadOnly?: boolean;
  page?: number;
  limit?: number;
}

export interface NotificationsResponse {
  data: Notification[];
  meta: PaginationMeta;
}

export interface UnreadCountResponse {
  data: { count: number };
}
