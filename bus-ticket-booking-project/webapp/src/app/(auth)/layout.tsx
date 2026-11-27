// src/app/(auth)/layout.tsx
// Shared shell for login, register and forgot-password. Also bounces anyone
// who is ALREADY logged in -- reading the cookie on the server, before the
// form renders, so there is no flash of a login page you did not need.
//
// (auth) is in round brackets, so it groups these pages under one layout
// without appearing in the URL: this file governs /login, not /auth/login.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Bus } from "lucide-react";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // await -- cookies() is asynchronous. Older tutorials show it without,
  // because it changed in Next.js 15.
  const token = (await cookies()).get("token")?.value;

  if (token) {
    redirect("/");
  }

  return (
    <main className="bg-muted/40 flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <Link href="/" className="flex items-center gap-2 font-semibold">
        <div className="bg-brand-strong text-brand-foreground flex size-8 items-center justify-center rounded-lg">
          <Bus className="size-4" />
        </div>
        BookBusTicket
      </Link>

      {children}

      <p className="text-muted-foreground text-xs">
        A teaching project &mdash; do not use real passwords.
      </p>
    </main>
  );
}
