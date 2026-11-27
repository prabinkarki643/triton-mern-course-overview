// src/config/paths.ts
// Every filesystem path in the app derives from this one anchor -- change it
// once and everywhere follows. __dirname here is src/config/, so go up twice
// to reach the backend project root.
import path from "path";

export const APP_ROOT: string = path.resolve(__dirname, "..", "..");

export const paths = {
  root: APP_ROOT,
  uploads: path.join(APP_ROOT, "uploads"),
  busImages: path.join(APP_ROOT, "uploads", "buses"),
  routeImages: path.join(APP_ROOT, "uploads", "routes"),
} as const;
