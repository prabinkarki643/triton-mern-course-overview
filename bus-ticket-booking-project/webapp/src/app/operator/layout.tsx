// src/app/operator/layout.tsx
// The operator portal's guard AND its shell.
//
// Not a route group: /operator is a real URL segment, so the path itself
// already tells you the boundary. This is how the reference project mounts
// its owner portal at /owner with its own layout.
//
// This guard goes further than (protected)'s. A cookie tells us somebody is
// logged in; it cannot tell us they are an OPERATOR, because the role lives
// inside the signed JWT. So we ask the API who they are, server-side, and
// redirect a customer away before any operator page renders.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { OperatorShell } from "@/components/operator/operator-shell";
import type { User } from "@/types/user";

async function getCurrentUser(token: string): Promise<User | null> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    // Never cache a per-user request, or one operator sees another's name.
    cache: "no-store",
  });

  if (!res.ok) return null;

  const { data }: { data: User } = await res.json();
  return data;
}

export default async function OperatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    redirect("/login");
  }

  const user = await getCurrentUser(token);

  // No user means the token was forged or has expired.
  if (!user) {
    redirect("/login");
  }

  if (user.role !== "operator") {
    redirect("/");
  }

  // The sidebar writes its open/closed state to this cookie. Reading it on
  // the server and passing it as defaultOpen is why a hard refresh does not
  // flash the sidebar open before collapsing it. The reference project sets
  // the same cookie but, being a SPA, can never read it this early.
  const sidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <OperatorShell defaultOpen={sidebarOpen} user={user}>
      {children}
    </OperatorShell>
  );
}
