// src/pages/NotificationsPage.tsx
// Matches Lesson 27.1. The "View all notifications" target: the full,
// paginated history with an unread-only filter.
//
// One page serves both roles. It renders inside MainLayout, so an owner
// arriving from their sidebar bell gets the navbar shell here -- that is
// deliberate, since notifications span both sides of the app.
import { useNavigate } from "react-router-dom";
import { BellOff, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { NotificationPagination } from "@/components/notifications/notification-pagination";
import {
  formatRelativeTime,
  notificationMeta,
} from "@/components/notifications/notification-ui";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadCount,
} from "@/hooks/useNotifications";
import { useNotificationFilters } from "@/hooks/useNotificationFilters";
import { cn } from "@/lib/utils";
import type { Notification } from "@/types/notification";

function NotificationsPage() {
  const navigate = useNavigate();
  const { filters, setFilter } = useNotificationFilters();
  const { data, isLoading, isFetching } = useNotifications(filters);
  const { data: unreadCount = 0 } = useUnreadCount();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const notifications = data?.data ?? [];
  const meta = data?.meta;

  const handleSelect = (notification: Notification) => {
    if (!notification.readAt) {
      markRead.mutate(notification._id);
    }
    if (notification.linkPath) {
      navigate(notification.linkPath);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-muted-foreground text-sm">
            {unreadCount > 0
              ? `${unreadCount} unread`
              : "Everything has been read"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* A toggle rather than a Select -- there are only two states, and
              the URL carries it so the choice survives a refresh. */}
          <Button
            variant={filters.unreadOnly ? "default" : "outline"}
            size="sm"
            onClick={() =>
              setFilter("unreadOnly", filters.unreadOnly ? undefined : true)
            }
          >
            Unread only
          </Button>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllRead.mutate()}
              disabled={markAllRead.isPending}
            >
              <CheckCheck className="size-4" />
              {markAllRead.isPending ? "Marking…" : "Mark all read"}
            </Button>
          )}
        </div>
      </div>

      {/* Dim while refetching so a page change reads as "loading" without
          throwing the list away -- placeholderData keeps the old rows. */}
      <div className={cn("space-y-2", isFetching && !isLoading && "opacity-60")}>
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="flex items-start gap-3 py-4">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : notifications.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <BellOff className="text-muted-foreground size-8" />
              <div>
                <p className="font-medium">
                  {filters.unreadOnly
                    ? "No unread notifications"
                    : "No notifications yet"}
                </p>
                <p className="text-muted-foreground text-sm">
                  {filters.unreadOnly
                    ? "You have read everything."
                    : "Booking activity will show up here."}
                </p>
              </div>
              {filters.unreadOnly && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilter("unreadOnly", undefined)}
                >
                  Show all
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          notifications.map((notification) => {
            const nmeta = notificationMeta(notification.type);
            const Icon = nmeta.icon;
            const unread = !notification.readAt;

            return (
              <Card
                key={notification._id}
                className={cn(
                  "transition-colors",
                  unread && "border-rose-200 dark:border-rose-900/60"
                )}
              >
                <CardContent className="p-0">
                  <button
                    type="button"
                    onClick={() => handleSelect(notification)}
                    className="hover:bg-muted/50 flex w-full items-start gap-3 rounded-xl p-4 text-left transition-colors"
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full",
                        nmeta.accent
                      )}
                    >
                      <Icon className="size-4" />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{notification.title}</span>
                        <span className="text-muted-foreground text-xs">
                          {nmeta.label}
                        </span>
                        {unread && (
                          <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-medium text-white">
                            New
                          </span>
                        )}
                      </span>
                      {notification.body && (
                        <span className="text-muted-foreground mt-1 block text-sm">
                          {notification.body}
                        </span>
                      )}
                      <span className="text-muted-foreground mt-1.5 block text-xs">
                        {formatRelativeTime(notification.createdAt)}
                      </span>
                    </span>
                  </button>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <NotificationPagination meta={meta} />
    </div>
  );
}

export default NotificationsPage;
