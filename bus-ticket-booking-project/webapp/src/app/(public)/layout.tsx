// src/app/(public)/layout.tsx
// Navbar shell with NO guard. Anyone can search departures and look at a
// seat map; they only need an account to actually book.
//
// It is a separate group from (protected) purely so these pages stay
// statically renderable -- they read no cookie, so Next can prerender them.
import { Navbar } from "@/components/layout/navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">{children}</div>
    </div>
  );
}
