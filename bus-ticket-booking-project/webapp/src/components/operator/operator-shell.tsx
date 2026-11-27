// src/components/operator/operator-shell.tsx
"use client";

// SidebarProvider + sidebar + inset, with a sticky header carrying the
// trigger and the route-aware breadcrumbs. The same three pieces as the
// reference project's OwnerLayout.
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { OperatorSidebar } from "./operator-sidebar";
import { HeaderBreadcrumbs } from "./header-breadcrumbs";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { User } from "@/types/user";

interface OperatorShellProps {
  children: React.ReactNode;
  defaultOpen: boolean;
  // Passed down from the server layout, which has already fetched and
  // role-checked the user -- so the sidebar footer shows a name instantly
  // rather than after a client-side round trip.
  user: User;
}

export function OperatorShell({
  children,
  defaultOpen,
  user,
}: OperatorShellProps) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <OperatorSidebar user={user} />
      <SidebarInset>
        <header className="bg-background/80 sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b px-4 backdrop-blur-lg">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <HeaderBreadcrumbs />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        {/* Every operator page renders inside this padding, so pages must
            NOT add their own outer padding. */}
        <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
