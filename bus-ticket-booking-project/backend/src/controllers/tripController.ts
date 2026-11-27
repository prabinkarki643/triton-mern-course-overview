// src/controllers/tripController.ts
// Trips are what customers search and book. This file holds the public
// search, which is the busiest endpoint in the app.
//
// On the search: "from Kathmandu to Pokhara" is a filter on the ROUTE, and
// "AC bus" is a filter on the BUS, but we are querying trips. Rather than
// reach for an aggregation with two $lookups, we resolve the matching route
// and bus ids first and then use $in. Two extra round trips, far easier to
// read, and both collections are small and indexed.
import { Request, Response } from "express";
import Bus, { type BusType, type IBus } from "../models/Bus";
import BusRoute from "../models/BusRoute";
import Trip, { type ITrip } from "../models/Trip";
import Booking from "../models/Booking";
import { buildSeatMap } from "../utils/seatMap";

// Midnight-to-midnight window for a single calendar day. A departureDate is
// stored as a Date, so matching one day means a range, not equality.
function dayRange(date: Date): { $gte: Date; $lt: Date } {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { $gte: start, $lt: end };
}

// GET /api/trips -- public search
export const getTrips = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      from,
      to,
      date,
      busType,
      minFare,
      maxFare,
      status,
      sort,
      page,
      limit,
    } = req.query as {
      from?: string;
      to?: string;
      date?: Date;
      busType?: string;
      minFare?: number;
      maxFare?: number;
      status?: string;
      sort?: "departure_asc" | "departure_desc" | "fare_asc" | "fare_desc";
      page?: number;
      limit?: number;
    };

    const filter: Record<string, unknown> = {
      // Customers should never be offered a cancelled departure.
      status: status || "scheduled",
    };

    // Resolve the route filter first.
    if (from || to) {
      const routeFilter: Record<string, unknown> = {};
      if (from) routeFilter.origin = { $regex: from, $options: "i" };
      if (to) routeFilter.destination = { $regex: to, $options: "i" };

      const routeIds = await BusRoute.find(routeFilter).distinct("_id");

      // No route matches, so no trip can. Reply now rather than running a
      // query guaranteed to return nothing.
      if (routeIds.length === 0) {
        res.json({
          data: [],
          meta: {
            page: Number(page) || 1,
            limit: Number(limit) || 10,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPrevPage: false,
          },
        });
        return;
      }

      filter.busRoute = { $in: routeIds };
    }

    // Then the bus filter. The validator already restricted busType to the
    // enum, so the cast is safe -- req.query is just typed too loosely to
    // know that.
    if (busType) {
      const busIds = await Bus.find({
        busType: busType as BusType,
      }).distinct("_id");

      if (busIds.length === 0) {
        res.json({
          data: [],
          meta: {
            page: Number(page) || 1,
            limit: Number(limit) || 10,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPrevPage: false,
          },
        });
        return;
      }

      filter.bus = { $in: busIds };
    }

    if (date) {
      filter.departureDate = dayRange(date);
    } else {
      // No date given: show today onwards. Nobody wants last week's buses.
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      filter.departureDate = { $gte: today };
    }

    if (minFare !== undefined || maxFare !== undefined) {
      const fareRange: Record<string, number> = {};
      if (minFare !== undefined) fareRange.$gte = minFare;
      if (maxFare !== undefined) fareRange.$lte = maxFare;
      filter.fare = fareRange;
    }

    let sortOption: Record<string, 1 | -1> = {
      departureDate: 1,
      departureTime: 1,
    };
    if (sort === "departure_desc")
      sortOption = { departureDate: -1, departureTime: -1 };
    else if (sort === "fare_asc") sortOption = { fare: 1 };
    else if (sort === "fare_desc") sortOption = { fare: -1 };

    const pageNum: number = Number(page) || 1;
    const limitNum: number = Number(limit) || 10;
    const skip: number = (pageNum - 1) * limitNum;

    const [trips, total] = await Promise.all([
      Trip.find(filter)
        .populate("bus", "busNumber busType totalSeats amenities images")
        .populate("busRoute", "origin destination distanceKm durationHours")
        .populate("operator", "name")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Trip.countDocuments(filter),
    ]);

    // availableSeats is derived, never stored -- two numbers that must agree
    // are two chances to disagree.
    const withAvailability = trips.map((trip) => {
      const bus = trip.bus as unknown as IBus | null;
      const totalSeats: number = bus?.totalSeats ?? 0;
      return {
        ...trip.toObject(),
        availableSeats: Math.max(0, totalSeats - trip.bookedSeats.length),
      };
    });

    const totalPages: number = Math.ceil(total / limitNum);

    res.json({
      data: withAvailability,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error: unknown) {
    console.error("getTrips error:", error);
    res.status(500).json({ message: "Failed to fetch trips" });
  }
};

