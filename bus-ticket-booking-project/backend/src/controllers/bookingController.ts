// src/controllers/bookingController.ts
// Booking seats on a trip, and the lifecycle afterwards.
//
// THE IMPORTANT PART IS createBooking. In the room-booking reference project
// a room is one bookable unit, so a date-range overlap query is enough. A bus
// has forty separate units, and two people can click seat B3 in the same
// second. Read the comment above the findOneAndUpdate before changing it.
import { Request, Response } from "express";
import Booking, { type IBooking } from "../models/Booking";
import Trip, { type ITrip } from "../models/Trip";
import User, { type IUser } from "../models/User";
import type { IBus } from "../models/Bus";
import type { IBusRoute } from "../models/BusRoute";
import { buildSeatMap } from "../utils/seatMap";
import { generateTicketRef } from "../utils/ticketRef";
import {
  bookingCreatedOperatorEmail,
  bookingStatusUpdatedCustomerEmail,
  sendMail,
  type BookingMailTrip,
} from "../services/mailService";

// A departure is a date plus a time of day. Combine them to know whether it
// has already left.
function departureInstant(trip: ITrip): Date {
  const [hours, minutes] = trip.departureTime.split(":").map(Number);
  const instant = new Date(trip.departureDate);
  instant.setHours(hours, minutes, 0, 0);
  return instant;
}

function mailTripFrom(trip: ITrip): BookingMailTrip {
  const bus = trip.bus as unknown as IBus | null;
  const route = trip.busRoute as unknown as IBusRoute | null;
  return {
    origin: route?.origin ?? "",
    destination: route?.destination ?? "",
    departureDate: trip.departureDate,
    departureTime: trip.departureTime,
    busNumber: bus?.busNumber ?? "",
  };
}

// Fire-and-forget: an SMTP outage must never fail a booking the customer has
// already paid for.
async function notifyOperatorOfNewBooking(
  booking: IBooking,
  trip: ITrip,
  customer: IUser
): Promise<void> {
  const operator: IUser | null = await User.findById(trip.operator);
  if (!operator) return;

  const { subject, html } = bookingCreatedOperatorEmail({
    operatorName: operator.name,
    customerName: customer.name,
    customerEmail: customer.email,
    trip: mailTripFrom(trip),
    seats: booking.seats,
    totalPrice: booking.totalPrice,
    ticketRef: booking.ticketRef,
  });

  await sendMail({ to: operator.email, subject, html });
}

// POST /api/bookings
export const createBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { trip: tripId, seats, passengers, paymentMethod } = req.body;

    const trip: ITrip | null = await Trip.findById(tripId)
      .populate("bus")
      .populate("busRoute");

    if (!trip) {
      res.status(404).json({ message: "Trip not found" });
      return;
    }

    if (trip.status !== "scheduled") {
      res
        .status(400)
        .json({ message: "This departure is no longer open for booking" });
      return;
    }

    if (departureInstant(trip) <= new Date()) {
      res.status(400).json({ message: "This bus has already departed" });
      return;
    }

    const bus = trip.bus as unknown as IBus | null;
    if (!bus) {
      res.status(404).json({ message: "The bus for this trip is missing" });
      return;
    }

    // Do these seats exist on this coach? The validator checked the FORMAT
    // of "B3"; only the bus's own layout can say whether B3 is real.
    const { allSeats } = buildSeatMap(bus.seatLayout);
    const unknownSeat: string | undefined = (seats as string[]).find(
      (seat) => !allSeats.includes(seat)
    );

    if (unknownSeat) {
      res.status(400).json({
        message: `Seat ${unknownSeat} does not exist on bus ${bus.busNumber}`,
      });
      return;
    }

    // ---------------------------------------------------------------------
    // The seat hold. This single call is both the availability check and the
    // claim, which is what makes it safe.
    //
    // The filter says "this trip, still scheduled, and none of these seats
    // already taken". If it matches, the update adds the seats in the same
    // operation. A second request arriving a millisecond later no longer
    // matches the filter -- the seats are in bookedSeats by then -- so it
    // gets null and a 409.
    //
    // Checking availability with a find() and then writing would leave a gap
    // between the two where both requests believe the seat is free. No
    // transaction and no replica set needed; one document, one atomic write.
    // ---------------------------------------------------------------------
    const claimedTrip: ITrip | null = await Trip.findOneAndUpdate(
      {
        _id: tripId,
        status: "scheduled",
        bookedSeats: { $nin: seats },
      },
      { $addToSet: { bookedSeats: { $each: seats } } },
      // Give us the document AFTER the update. Mongoose 9 deprecated the
      // older `{ new: true }` spelling of this.
      { returnDocument: "after" }
    );

    if (!claimedTrip) {
      res.status(409).json({
        message:
          "One or more of those seats has just been taken. Please pick again.",
      });
      return;
    }

    const totalPrice: number = trip.fare * (seats as string[]).length;

    let booking: IBooking;
    try {
      booking = await Booking.create({
        trip: tripId,
        user: req.user!.userId,
        seats,
        passengers,
        totalPrice,
        ticketRef: generateTicketRef(),
        status: "pending",
        paymentMethod,
      });
    } catch (createError: unknown) {
      // The seats are held but there is no booking to hold them. Give them
      // back, or they are lost for the life of the trip.
      await Trip.updateOne(
        { _id: tripId },
        { $pullAll: { bookedSeats: seats } }
      );
      throw createError;
    }

    const populated = await Booking.findById(booking._id)
      .populate({
        path: "trip",
        populate: [
          { path: "bus", select: "busNumber busType amenities images" },
          { path: "busRoute", select: "origin destination durationHours" },
        ],
      })
      .populate("user", "name email phone");

    const customer: IUser | null = await User.findById(req.user!.userId);
    if (customer) {
      void notifyOperatorOfNewBooking(booking, trip, customer).catch((err) => {
        console.error("Booking email notification failed:", err);
      });
    }

    res.status(201).json({ data: populated });
  } catch (error: unknown) {
    console.error("createBooking error:", error);
    res.status(500).json({ message: "Failed to create booking" });
  }
};

