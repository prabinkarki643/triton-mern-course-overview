// src/components/operator/operator-nav-main.tsx
"use client";

// Dashboard (flat), then Buses / Routes / Trips as collapsible groups, then
// Bookings (flat). Active state comes from the pathname, so a hard refresh
// on any operator URL shows the right highlight and opens the right group.
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bus,
  CalendarClock,
  ChevronRight,
  LayoutDashboard,
  Route,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

type NavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  // Dashboard must match exactly, or it would stay highlighted on every
  // /operator/* page.
  exact?: boolean;
  items?: { title: string; url: string }[];
};

const navMain: NavItem[] = [
  {
    title: "Dashboard",
    url: "/operator/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    title: "Buses",
    url: "/operator/buses",
    icon: Bus,
    items: [
      { title: "All buses", url: "/operator/buses" },
      { title: "Add a bus", url: "/operator/buses/new" },
    ],
  },
  {
    title: "Routes",
    url: "/operator/routes",
    icon: Route,
    items: [
      { title: "All routes", url: "/operator/routes" },
      { title: "Add a route", url: "/operator/routes/new" },
    ],
  },
  {
    title: "Trips",
    url: "/operator/trips",
    icon: CalendarClock,
    items: [
      { title: "All trips", url: "/operator/trips" },
      { title: "Schedule a trip", url: "/operator/trips/new" },
    ],
  },
  {
    title: "Bookings",
    url: "/operator/bookings",
    icon: Ticket,
  },
];

export function OperatorNavMain() {
  const pathname = usePathname();

  const isItemActive = (item: NavItem): boolean =>
    item.exact ? pathname === item.url : pathname.startsWith(item.url);

  const isChildActive = (item: NavItem): boolean =>
    item.items?.some(
      (sub) => pathname === sub.url || pathname.startsWith(`${sub.url}/`)
    ) ?? false;

  // Only the user's EXPLICIT toggles are stored. Whether a group is open is
  // then derived: an explicit choice wins, otherwise it follows the route.
  //
  // The obvious alternative -- hold the full open/closed map in state and
  // sync it from the pathname in an effect -- needs a setState inside an
  // effect, which costs a second render pass on every navigation and is
  // flagged by eslint-config-next. Deriving needs neither.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  const isGroupOpen = (item: NavItem): boolean =>
    toggled[item.title] ?? isChildActive(item);

  return (
    <SidebarGroup>
      <SidebarMenu>
        {navMain.map((item) =>
          (item.items ?? []).length > 0 ? (
            // render={<SidebarMenuItem />} makes the Collapsible BE the
            // <li>. A wrapper div here would put a div straight inside a
            // <ul>, which is invalid HTML.
            <Collapsible
              key={item.title}
              render={<SidebarMenuItem />}
              open={isGroupOpen(item)}
              onOpenChange={(open) =>
                setToggled((prev) => ({ ...prev, [item.title]: open }))
              }
              className="group/collapsible"
            >
                {/* `render`, not `asChild`. This shadcn build sits on
                    @base-ui/react, whose composition prop is render. */}
                <CollapsibleTrigger
                  render={
                    <SidebarMenuButton
                      tooltip={item.title}
                      isActive={isItemActive(item)}
                    />
                  }
                >
                  <item.icon />
                  <span>{item.title}</span>
                  {/* The group class sits on Collapsible (the root), which
                      carries data-open. */}
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton
                          render={<Link href={subItem.url} />}
                          isActive={pathname === subItem.url}
                        >
                          <span>{subItem.title}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
            </Collapsible>
          ) : (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                render={<Link href={item.url} />}
                tooltip={item.title}
                isActive={isItemActive(item)}
              >
                <item.icon />
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        )}
      </SidebarMenu>
    </SidebarGroup>
  );
}
