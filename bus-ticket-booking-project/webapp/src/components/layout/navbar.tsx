// src/components/layout/navbar.tsx
"use client";

// The shell for public and customer pages. The operator portal does NOT use
// this -- it has its own sidebar layout, exactly as the reference project
// splits MainLayout from OwnerLayout.
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bus, LayoutDashboard, LogOut, Menu, Ticket, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "./theme-toggle";
import { useCurrentUser, useLogout } from "@/hooks/useAuth";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { initialsOf } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { data: user, isLoading } = useCurrentUser();
  const logout = useLogout();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // js-cookie reads document.cookie, which does not exist on the server. So
  // during server rendering getToken() is undefined and this component
  // renders the logged-OUT links. In the browser the cookie IS there, so the
  // first client render shows something else -- two different trees, which
  // React reports as a hydration mismatch.
  //
  // Rendering nothing in the auth area until after mount makes the server
  // and the first client render agree. The nav has a fixed height, so
  // nothing jumps when the real state appears a moment later.
  const mounted = useIsMounted();

  // One array drives the desktop nav AND the mobile sheet, so the two can
  // never drift apart. `show` is the role gate.
  const navLinks = [
    { href: "/trips", label: "Find a bus", show: true },
    { href: "/dashboard", label: "Dashboard", show: !!user },
    { href: "/bookings", label: "My tickets", show: !!user },
    {
      href: "/operator/dashboard",
      label: "Operator portal",
      show: user?.role === "operator",
    },
  ] as const;

  const isActive = (href: string): boolean =>
    pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = (href: string) =>
    cn(
      "text-sm font-medium transition-colors hover:text-foreground",
      isActive(href) ? "text-foreground" : "text-muted-foreground"
    );

  return (
    <header className="bg-background/80 sticky top-0 z-40 border-b backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <div className="bg-brand-strong text-brand-foreground flex size-9 items-center justify-center rounded-lg shadow-sm">
            <Bus className="size-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            BookBusTicket
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {navLinks
            .filter((link) => link.show)
            .map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={linkClass(link.href)}
              >
                {link.label}
              </Link>
            ))}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />

          {!mounted || isLoading ? null : user ? (
            <DropdownMenu>
              {/* `render`, not `asChild` -- this shadcn build composes
                  through @base-ui/react's render prop. */}
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="relative size-9 rounded-full p-0"
                    aria-label="Account menu"
                  />
                }
              >
                <Avatar className="size-9">
                  <AvatarFallback className="text-xs">
                    {initialsOf(user.name)}
                  </AvatarFallback>
                </Avatar>
                {/* An unverified email is worth flagging without an extra
                    row of chrome. */}
                {!user.emailVerified && (
                  <span
                    className="bg-destructive absolute top-0 right-0 size-2.5 rounded-full ring-2 ring-background"
                    aria-label="Email not verified"
                  />
                )}
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                {/* DropdownMenuLabel is Base UI's Menu.GroupLabel and must
                    sit inside a Menu.Group, or it throws at runtime. */}
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-muted-foreground truncate text-xs">
                      {user.email}
                    </p>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/dashboard" />}>
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/bookings" />}>
                  <Ticket className="size-4" />
                  My tickets
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/profile" />}>
                  <User className="size-4" />
                  Profile
                </DropdownMenuItem>
                {user.role === "operator" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      render={<Link href="/operator/dashboard" />}
                    >
                      <Bus className="size-4" />
                      Operator portal
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={logout}>
                  <LogOut className="size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/login" />}
                className="hidden sm:inline-flex"
              >
                Log in
              </Button>
              <Button
                size="sm"
                render={<Link href="/register" />}
                className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
              >
                Sign up
              </Button>
            </div>
          )}

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="mt-2 flex flex-col gap-1 px-4">
                {navLinks
                  .filter((link) => link.show)
                  .map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        isActive(link.href)
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:bg-accent/50"
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
