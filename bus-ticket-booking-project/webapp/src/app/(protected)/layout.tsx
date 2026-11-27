// src/app/(protected)/layout.tsx
// The guard. Anything inside (protected) requires a token cookie.
//
// This checks only that a cookie EXISTS -- it does not verify the JWT. That
// is deliberate: it is a user-experience guard, so people are not shown
// pages that cannot load. Anyone can open DevTools and type a fake `token`
// cookie, and they will get past this file.
//
// The real enforcement is requireAuth on the backend, which verifies the
// signature with our secret on every protected endpoint. A forged cookie
// gets an empty page and a 401 from every API call.
//
// This only works because the token is in a COOKIE. A cookie is sent with
// the request, so the server can read it before rendering. With
// localStorage this file could not see the token at all -- the page would
// have to render, reach the browser, and only then discover you are not
// logged in.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = (await cookies()).get("token")?.value;

  if (!token) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">{children}</div>
    </div>
  );
}