// GET /api/bookings/my -- the customer's own bookings
export const getMyBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { status, page, limit } = req.query as {
      status?: string;
      page?: number;
      limit?: number;
    };

    const filter: Record<string, unknown> = { user: req.user!.userId };
    if (status) filter.status = status;

    const pageNum: number = Number(page) || 1;
    const limitNum: number = Number(limit) || 10;
    const skip: number = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate({
          path: "trip",
          populate: [
            { path: "bus", select: "busNumber busType images" },
            { path: "busRoute", select: "origin destination durationHours" },
          ],
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);

    const totalPages: number = Math.ceil(total / limitNum);

    res.json({
      data: bookings,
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
    console.error("getMyBookings error:", error);
    res.status(500).json({ message: "Failed to fetch your bookings" });
  }
};

// GET /api/bookings/operator -- bookings across all of this operator's trips
export const getOperatorBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { status, page, limit } = req.query as {
      status?: string;
      page?: number;
      limit?: number;
    };

    // Which trips are mine? Then: bookings on those trips.
    const tripIds = await Trip.find({ operator: req.user!.userId }).distinct(
      "_id"
    );

    const filter: Record<string, unknown> = { trip: { $in: tripIds } };
    if (status) filter.status = status;

    const pageNum: number = Number(page) || 1;
    const limitNum: number = Number(limit) || 10;
    const skip: number = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate({
          path: "trip",
          populate: [
            { path: "bus", select: "busNumber busType" },
            { path: "busRoute", select: "origin destination" },
          ],
        })
        .populate("user", "name email phone")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);

    const totalPages: number = Math.ceil(total / limitNum);

    res.json({
      data: bookings,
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
    console.error("getOperatorBookings error:", error);
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
};

// GET /api/bookings/:id -- the customer who booked it, or the trip's operator
export const getBookingById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking: IBooking | null = await Booking.findById(req.params.id)
      .populate({
        path: "trip",
        populate: [
          { path: "bus", select: "busNumber busType amenities images" },
          {
            path: "busRoute",
            select: "origin destination distanceKm durationHours",
          },
          { path: "operator", select: "name email phone" },
        ],
      })
      .populate("user", "name email phone");

    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    const trip = booking.trip as unknown as ITrip;
    const bookingUser = booking.user as unknown as IUser;

    const isCustomer: boolean =
      bookingUser._id?.toString() === req.user!.userId;
    const isOperator: boolean =
      trip?.operator?._id?.toString() === req.user!.userId ||
      trip?.operator?.toString() === req.user!.userId;

    // Same 404 for "not yours" as "not found" -- never confirm existence.
    if (!isCustomer && !isOperator) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    res.json({ data: booking });
  } catch (error: unknown) {
    console.error("getBookingById error:", error);
    res.status(500).json({ message: "Failed to fetch booking" });
  }
};

