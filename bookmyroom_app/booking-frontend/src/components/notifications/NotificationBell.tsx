// src/components/NotificationBell.tsx
// Matches Lesson 27.1. The header bell: an unread badge over a popover
// listing the ten most recent notifications.
//
// Used by BOTH shells -- MainLayout's Navbar (guests) and OwnerLayout's
// header (owners). It needs no role prop, because the backend decides what
// the caller is allowed to see.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  formatRelativeTime,
  formatUnreadBadge,
  notificationMeta,
} from "@/components/notifications/notification-ui";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadCount,
} from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";
import type { Notification } from "@/types/notification";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const { data: unreadCount = 0 } = useUnreadCount();
  // Only the first ten -- "View all" exists for the rest.
  const { data, isLoading } = useNotifications({ limit: 10 });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const notifications = data?.data ?? [];

  const handleSelect = (notification: Notification) => {
    // Mark first, then navigate. Fire-and-forget: if the mark fails the
    // user still gets where they were going, and the badge corrects itself
    // on the next poll.
    if (!notification.readAt) {
      markRead.mutate(notification._id);
    }
    setOpen(false);
    if (notification.linkPath) {
      navigate(notification.linkPath);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
        >
          <Bell />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-medium text-white">
              {formatUnreadBadge(unreadCount)}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <span className="text-sm font-medium">Notifications</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => markAllRead.mutate()}
              disabled={markAllRead.isPending}
            >
              {markAllRead.isPending ? "Marking…" : "Mark all read"}
            </Button>
          )}
        </div>

        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <p className="text-muted-foreground px-3 py-6 text-center text-sm">
              Loading…
            </p>
          ) : notifications.length === 0 ? (
            <p className="text-muted-foreground px-3 py-6 text-center text-sm">
              Nothing yet — you are all caught up.
            </p>
          ) : (
            <ul className="divide-y">
              {notifications.map((notification) => {
                const meta = notificationMeta(notification.type);
                const Icon = meta.icon;
                const unread = !notification.readAt;

                return (
                  <li key={notification._id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(notification)}
                      className={cn(
                        "hover:bg-muted flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors",
                        unread && "bg-muted/40"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                          meta.accent
                        )}
                      >
                        <Icon className="size-3.5" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-medium">
                            {notification.title}
                          </span>
                          {unread && (
                            <span
                              className="size-1.5 shrink-0 rounded-full bg-rose-600"
                              aria-hidden
                            />
                          )}
                        </span>
                        {notification.body && (
                          <span className="text-muted-foreground mt-0.5 block text-xs leading-snug">
                            {notification.body}
                          </span>
                        )}
                        <span className="text-muted-foreground mt-1 block text-[11px]">
                          {formatRelativeTime(notification.createdAt)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t p-1">
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => setOpen(false)}
            asChild
          >
            <Link to="/notifications">View all notifications</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
