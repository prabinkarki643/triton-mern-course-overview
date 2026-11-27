// src/services/api.ts
// The single axios instance. Two interceptors do all the plumbing so no
// component ever thinks about tokens or error shapes.
import axios from "axios";
import { getToken, removeToken } from "@/lib/auth";

// Exported so lib/image-url.ts can derive the backend's origin from it.
export const API_URL: string =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4003/api";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Attach the JWT to every request, if we have one.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Let the browser set the Content-Type for file uploads.
  //
  // THIS LINE IS WHY UPLOADS WORK. The instance above declares a default
  // Content-Type of application/json, and axios does NOT override an
  // explicitly configured default -- not even for FormData. So without
  // this, a multipart upload goes out labelled application/json, with no
  // `boundary=...`, multer cannot find where one part ends and the next
  // begins, and the server sees a request with no file attached.
  //
  // Deleting the header makes the browser generate
  // `multipart/form-data; boundary=----WebKitFormBoundary...` itself,
  // which is the only way to get the boundary right.
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

// Handle expired tokens, and surface the server's message as error.message
// so every hook can just do toast.error(error.message).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // typeof window guard: this module can be imported on the server, where
    // `window` does not exist. Without it the production build fails.
    if (error.response?.status === 401 && typeof window !== "undefined") {
      const onAuthPage =
        window.location.pathname === "/login" ||
        window.location.pathname === "/register";
      if (!onAuthPage) {
        removeToken();
        // A HARD navigation on purpose, not router.push().
        //
        // Three reasons. This module is not a component, so there is no
        // router to reach for. An expired token means every cached query is
        // stale, and a full reload throws the whole React Query cache away
        // rather than leaving one user's data on screen. And the server
        // components rendered with the old cookie need re-rendering anyway.
        //
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = "/login";
        return Promise.reject(error);
      }
    }

    // Prefer the first field error from the backend's validateResult, so the
    // user is told "Fare cannot be negative" rather than "Request failed
    // with status code 400".
    const firstFieldError = error.response?.data?.errors?.[0]?.message;
    if (firstFieldError) {
      error.message = firstFieldError;
      return Promise.reject(error);
    }

    const serverMessage = error.response?.data?.message;
    if (serverMessage) {
      error.message = serverMessage;
    }

    return Promise.reject(error);
  }
);

export default api;
