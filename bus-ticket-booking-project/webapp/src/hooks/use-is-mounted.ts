// src/hooks/use-is-mounted.ts
"use client";

// "Has this component reached the browser yet?"
//
// WHY THIS EXISTS. Anything that reads a cookie or the theme renders
// differently on the server than in the browser: `document.cookie` does not
// exist on the server, so the server always renders the logged-out state,
// and the first client render then disagrees. React calls that a hydration
// mismatch. The fix is to render a neutral placeholder until mount.
//
// WHY NOT useEffect(() => setMounted(true), []). That is the pattern you
// will see in most tutorials -- and in project lesson 04 -- and it works.
// But it sets state from inside an effect, which schedules a second render
// pass, and eslint-config-next now flags it ("Calling setState
// synchronously within an effect can trigger cascading renders").
//
// useSyncExternalStore is built for exactly this question: give React a
// server snapshot and a client snapshot and let it reconcile them. The
// store never changes, so `subscribe` is a no-op.
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );
}