// GET /api/trips/my-trips -- the operator's schedule
export const getMyTrips = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { date, status, sort, page, limit } = req.query as {
      date?: Date;
      status?: string;
      sort?: "departure_asc" | "departure_desc" | "fare_asc" | "fare_desc";
      page?: number;
      limit?: number;
    };

    const filter: Record<string, unknown> = { operator: req.user!.userId };

    if (status) filter.status = status;
    if (date) filter.departureDate = dayRange(date);

    let sortOption: Record<string, 1 | -1> = {
      departureDate: -1,
      departureTime: -1,
    };
    if (sort === "departure_asc")
      sortOption = { departureDate: 1, departureTime: 1 };
    else if (sort === "fare_asc") sortOption = { fare: 1 };
    else if (sort === "fare_desc") sortOption = { fare: -1 };

    const pageNum: number = Number(page) || 1;
    const limitNum: number = Number(limit) || 10;
    const skip: number = (pageNum - 1) * limitNum;

    const [trips, total] = await Promise.all([
      Trip.find(filter)
        .populate("bus", "busNumber busType totalSeats")
        .populate("busRoute", "origin destination")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Trip.countDocuments(filter),
    ]);

    const withAvailability = trips.map((trip) => {
      const bus = trip.bus as unknown as IBus | null;
      const totalSeats: number = bus?.totalSeats ?? 0;
      return {
        ...trip.toObject(),
        availableSeats: Math.max(0, totalSeats - trip.bookedSeats.length),
      };
    });

    const totalPages: number = Math.ceil(total / limitNum);

    res.json({
      data: withAvailability,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error: unknown) {
    console.error("getMyTrips error:", error);
    res.status(500).json({ message: "Failed to fetch your trips" });
  }
};

// GET /api/trips/:id -- public. Carries the seat map and which seats are gone.
export const getTripById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const trip: ITrip | null = await Trip.findById(req.params.id)
      .populate("bus")
      .populate("busRoute")
      .populate("operator", "name email phone");

    if (!trip) {
      res.status(404).json({ message: "Trip not found" });
      return;
    }

    const bus = trip.bus as unknown as IBus | null;
    const totalSeats: number = bus?.totalSeats ?? 0;

    res.json({
      data: {
        ...trip.toObject(),
        seatMap: bus ? buildSeatMap(bus.seatLayout) : null,
        availableSeats: Math.max(0, totalSeats - trip.bookedSeats.length),
      },
    });
  } catch (error: unknown) {
    console.error("getTripById error:", error);
    res.status(500).json({ message: "Failed to fetch trip" });
  }
};

// POST /api/trips -- operator schedules a departure
export const createTrip = async (req: Request, res: Response): Promise<void> => {
  try {
    const { bus: busId, busRoute: routeId, departureDate, departureTime, arrivalTime, fare } =
      req.body;

    // Both the bus and the route must belong to this operator. Without these
    // checks an operator could schedule someone else's coach.
    const bus: IBus | null = await Bus.findById(busId);
    if (!bus) {
      res.status(404).json({ message: "Bus not found" });
      return;
    }
    if (bus.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only schedule your own buses" });
      return;
    }

    const route = await BusRoute.findById(routeId);
    if (!route) {
      res.status(404).json({ message: "Route not found" });
      return;
    }
    if (route.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only use your own routes" });
      return;
    }

    const departure: Date = departureDate;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    if (departure < todayStart) {
      res
        .status(400)
        .json({ message: "Departure date cannot be in the past" });
      return;
    }

    const trip: ITrip = await Trip.create({
      bus: busId,
      busRoute: routeId,
      operator: req.user!.userId,
      departureDate: departure,
      departureTime,
      arrivalTime,
      fare,
    });

    const populated = await Trip.findById(trip._id)
      .populate("bus", "busNumber busType totalSeats")
      .populate("busRoute", "origin destination");

    res.status(201).json({ data: populated });
  } catch (error: unknown) {
    console.error("createTrip error:", error);

    // The unique index on bus + date + time. A coach cannot be in two places
    // at once, and the database is the right place to insist on that.
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      res.status(409).json({
        message: "This bus is already scheduled at that date and time",
      });
      return;
    }

    res.status(500).json({ message: "Failed to create trip" });
  }
};

