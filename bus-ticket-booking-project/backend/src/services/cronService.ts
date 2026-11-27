// src/services/cronService.ts
// A customer who picks eSewa and then closes the tab leaves a pending
// booking holding seats nobody can buy. This sweep cancels those bookings
// and -- the part that matters for a bus -- releases their seats back onto
// the trip.
//
// Without the release, every abandoned checkout would permanently shrink the
// bus. A room booking has no equivalent problem, which is why the reference
// project's version of this file only has to touch the booking.
import cron from "node-cron";
import Booking from "../models/Booking";
import Trip from "../models/Trip";

const ABANDON_MINUTES = Number(process.env.ABANDONED_BOOKING_MINUTES) || 30;
const CRON_EXPRESSION = process.env.ABANDONED_BOOKING_CRON || "*/5 * * * *";

async function cancelAbandonedEsewaBookings(): Promise<void> {
  const cutoff = new Date(Date.now() - ABANDON_MINUTES * 60 * 1000);

  const abandoned = await Booking.find({
    status: "pending",
    paymentStatus: "pending",
    paymentMethod: "esewa",
    createdAt: { $lt: cutoff },
  }).select("_id trip seats");

  if (abandoned.length === 0) return;

  const reason = `Payment not completed within ${ABANDON_MINUTES} minutes`;

  await Booking.updateMany(
    { _id: { $in: abandoned.map((b) => b._id) } },
    {
      $set: {
        status: "cancelled",
        paymentStatus: "failed",
        cancellationReason: reason,
      },
    }
  );

  // Give the seats back, one trip at a time. $pullAll removes exactly the
  // seats this booking held and leaves anyone else's alone.
  await Promise.all(
    abandoned.map((booking) =>
      Trip.updateOne(
        { _id: booking.trip },
        { $pullAll: { bookedSeats: booking.seats } }
      )
    )
  );

  console.log(
    `[cron] cancelled ${abandoned.length} abandoned eSewa booking(s) and released their seats`
  );
}

export function startCronJobs(): void {
  cron.schedule(CRON_EXPRESSION, () => {
    cancelAbandonedEsewaBookings().catch((err) => {
      // Never let the cron throw. If a sweep fails, try again next tick.
      console.error("[cron] cancelAbandonedEsewaBookings failed:", err);
    });
  });

  console.log(
    `[cron] scheduled abandoned-booking sweep (${CRON_EXPRESSION}, window ${ABANDON_MINUTES}m)`
  );
}
