// src/services/dashboardApi.ts
import api from "./api";
import type {
  DashboardBooking,
  OperatorStats,
  RevenuePoint,
  UserStats,
} from "@/types/dashboard";

export const dashboardApi = {
  async getOperatorStats(): Promise<OperatorStats> {
    const { data } = await api.get<{ data: OperatorStats }>(
      "/dashboard/operator/stats"
    );
    return data.data;
  },

  async getOperatorRecentBookings(): Promise<DashboardBooking[]> {
    const { data } = await api.get<{ data: DashboardBooking[] }>(
      "/dashboard/operator/recent-bookings"
    );
    return data.data;
  },

  async getOperatorRevenue(days = 30): Promise<RevenuePoint[]> {
    const { data } = await api.get<{ data: RevenuePoint[] }>(
      "/dashboard/operator/revenue",
      { params: { days } }
    );
    return data.data;
  },

  async getUserStats(): Promise<UserStats> {
    const { data } = await api.get<{ data: UserStats }>(
      "/dashboard/user/stats"
    );
    return data.data;
  },
};
