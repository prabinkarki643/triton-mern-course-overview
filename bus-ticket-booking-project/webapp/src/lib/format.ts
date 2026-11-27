// src/lib/format.ts
// Formatting helpers, in one place.
//
// BookMyRoom copies its own formatDate into six files and writes currency
// three different ways ("Rs500", "Rs 1,200", "Rs 1200"). That is how a
// codebase ends up with two date formats on the same screen.

export function formatDate(iso: string | Date): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// "Mon 30 Nov" -- for a departure, where the weekday matters to a traveller.
export function formatDateWithWeekday(iso: string | Date): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

export function formatDateTime(iso: string | Date): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// The input type="date" value for a Date, in local time.
//
// NOT toISOString().slice(0, 10) -- that converts to UTC first, so in any
// timezone ahead of UTC a date picked as "30 Nov" is submitted as "29 Nov".
export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayInputValue(): string {
  return toDateInputValue(new Date());
}

// One currency format for the whole app.
export function formatNpr(amount: number): string {
  return `Rs ${amount.toLocaleString("en-GB")}`;
}

// "07:00" -> "07:00". Kept as a function so a future switch to 12-hour
// display is one edit rather than forty.
export function formatTime(time: string): string {
  return time;
}

// "7h" or "7h 30m", from the route's decimal durationHours.
export function formatDuration(hours: number): string {
  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  if (minutes === 0) return `${whole}h`;
  return `${whole}h ${minutes}m`;
}

// Initials for an avatar fallback.
export function initialsOf(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}
