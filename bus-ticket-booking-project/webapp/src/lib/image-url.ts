// src/lib/image-url.ts
// The API stores bare filenames and serves them from /uploads/buses/. The
// images therefore live on the BACKEND's origin, not this app's, so a plain
// <img src="/uploads/..."> would 404.
//
// BookMyRoom repeats this `.replace(/\/api\/?$/, "")` in six components. One
// of them will eventually be missed when the URL changes.
import { API_URL } from "@/services/api";

// http://localhost:4003/api -> http://localhost:4003
function serverOrigin(): string {
  return API_URL.replace(/\/api\/?$/, "");
}

export function busImageUrl(filename: string): string {
  return `${serverOrigin()}/uploads/buses/${filename}`;
}

export function routeImageUrl(filename: string): string {
  return `${serverOrigin()}/uploads/routes/${filename}`;
}

// The first photo, or null when a bus has none -- callers render a
// placeholder rather than a broken image.
export function firstBusImageUrl(images: string[] | undefined): string | null {
  if (!images || images.length === 0) return null;
  return busImageUrl(images[0]);
}
