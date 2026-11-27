// src/hooks/use-url-filters.ts
"use client";

// Filters live in the URL, not in useState.
//
// Three things fall out of that for free: the back button works, a filtered
// list can be bookmarked or shared, and -- because the filters object goes
// straight into the React Query key -- every distinct URL is its own cache
// entry. Press back and the previous page is already there.
//
// BookMyRoom has three nearly identical copies of this (useRoomFilters,
// useRoomsFilters -- yes, one letter apart -- and useBookingFilters). This
// is one generic hook the three callers parameterise.
import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type FilterValue = string | number | undefined;

export function useUrlFilters<T extends Record<string, FilterValue>>(
  numericKeys: readonly (keyof T & string)[] = [],
  defaults: Partial<T> = {}
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo(() => {
    const result: Record<string, FilterValue> = { ...defaults };

    searchParams.forEach((value, key) => {
      if (value === "") return;
      result[key] = (numericKeys as readonly string[]).includes(key)
        ? Number(value)
        : value;
    });

    return result as T;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const setFilters = useCallback(
    (updates: Partial<T>): void => {
      const next = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(updates)) {
        // Empty means "no filter", so the param is removed rather than set
        // to "" -- otherwise ?busType= would be a different cache key from
        // no busType at all.
        if (value === undefined || value === "" || value === null) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }

      // replace, not push: twenty filter tweaks should not mean twenty
      // presses of the back button to leave the page.
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Changing any filter resets to page 1. Without this, narrowing a filter
  // while on page 4 shows an empty list and looks like a bug.
  //
  // Except when the key IS page -- the reset would then overwrite the page
  // the caller just asked for, and every "next page" click would land back
  // on page 1.
  const setFilter = useCallback(
    (key: keyof T & string, value: FilterValue): void => {
      const updates =
        key === "page" ? { page: value } : { [key]: value, page: 1 };
      // A computed key cannot be proven to fit Partial<T>, so this needs the
      // two-step cast. The call sites pass real keys of T.
      setFilters(updates as unknown as Partial<T>);
    },
    [setFilters]
  );

  const resetFilters = useCallback((): void => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const hasActiveFilters: boolean = useMemo(() => {
    let count = 0;
    searchParams.forEach((_value, key) => {
      if (key !== "page" && key !== "limit") count += 1;
    });
    return count > 0;
  }, [searchParams]);

  return { filters, setFilters, setFilter, resetFilters, hasActiveFilters };
}
