// src/hooks/use-mobile.ts
// Shipped by shadcn, rewritten here for one reason: its original version
// called setState inside an effect, which eslint-config-next now rejects.
//
// A media query is an EXTERNAL system that pushes changes at React, which is
// precisely what useSyncExternalStore is for -- subscribe to the query,
// read its current value, and let React re-render when it flips. No effect,
// no state, no second render pass.
//
// The server snapshot is `false`: a server has no viewport, and guessing
// "mobile" would make the desktop sidebar hydrate as a sheet.
import { useSyncExternalStore } from "react";

const MOBILE_BREAKPOINT = 768;

const query = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

function subscribe(onChange: () => void): () => void {
  const mql = window.matchMedia(query);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
  return window.matchMedia(query).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