// PATCH /api/bookings/:id/status -- confirm or cancel
export const updateBookingStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { status, cancellationReason } = req.body;

    const booking: IBooking | null = await Booking.findById(
      req.params.id
    ).populate({
      path: "trip",
      populate: [
        { path: "bus", select: "busNumber" },
        { path: "busRoute", select: "origin destination" },
      ],
    });

    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    const trip = booking.trip as unknown as ITrip;

    const isCustomer: boolean = booking.user.toString() === req.user!.userId;
    const isOperator: boolean = trip.operator.toString() === req.user!.userId;

    if (!isCustomer && !isOperator) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    if (booking.status === "cancelled") {
      res
        .status(400)
        .json({ message: "This booking has already been cancelled" });
      return;
    }

    // Only the operator confirms. A customer confirming their own booking
    // would make the whole approval step meaningless.
    if (status === "confirmed") {
      if (!isOperator) {
        res
          .status(403)
          .json({ message: "Only the operator can confirm a booking" });
        return;
      }
      if (booking.status === "confirmed") {
        res.status(400).json({ message: "This booking is already confirmed" });
        return;
      }
      booking.status = "confirmed";
    }

    if (status === "cancelled") {
      // A customer may only withdraw while it is still pending; once
      // confirmed, they have a reserved seat and the operator decides.
      if (isCustomer && !isOperator && booking.status !== "pending") {
        res.status(400).json({
          message:
            "This booking is already confirmed. Contact the operator to cancel it.",
        });
        return;
      }

      booking.status = "cancelled";
      booking.cancellationReason =
        cancellationReason ||
        (isOperator ? "Cancelled by the operator" : "Cancelled by the customer");

      // Release the seats so somebody else can buy them.
      await Trip.updateOne(
        { _id: trip._id },
        { $pullAll: { bookedSeats: booking.seats } }
      );
    }

    await booking.save();

    const customer: IUser | null = await User.findById(booking.user);
    if (customer) {
      const { subject, html } = bookingStatusUpdatedCustomerEmail({
        customerName: customer.name,
        status: booking.status as "confirmed" | "cancelled",
        reason: booking.cancellationReason,
        trip: mailTripFrom(trip),
        seats: booking.seats,
        ticketRef: booking.ticketRef,
      });

      void sendMail({ to: customer.email, subject, html }).catch((err) => {
        console.error("Booking status email failed:", err);
      });
    }

    res.json({ data: booking });
  } catch (error: unknown) {
    console.error("updateBookingStatus error:", error);
    res.status(500).json({ message: "Failed to update booking" });
  }
};

// PATCH /api/bookings/:id/mark-paid -- operator records cash received
export const markBookingPaid = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking: IBooking | null = await Booking.findById(
      req.params.id
    ).populate("trip");

    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    const trip = booking.trip as unknown as ITrip;

    if (trip.operator.toString() !== req.user!.userId) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    if (booking.paymentMethod !== "cod") {
      res.status(400).json({
        message: "Only cash bookings can be marked paid by hand",
      });
      return;
    }

    if (booking.paymentStatus === "paid") {
      res.status(400).json({ message: "This booking is already paid" });
      return;
    }

    if (booking.status === "cancelled") {
      res
        .status(400)
        .json({ message: "This booking has been cancelled" });
      return;
    }

    booking.paymentStatus = "paid";
    if (booking.status === "pending") {
      booking.status = "confirmed";
    }
    await booking.save();

    res.json({ data: booking });
  } catch (error: unknown) {
    console.error("markBookingPaid error:", error);
    res.status(500).json({ message: "Failed to mark booking paid" });
  }
};

// GET /api/bookings/:id/ticket -- everything the printable e-ticket needs
export const getBookingTicket = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking: IBooking | null = await Booking.findById(req.params.id)
      .populate({
        path: "trip",
        populate: [
          { path: "bus", select: "busNumber busType" },
          {
            path: "busRoute",
            select: "origin destination distanceKm durationHours",
          },
          { path: "operator", select: "name phone" },
        ],
      })
      .populate("user", "name email phone");

    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    const bookingUser = booking.user as unknown as IUser;
    if (bookingUser._id?.toString() !== req.user!.userId) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    res.json({ data: booking });
  } catch (error: unknown) {
    console.error("getBookingTicket error:", error);
    res.status(500).json({ message: "Failed to fetch ticket" });
  }
};

// GET /api/bookings/verify/:ticketRef
// PUBLIC and unauthenticated -- this is what the ticket's QR code resolves
// to, so a conductor with a phone can check a ticket without logging in.
//
// It therefore returns the bare minimum: enough to say "this is a real,
// paid ticket for these seats on this bus", and nothing that would leak a
// passenger's identity to whoever scans the code.
export const verifyTicket = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const ticketRef: string = String(req.params.ticketRef).toUpperCase();

    const booking: IBooking | null = await Booking.findOne({
      ticketRef,
    }).populate({
      path: "trip",
      populate: [
        { path: "bus", select: "busNumber busType" },
        { path: "busRoute", select: "origin destination" },
      ],
    });

    if (!booking) {
      res.status(404).json({ message: "No ticket found with that reference" });
      return;
    }

    const trip = booking.trip as unknown as ITrip | null;
    const bus = trip?.bus as unknown as IBus | null;
    const route = trip?.busRoute as unknown as IBusRoute | null;

    res.json({
      data: {
        ticketRef: booking.ticketRef,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        seats: booking.seats,
        passengerCount: booking.passengers.length,
        origin: route?.origin ?? null,
        destination: route?.destination ?? null,
        departureDate: trip?.departureDate ?? null,
        departureTime: trip?.departureTime ?? null,
        busNumber: bus?.busNumber ?? null,
        busType: bus?.busType ?? null,
      },
    });
  } catch (error: unknown) {
    console.error("verifyTicket error:", error);
    res.status(500).json({ message: "Failed to verify ticket" });
  }
};
