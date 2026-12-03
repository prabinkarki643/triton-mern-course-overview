// src/components/notification-ui.ts
// Presentation helpers shared by the bell dropdown and the full
// notifications page, so the two can never disagree about what a
// "payment_received" looks like.
import {
  Bell,
  BellRing,
  CalendarCheck,
  CalendarX,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { NotificationType } from "@/types/notification";

export interface NotificationMeta {
  icon: LucideIcon;
  label: string;
  // Tailwind classes for the small round icon chip beside each row.
  accent: string;
}

export const NOTIFICATION_META: Record<NotificationType, NotificationMeta> = {
  booking_created: {
    icon: BellRing,
    label: "New booking",
    accent: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  booking_confirmed: {
    icon: CalendarCheck,
    label: "Confirmed",
    accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  booking_cancelled: {
    icon: CalendarX,
    label: "Cancelled",
    accent: "bg-destructive/10 text-destructive",
  },
  payment_received: {
    icon: Wallet,
    label: "Payment",
    accent: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
};

// Fallback for a type the backend starts sending before the frontend knows
// about it. Without this, a new enum value would crash the row.
export const DEFAULT_NOTIFICATION_META: NotificationMeta = {
  icon: Bell,
  label: "Notification",
  accent: "bg-muted text-muted-foreground",
};

export function notificationMeta(type: NotificationType): NotificationMeta {
  return NOTIFICATION_META[type] ?? DEFAULT_NOTIFICATION_META;
}

// "just now" / "5m ago" / "3h ago" / "2d ago", then a short date once it is
// more than a week old -- past that, "9d ago" is less useful than "14 Mar".
export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 45) return "just now";

  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

// Cap the badge so a busy owner's bell does not grow wider than the icon.
export function formatUnreadBadge(count: number): string {
  return count > 9 ? "9+" : String(count);
}
