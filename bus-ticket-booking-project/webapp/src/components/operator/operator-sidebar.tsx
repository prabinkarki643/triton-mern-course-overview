// src/components/operator/operator-sidebar.tsx
"use client";

import Link from "next/link";
import { Bus } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { OperatorNavMain } from "./operator-nav-main";
import { OperatorNavUser } from "./operator-nav-user";
import type { User } from "@/types/user";

export function OperatorSidebar({ user }: { user: User }) {
  return (
    // collapsible="icon" is why every nav button carries a tooltip -- at
    // icon width the tooltip is the only label.
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/operator/dashboard" />}
              size="lg"
            >
              <div className="bg-brand-strong text-brand-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                <Bus className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">BookBusTicket</span>
                <span className="truncate text-xs">Operator Portal</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <OperatorNavMain />
      </SidebarContent>

      <SidebarFooter>
        <OperatorNavUser user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
