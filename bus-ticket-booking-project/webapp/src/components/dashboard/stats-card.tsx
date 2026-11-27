// src/components/dashboard/stats-card.tsx
// One card, one number, one icon. Renders a Skeleton while loading so the
// card does not collapse and then snap back open.
//
// A stat tile is NOT a chart. A single number with no comparison is better
// read than plotted, which is why these four sit above the charts rather
// than being turned into a bar each.
import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  hint?: string;
  isLoading?: boolean;
}

export function StatsCard({
  title,
  value,
  icon,
  hint,
  isLoading,
}: StatsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
        {hint && !isLoading && (
          <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
        )}
      </CardContent>
    </Card>
  );
}
