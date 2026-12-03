// src/hooks/useNotifications.ts
// Query keys factory + one focused hook per action, same shape as
// useBookings.ts. Owners and guests use the same hooks -- the backend
// scopes every query to the caller, so there is nothing role-specific here.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { notificationApi } from "@/services/notificationApi";
import type { NotificationFilters } from "@/types/notification";

export const notificationKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationKeys.all, "list"] as const,
  list: (filters: NotificationFilters) =>
    [...notificationKeys.lists(), filters] as const,
  unreadCount: () => [...notificationKeys.all, "unread-count"] as const,
};

// How often the bell re-checks the unread count. Long enough to be cheap,
// short enough that a notification feels live. A socket would be instant,
// but that is a lot of moving parts for one number -- see Lesson 27.1.
const UNREAD_POLL_MS = 60_000;

// --- Queries -----------------------------------------------------------

export function useNotifications(filters: NotificationFilters = {}) {
  return useQuery({
    queryKey: notificationKeys.list(filters),
    queryFn: () => notificationApi.getMy(filters),
    placeholderData: (previousData) => previousData,
    enabled: !!localStorage.getItem("token"),
  });
}

// The bell badge. Polled on an interval, and refetched when the tab regains
// focus so coming back to the browser shows a current number immediately.
//
// The `enabled` guard matters more than it looks: api.ts redirects to
// /login on any 401, so an unguarded poll would throw a logged-out visitor
// off the page they were reading.
export function useUnreadCount() {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: () => notificationApi.getUnreadCount(),
    enabled: !!localStorage.getItem("token"),
    refetchInterval: UNREAD_POLL_MS,
    refetchOnWindowFocus: true,
  });
}

// --- Mutations ---------------------------------------------------------

// No success toast here, deliberately. Clicking a notification already
// navigates you somewhere -- a toast on top of that is noise. This is the
// one place we break the "every mutation toasts" habit from useBookings.
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationApi.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to mark notification read");
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationApi.markAllRead(),
    onSuccess: (updated: number) => {
      // Only worth saying something when there was actually something to
      // clear -- "0 notifications marked read" is not news.
      if (updated > 0) {
        toast.success(
          updated === 1
            ? "1 notification marked as read"
            : `${updated} notifications marked as read`
        );
      }
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to mark notifications read");
    },
  });
}
