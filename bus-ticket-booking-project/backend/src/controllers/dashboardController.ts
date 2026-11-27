// src/controllers/dashboardController.ts
// Numbers for the two dashboards.
//
// These use MongoDB's aggregation pipeline rather than fetching everything
// and counting in JavaScript. With a thousand bookings the difference does
// not show; with a hundred thousand, one approach still works.
import { Request, Response } from "express";
import mongoose from "mongoose";
import Booking from "../models/Booking";
import Bus from "../models/Bus";
import BusRoute from "../models/BusRoute";
import Trip from "../models/Trip";

// GET /api/dashboard/operator/stats
export const getOperatorStats = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const operatorId = new mongoose.Types.ObjectId(req.user!.userId);

    const tripIds = await Trip.find({ operator: operatorId }).distinct("_id");

    const [totalBuses, totalRoutes, scheduledTrips, bookingStats] =
      await Promise.all([
        Bus.countDocuments({ operator: operatorId }),
        BusRoute.countDocuments({ operator: operatorId }),
        Trip.countDocuments({ operator: operatorId, status: "scheduled" }),
        Booking.aggregate([
          { $match: { trip: { $in: tripIds } } },
          {
            $group: {
              _id: null,
              totalBookings: { $sum: 1 },
              // Revenue counts PAID money only. Counting pending bookings as
              // revenue would flatter the number and mean nothing.
              totalRevenue: {
                $sum: {
                  $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalPrice", 0],
                },
              },
              pendingBookings: {
                $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
              },
              confirmedBookings: {
                $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] },
              },
              cancelledBookings: {
                $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
              },
              seatsSold: {
                $sum: {
                  $cond: [
                    { $ne: ["$status", "cancelled"] },
                    { $size: "$seats" },
                    0,
                  ],
                },
              },
            },
          },
        ]),
      ]);

    // An operator with no bookings yet gets no group, not a group of zeros.
    const stats = bookingStats[0] ?? {
      totalBookings: 0,
      totalRevenue: 0,
      pendingBookings: 0,
      confirmedBookings: 0,
      cancelledBookings: 0,
      seatsSold: 0,
    };

    res.json({
      data: {
        totalBuses,
        totalRoutes,
        scheduledTrips,
        totalBookings: stats.totalBookings,
        totalRevenue: stats.totalRevenue,
        pendingBookings: stats.pendingBookings,
        confirmedBookings: stats.confirmedBookings,
        cancelledBookings: stats.cancelledBookings,
        seatsSold: stats.seatsSold,
      },
    });
  } catch (error: unknown) {
    console.error("getOperatorStats error:", error);
    res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
};

// GET /api/dashboard/operator/recent-bookings
export const getOperatorRecentBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const tripIds = await Trip.find({ operator: req.user!.userId }).distinct(
      "_id"
    );

    const bookings = await Booking.find({ trip: { $in: tripIds } })
      .populate({
        path: "trip",
        select: "departureDate departureTime",
        populate: [
          { path: "bus", select: "busNumber" },
          { path: "busRoute", select: "origin destination" },
        ],
      })
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ data: bookings });
  } catch (error: unknown) {
    console.error("getOperatorRecentBookings error:", error);
    res.status(500).json({ message: "Failed to fetch recent bookings" });
  }
};

// GET /api/dashboard/operator/revenue?days=30
// One row per day for the dashboard chart.
export const getOperatorRevenue = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const days: number = Math.min(
      Math.max(Number(req.query.days) || 30, 1),
      365
    );

    // Everything here is in UTC, deliberately.
    //
    // $dateToString groups by UTC day unless told otherwise, so the keys
    // coming back from Mongo are UTC dates. If we built our own keys from
    // LOCAL midnight, toISOString() would shift them back a day in any
    // timezone ahead of UTC (local 21 Nov 00:00 in Nepal is 20 Nov 18:15Z),
    // the two sets of keys would never match, and every bucket would read
    // zero while the database held real bookings.
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - (days - 1));

    const tripIds = await Trip.find({ operator: req.user!.userId }).distinct(
      "_id"
    );

    const rows = await Booking.aggregate<{
      _id: string;
      revenue: number;
      bookings: number;
    }>([
      {
        $match: {
          trip: { $in: tripIds },
          createdAt: { $gte: since },
          status: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          // Group by calendar day, as a plain "2026-11-27" string so the
          // chart can use it as a category without any date parsing.
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: {
            $sum: {
              $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalPrice", 0],
            },
          },
          bookings: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Aggregation only returns days that had bookings. A chart needs every
    // day, or a quiet Tuesday silently disappears and the line lies about
    // the shape of the week.
    const byDate = new Map(rows.map((row) => [row._id, row]));
    const series: { date: string; revenue: number; bookings: number }[] = [];

    for (let i = 0; i < days; i++) {
      const day = new Date(since);
      day.setUTCDate(day.getUTCDate() + i);
      const key: string = day.toISOString().slice(0, 10);
      const row = byDate.get(key);

      series.push({
        date: key,
        revenue: row?.revenue ?? 0,
        bookings: row?.bookings ?? 0,
      });
    }

    res.json({ data: series });
  } catch (error: unknown) {
    console.error("getOperatorRevenue error:", error);
    res.status(500).json({ message: "Failed to fetch revenue" });
  }
};

// GET /api/dashboard/user/stats
export const getUserStats = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user!.userId);

    const stats = await Booking.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          totalSpent: {
            $sum: {
              $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalPrice", 0],
            },
          },
          seatsBooked: {
            $sum: {
              $cond: [
                { $ne: ["$status", "cancelled"] },
                { $size: "$seats" },
                0,
              ],
            },
          },
        },
      },
    ]);

    // "Upcoming" needs the trip's departure date, which lives on another
    // collection, so this one is a lookup rather than a plain match.
    const upcoming = await Booking.aggregate([
      { $match: { user: userId, status: { $ne: "cancelled" } } },
      {
        $lookup: {
          from: "trips",
          localField: "trip",
          foreignField: "_id",
          as: "trip",
        },
      },
      { $unwind: "$trip" },
      { $match: { "trip.departureDate": { $gte: new Date() } } },
      { $count: "count" },
    ]);

    const base = stats[0] ?? {
      totalBookings: 0,
      totalSpent: 0,
      seatsBooked: 0,
    };

    res.json({
      data: {
        totalBookings: base.totalBookings,
        totalSpent: base.totalSpent,
        seatsBooked: base.seatsBooked,
        upcomingBookings: upcoming[0]?.count ?? 0,
      },
    });
  } catch (error: unknown) {
    console.error("getUserStats error:", error);
    res.status(500).json({ message: "Failed to fetch your stats" });
  }
};
