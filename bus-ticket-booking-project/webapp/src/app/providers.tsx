// src/app/providers.tsx
"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  // useState so the client is created once per mount. Written as
  // `new QueryClient()` directly, a fresh client -- and therefore an empty
  // cache -- would be made on every single render.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 60 * 1000, retry: 1 },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {/* next-themes, used properly. BookMyRoom hand-rolls a theme provider
          while its sonner.tsx imports useTheme from next-themes -- so the
          toaster never actually follows the app's theme. */}
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        {/* The sidebar's collapsed-icon tooltips are the only labels at
            that width, so they must appear immediately. This build's
            TooltipProvider takes `delay` (not Radix's delayDuration) and
            already defaults it to 0. */}
        <TooltipProvider>
          {children}
          <Toaster richColors position="top-right" />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