// PUT /api/trips/:id
export const updateTrip = async (req: Request, res: Response): Promise<void> => {
  try {
    const trip: ITrip | null = await Trip.findById(req.params.id);

    if (!trip) {
      res.status(404).json({ message: "Trip not found" });
      return;
    }

    if (trip.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only edit your own trips" });
      return;
    }

    const {
      bus: busId,
      busRoute: routeId,
      departureDate,
      departureTime,
      arrivalTime,
      fare,
    } = req.body;

    const hasBookings: boolean = trip.bookedSeats.length > 0;

    // Once seats are sold, the only thing safe to change is the fare for
    // future buyers. Moving the bus or the departure would change what
    // existing passengers have already paid for.
    if (
      hasBookings &&
      (busId !== undefined ||
        routeId !== undefined ||
        departureDate !== undefined ||
        departureTime !== undefined)
    ) {
      res.status(409).json({
        message:
          "This trip already has bookings, so the bus, route and departure cannot be changed",
      });
      return;
    }

    if (busId !== undefined) {
      const bus: IBus | null = await Bus.findById(busId);
      if (!bus) {
        res.status(404).json({ message: "Bus not found" });
        return;
      }
      if (bus.operator.toString() !== req.user!.userId) {
        res
          .status(403)
          .json({ message: "You can only schedule your own buses" });
        return;
      }
      trip.bus = busId;
    }

    if (routeId !== undefined) {
      const route = await BusRoute.findById(routeId);
      if (!route) {
        res.status(404).json({ message: "Route not found" });
        return;
      }
      if (route.operator.toString() !== req.user!.userId) {
        res.status(403).json({ message: "You can only use your own routes" });
        return;
      }
      trip.busRoute = routeId;
    }

    if (departureDate !== undefined) trip.departureDate = departureDate;
    if (departureTime !== undefined) trip.departureTime = departureTime;
    if (arrivalTime !== undefined) trip.arrivalTime = arrivalTime;
    if (fare !== undefined) trip.fare = fare;

    await trip.save();

    const populated = await Trip.findById(trip._id)
      .populate("bus", "busNumber busType totalSeats")
      .populate("busRoute", "origin destination");

    res.json({ data: populated });
  } catch (error: unknown) {
    console.error("updateTrip error:", error);

    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      res.status(409).json({
        message: "This bus is already scheduled at that date and time",
      });
      return;
    }

    res.status(500).json({ message: "Failed to update trip" });
  }
};

// PATCH /api/trips/:id/status
export const updateTripStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { status } = req.body;

    const trip: ITrip | null = await Trip.findById(req.params.id);

    if (!trip) {
      res.status(404).json({ message: "Trip not found" });
      return;
    }

    if (trip.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only edit your own trips" });
      return;
    }

    trip.status = status;
    await trip.save();

    // Cancelling a departure cancels its bookings -- leaving them
    // "confirmed" on a bus that is not running would be worse than useless.
    if (status === "cancelled") {
      await Booking.updateMany(
        { trip: trip._id, status: { $ne: "cancelled" } },
        {
          $set: {
            status: "cancelled",
            cancellationReason: "The operator cancelled this departure",
          },
        }
      );
    }

    res.json({ data: trip });
  } catch (error: unknown) {
    console.error("updateTripStatus error:", error);
    res.status(500).json({ message: "Failed to update trip status" });
  }
};

// DELETE /api/trips/:id
export const deleteTrip = async (req: Request, res: Response): Promise<void> => {
  try {
    const trip: ITrip | null = await Trip.findById(req.params.id);

    if (!trip) {
      res.status(404).json({ message: "Trip not found" });
      return;
    }

    if (trip.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only delete your own trips" });
      return;
    }

    const liveBookings: number = await Booking.countDocuments({
      trip: trip._id,
      status: { $ne: "cancelled" },
    });

    if (liveBookings > 0) {
      res.status(409).json({
        message:
          "This trip has live bookings. Cancel the trip instead of deleting it.",
      });
      return;
    }

    await trip.deleteOne();

    res.status(204).send();
  } catch (error: unknown) {
    console.error("deleteTrip error:", error);
    res.status(500).json({ message: "Failed to delete trip" });
  }
};
