// src/models/Booking.ts
// Seats on one trip, bought by one user, with a named passenger per seat.
import mongoose, { Schema, Document } from "mongoose";

export type BookingStatus = "pending" | "confirmed" | "cancelled";
export type PaymentMethod = "cod" | "esewa";
export type PaymentStatus = "pending" | "paid" | "failed";
export type Gender = "male" | "female" | "other";

export interface IPassenger {
  name: string;
  phone: string;
  age?: number;
  gender?: Gender;
}

export interface IBooking extends Document {
  trip: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  seats: string[];
  passengers: IPassenger[];
  totalPrice: number;
  ticketRef: string;
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionId?: string;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const passengerSchema = new Schema<IPassenger>(
  {
    name: {
      type: String,
      required: [true, "Passenger name is required"],
      trim: true,
      minlength: [2, "Passenger name must be at least 2 characters"],
      maxlength: [50, "Passenger name must be under 50 characters"],
    },
    phone: {
      type: String,
      required: [true, "Passenger phone is required"],
      trim: true,
    },
    age: {
      type: Number,
      default: undefined,
      min: [0, "Age cannot be negative"],
      max: [120, "Age must be realistic"],
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      default: undefined,
    },
  },
  { _id: false }
);

const bookingSchema = new Schema<IBooking>(
  {
    trip: {
      type: Schema.Types.ObjectId,
      ref: "Trip",
      required: [true, "Booking must have a trip"],
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Booking must have a user"],
    },
    seats: {
      type: [String],
      required: [true, "At least one seat is required"],
      validate: {
        validator: (value: string[]) => value.length > 0,
        message: "At least one seat is required",
      },
    },
    passengers: {
      type: [passengerSchema],
      required: true,
      // "One passenger per seat" compares two fields, so it lives in the
      // pre-validate hook below rather than here.
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, "Total price cannot be negative"],
    },
    // Printed on the ticket and encoded in its QR code.
    ticketRef: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["cod", "esewa"],
      required: true,
      default: "cod",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    transactionId: { type: String, default: undefined },
    cancellationReason: {
      type: String,
      default: undefined,
      maxlength: [500, "Reason cannot exceed 500 characters"],
    },
  },
  { timestamps: true }
);

// One named passenger per seat. The validator checks this too, but a
// booking with three seats and one passenger is nonsense that should never
// be storable, however it arrived.
bookingSchema.pre("validate", function () {
  if (this.seats && this.passengers && this.passengers.length !== this.seats.length) {
    this.invalidate(
      "passengers",
      "There must be exactly one passenger per seat"
    );
  }
});

// No index on ticketRef here -- `unique: true` on the field already creates
// one, and declaring it twice makes Mongoose warn and silently drop the
// second definition along with its options.

// "My bookings" and the operator's list, newest first.
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ trip: 1, status: 1 });

const Booking = mongoose.model<IBooking>("Booking", bookingSchema);
export default Booking;
