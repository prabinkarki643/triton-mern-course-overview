// src/hooks/useDashboard.ts
"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/services/dashboardApi";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  operatorStats: () => [...dashboardKeys.all, "operator", "stats"] as const,
  operatorRecent: () => [...dashboardKeys.all, "operator", "recent"] as const,
  operatorRevenue: (days: number) =>
    [...dashboardKeys.all, "operator", "revenue", days] as const,
  userStats: () => [...dashboardKeys.all, "user", "stats"] as const,
};

export function useOperatorStats() {
  return useQuery({
    queryKey: dashboardKeys.operatorStats(),
    queryFn: () => dashboardApi.getOperatorStats(),
  });
}

export function useOperatorRecentBookings() {
  return useQuery({
    queryKey: dashboardKeys.operatorRecent(),
    queryFn: () => dashboardApi.getOperatorRecentBookings(),
  });
}

export function useOperatorRevenue(days = 30) {
  return useQuery({
    queryKey: dashboardKeys.operatorRevenue(days),
    queryFn: () => dashboardApi.getOperatorRevenue(days),
    placeholderData: (previousData) => previousData,
  });
}

export function useUserStats() {
  return useQuery({
    queryKey: dashboardKeys.userStats(),
    queryFn: () => dashboardApi.getUserStats(),
  });
}
