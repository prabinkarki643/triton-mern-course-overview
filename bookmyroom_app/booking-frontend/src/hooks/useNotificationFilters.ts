// src/hooks/useNotificationFilters.ts
// Same shape as useBookingFilters -- filter state lives in the URL, so the
// notifications page survives a refresh and can be linked to.
import { useSearchParams } from "react-router-dom";
import type { NotificationFilters } from "@/types/notification";

export function useNotificationFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: NotificationFilters = {
    page: Number(searchParams.get("page")) || 1,
    limit: Number(searchParams.get("limit")) || 10,
    // A query string is text, so "true" is the only truthy spelling here.
    unreadOnly: searchParams.get("unreadOnly") === "true" || undefined,
  };

  const setFilters = (updates: Partial<NotificationFilters>): void => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      // No `value === ""` test here. Compare with useRoomFilters, which
      // does have one: its search and location filters are plain strings,
      // where an empty box genuinely means "no filter". Every filter here
      // is a number or a boolean, so "" is not a value this can hold --
      // and TypeScript rejects the comparison. `false` is dropped rather
      // than written, so turning the toggle off leaves a clean URL
      // instead of "?unreadOnly=false".
      if (value === undefined || value === null || value === false) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }
    setSearchParams(next, { replace: true });
  };

  const setFilter = <K extends keyof NotificationFilters>(
    key: K,
    value: NotificationFilters[K]
  ): void => {
    setFilters({ [key]: value, page: 1 } as Partial<NotificationFilters>);
  };

  const resetFilters = (): void => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  return { filters, setFilters, setFilter, resetFilters };
}
