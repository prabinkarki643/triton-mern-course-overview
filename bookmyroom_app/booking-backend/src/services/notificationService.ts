// src/services/notificationService.ts
// Creates in-app notification rows. This sits beside mailService and is
// called the same way -- fire-and-forget from a controller, so a failure
// here can never fail the booking that triggered it.
//
// One emitter per real event, mirroring the email helpers in
// bookingController. The controllers stay readable: they say what
// happened, not how a notification is shaped.
import Notification, { NotificationType } from "../models/Notification";
import { IBooking } from "../models/Booking";
import { IRoom } from "../models/Room";
import User, { IUser } from "../models/User";
import mongoose from "mongoose";

interface CreateNotificationInput {
  user: mongoose.Types.ObjectId | string;
  type: NotificationType;
  title: string;
  body?: string;
  linkPath?: string;
}

// The single insert every emitter goes through.
export async function createNotification(
  input: CreateNotificationInput
): Promise<void> {
  await Notification.create(input);
}

// A short date for notification copy, e.g. "14 Mar". The full date lives in
// the email; the bell only needs enough to recognise which booking.
function shortDate(d: Date): string {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

// A new booking request landed -- tell the room's owner.
export async function notifyOwnerBookingCreated(
  populated: IBooking | null
): Promise<void> {
  if (!populated) return;

  const room = populated.room as unknown as IRoom;
  const guest = populated.user as unknown as { name: string };

  await createNotification({
    user: room.owner,
    type: "booking_created",
    title: "New booking request",
    body: `${guest.name} requested ${room.title} for ${shortDate(
      populated.checkIn
    )} to ${shortDate(populated.checkOut)} -- Rs ${populated.totalPrice}`,
    linkPath: `/owner/bookings`,
  });
}

// The owner confirmed or cancelled -- tell the guest.
export async function notifyGuestBookingStatus(
  updated: IBooking | null,
  status: "confirmed" | "cancelled"
): Promise<void> {
  if (!updated) return;

  const room = updated.room as unknown as IRoom;

  await createNotification({
    user: updated.user as unknown as mongoose.Types.ObjectId,
    type: status === "confirmed" ? "booking_confirmed" : "booking_cancelled",
    title:
      status === "confirmed" ? "Booking confirmed" : "Booking cancelled",
    body:
      status === "confirmed"
        ? `Your stay at ${room.title} from ${shortDate(
            updated.checkIn
          )} is confirmed`
        : `Your booking for ${room.title} from ${shortDate(
            updated.checkIn
          )} was cancelled`,
    linkPath: `/bookings/${String(updated._id)}`,
  });
}

// Money arrived. Both sides care, so this is the one event that writes two
// rows -- the guest gets a receipt, the owner gets a payout notice. They are
// separate rows because "read" is per-person.
export async function notifyPaymentReceived(
  populated: IBooking | null
): Promise<void> {
  if (!populated) return;

  const room = populated.room as unknown as IRoom;
  const guest = populated.user as unknown as { name: string };

  await createNotification({
    user: populated.user as unknown as mongoose.Types.ObjectId,
    type: "payment_received",
    title: "Payment received",
    body: `Your payment of Rs ${populated.totalPrice} for ${room.title} was received`,
    linkPath: `/bookings/${String(populated._id)}`,
  });

  // The owner row is best-effort: if the owner account has since been
  // deleted there is simply nobody to tell, and the guest row above still
  // stands.
  const owner: IUser | null = await User.findById(room.owner);
  if (!owner) return;

  await createNotification({
    user: owner._id as mongoose.Types.ObjectId,
    type: "payment_received",
    title: "Payment received",
    body: `${guest.name} paid Rs ${populated.totalPrice} for ${room.title}`,
    linkPath: `/owner/bookings`,
  });
}
