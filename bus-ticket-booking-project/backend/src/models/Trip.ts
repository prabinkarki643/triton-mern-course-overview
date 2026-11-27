// src/models/Trip.ts
// One bus, on one route, leaving on one date at one time. This is the thing
// customers actually book, and `bookedSeats` is the inventory.
//
// Why bookedSeats lives here and not on Booking: availability has to be
// answerable with a single document read, and claimable with a single atomic
// write. See bookingController's findOneAndUpdate with a $nin filter -- that
// is what stops two people buying seat B3 at the same moment.
import mongoose, { Schema, Document } from "mongoose";

export type TripStatus = "scheduled" | "departed" | "cancelled" | "completed";

export const TRIP_STATUSES: TripStatus[] = [
  "scheduled",
  "departed",
  "cancelled",
  "completed",
];

// 24-hour clock, "07:30". Stored as a string because a departure time is a
// time of day, not an instant -- it has no timezone and no date of its own.
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface ITrip extends Document {
  bus: mongoose.Types.ObjectId;
  busRoute: mongoose.Types.ObjectId;
  operator: mongoose.Types.ObjectId;
  departureDate: Date;
  departureTime: string;
  arrivalTime: string;
  fare: number;
  bookedSeats: string[];
  status: TripStatus;
  createdAt: Date;
  updatedAt: Date;
}

const tripSchema = new Schema<ITrip>(
  {
    bus: {
      type: Schema.Types.ObjectId,
      ref: "Bus",
      required: [true, "Trip must have a bus"],
    },
    busRoute: {
      type: Schema.Types.ObjectId,
      ref: "BusRoute",
      required: [true, "Trip must have a route"],
    },
    // Denormalised from the bus so the dashboard aggregations can match on
    // the operator without a $lookup on every pipeline.
    operator: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Trip must have an operator"],
    },
    departureDate: {
      type: Date,
      required: [true, "Departure date is required"],
    },
    departureTime: {
      type: String,
      required: [true, "Departure time is required"],
      match: [TIME_PATTERN, "Departure time must be in HH:MM 24-hour format"],
    },
    arrivalTime: {
      type: String,
      required: [true, "Arrival time is required"],
      match: [TIME_PATTERN, "Arrival time must be in HH:MM 24-hour format"],
    },
    fare: {
      type: Number,
      required: [true, "Fare is required"],
      min: [0, "Fare cannot be negative"],
    },
    bookedSeats: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: TRIP_STATUSES,
      default: "scheduled",
    },
  },
  { timestamps: true }
);

// The search index -- every public query filters on route + date + status.
tripSchema.index({ busRoute: 1, departureDate: 1, status: 1 });

// A bus cannot be in two places at once. This is a real-world constraint the
// database should enforce, not something to remember in a controller.
tripSchema.index(
  { bus: 1, departureDate: 1, departureTime: 1 },
  { unique: true }
);

const Trip = mongoose.model<ITrip>("Trip", tripSchema);

export default Trip;
