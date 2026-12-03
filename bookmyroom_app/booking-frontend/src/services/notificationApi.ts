// src/services/notificationApi.ts
// Unwrap the { data } envelope once, same as bookingApi.
import api from "./api";
import type {
  Notification,
  NotificationFilters,
  NotificationsResponse,
} from "@/types/notification";

export const notificationApi = {
  async getMy(
    filters: NotificationFilters = {}
  ): Promise<NotificationsResponse> {
    const { data } = await api.get<NotificationsResponse>("/notifications", {
      params: filters,
    });
    return data;
  },

  // Returns just the number. Its own endpoint because the bell polls it.
  async getUnreadCount(): Promise<number> {
    const { data } = await api.get<{ data: { count: number } }>(
      "/notifications/unread-count"
    );
    return data.data.count;
  },

  async markRead(id: string): Promise<Notification> {
    const { data } = await api.patch<{ data: Notification }>(
      `/notifications/${id}/read`
    );
    return data.data;
  },

  async markAllRead(): Promise<number> {
    const { data } = await api.post<{ data: { updated: number } }>(
      "/notifications/read-all"
    );
    return data.data.updated;
  },
};
