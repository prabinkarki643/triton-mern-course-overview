// src/controllers/paymentController.ts
// eSewa ePay v2.
//
// The flow, because it is not obvious from the code alone:
//   1. The browser asks us to start a payment. We build a signed payload and
//      send it back -- we do NOT redirect.
//   2. The browser auto-submits that payload as a form POST to eSewa, and
//      the customer pays on eSewa's own page.
//   3. eSewa redirects the browser to our success_url with a base64 blob.
//   4. We do not believe the blob. We call eSewa's status API server to
//      server, and only then mark the booking paid.
//   5. We redirect the browser back to the frontend.
//
// Step 4 is the one people skip. Without it, anyone can type the success URL
// into their address bar and get a free ticket.
import { Request, Response } from "express";
import Booking, { type IBooking } from "../models/Booking";
import Trip, { type ITrip } from "../models/Trip";
import User, { type IUser } from "../models/User";
import type { IBus } from "../models/Bus";
import type { IBusRoute } from "../models/BusRoute";
import {
  buildPayload,
  decodeCallbackData,
  esewaFormActionUrl,
  verifyTransaction,
} from "../services/esewaService";
import {
  bookingPaymentReceivedEmail,
  sendMail,
  type BookingMailTrip,
} from "../services/mailService";

const SERVER_BASE_URL: string =
  process.env.SERVER_BASE_URL || "http://localhost:4003";
const CLIENT_URL: string = process.env.CLIENT_URL || "http://localhost:3003";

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

// POST /api/payments/initiate
export const initiateEsewaPayment = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { bookingId } = req.body;

    const booking: IBooking | null = await Booking.findById(bookingId);

    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    // Same 404 for "not yours" as "not found" -- never confirm existence.
    if (booking.user.toString() !== req.user!.userId) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    if (booking.paymentMethod !== "esewa") {
      res
        .status(400)
        .json({ message: "This booking is not set to pay by eSewa" });
      return;
    }

    if (booking.paymentStatus === "paid") {
      res.status(400).json({ message: "This booking is already paid" });
      return;
    }

    if (booking.status === "cancelled") {
      res.status(400).json({ message: "This booking has been cancelled" });
      return;
    }

    // A fresh transaction id per attempt. eSewa rejects a reused
    // transaction_uuid, so a retry after a failure needs a new one.
    const transactionId = `ESW-${booking._id}-${Date.now()}`;
    booking.transactionId = transactionId;
    booking.paymentStatus = "pending";
    await booking.save();

    const payload = buildPayload(
      booking.totalPrice,
      transactionId,
      `${SERVER_BASE_URL}/api/payments/esewa/callback/success`,
      `${SERVER_BASE_URL}/api/payments/esewa/callback/failure`
    );

    res.json({
      data: {
        paymentUrl: esewaFormActionUrl(),
        payload,
      },
    });
  } catch (error: unknown) {
    console.error("initiateEsewaPayment error:", error);
    res.status(500).json({ message: "Failed to start payment" });
  }
};

// Both callbacks end by sending the BROWSER somewhere, so they redirect
// rather than reply with JSON.
function redirectToBooking(
  res: Response,
  bookingId: string | null,
  outcome: "success" | "failed"
): void {
  if (!bookingId) {
    res.redirect(`${CLIENT_URL}/bookings?payment=${outcome}`);
    return;
  }
  res.redirect(`${CLIENT_URL}/bookings/${bookingId}?payment=${outcome}`);
}

// GET /api/payments/esewa/callback/success
export const esewaSuccessCallback = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const dataParam = req.query.data as string | undefined;

    if (!dataParam) {
      redirectToBooking(res, null, "failed");
      return;
    }

    const decoded = decodeCallbackData(dataParam);

    if (!decoded?.transaction_uuid) {
      redirectToBooking(res, null, "failed");
      return;
    }

    const booking: IBooking | null = await Booking.findOne({
      transactionId: decoded.transaction_uuid,
    });

    if (!booking) {
      redirectToBooking(res, null, "failed");
      return;
    }

    // eSewa may return the amount formatted with separators ("1,200.0").
    // The status API wants it bare, and so did our signature.
    const totalAmount: string = (
      decoded.total_amount ?? String(booking.totalPrice)
    ).replace(/,/g, "");

    const verified: boolean = await verifyTransaction(
      decoded.transaction_uuid,
      totalAmount
    );

    booking.paymentStatus = verified ? "paid" : "failed";

    if (verified && booking.status === "pending") {
      booking.status = "confirmed";
    }

    await booking.save();

    if (verified) {
      const trip: ITrip | null = await Trip.findById(booking.trip)
        .populate("bus")
        .populate("busRoute");

      const customer: IUser | null = await User.findById(booking.user);
      const operator: IUser | null = trip
        ? await User.findById(trip.operator)
        : null;

      if (trip && customer) {
        const receipt = bookingPaymentReceivedEmail({
          name: customer.name,
          ticketRef: booking.ticketRef,
          totalPrice: booking.totalPrice,
          transactionId: booking.transactionId,
          trip: mailTripFrom(trip),
          seats: booking.seats,
        });

        void sendMail({
          to: customer.email,
          subject: receipt.subject,
          html: receipt.html,
        }).catch((err) => console.error("Payment receipt email failed:", err));
      }

      if (trip && operator) {
        const notice = bookingPaymentReceivedEmail({
          name: operator.name,
          ticketRef: booking.ticketRef,
          totalPrice: booking.totalPrice,
          transactionId: booking.transactionId,
          trip: mailTripFrom(trip),
          seats: booking.seats,
          forOperator: true,
        });

        void sendMail({
          to: operator.email,
          subject: notice.subject,
          html: notice.html,
        }).catch((err) =>
          console.error("Operator payment email failed:", err)
        );
      }
    }

    redirectToBooking(
      res,
      (booking._id as { toString(): string }).toString(),
      verified ? "success" : "failed"
    );
  } catch (error: unknown) {
    console.error("esewaSuccessCallback error:", error);
    redirectToBooking(res, null, "failed");
  }
};

// GET /api/payments/esewa/callback/failure
export const esewaFailureCallback = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const dataParam = req.query.data as string | undefined;
    const decoded = dataParam ? decodeCallbackData(dataParam) : null;

    if (!decoded?.transaction_uuid) {
      redirectToBooking(res, null, "failed");
      return;
    }

    const booking: IBooking | null = await Booking.findOne({
      transactionId: decoded.transaction_uuid,
    });

    if (!booking) {
      redirectToBooking(res, null, "failed");
      return;
    }

    // Mark the attempt failed but leave the booking alive -- the customer can
    // retry. The cron sweep releases the seats if they never do.
    booking.paymentStatus = "failed";
    await booking.save();

    redirectToBooking(
      res,
      (booking._id as { toString(): string }).toString(),
      "failed"
    );
  } catch (error: unknown) {
    console.error("esewaFailureCallback error:", error);
    redirectToBooking(res, null, "failed");
  }
};
