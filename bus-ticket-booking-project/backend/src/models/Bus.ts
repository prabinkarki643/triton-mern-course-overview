// src/models/Bus.ts
// A vehicle owned by an operator. A bus has no time dimension -- it is just
// the coach and its seating. What gets booked is a Trip (this bus, on a
// route, on a date), which is where seat availability lives.
import mongoose, { Schema, Document } from "mongoose";
import {
  countSeats,
  maxLastRowSeats,
  MAX_ROWS,
  SEAT_PATTERNS,
  type SeatLayout,
} from "../utils/seatMap";

export type BusType =
  | "tourist"
  | "deluxe"
  | "super-deluxe"
  | "ac"
  | "non-ac"
  | "sleeper";

export const BUS_TYPES: BusType[] = [
  "tourist",
  "deluxe",
  "super-deluxe",
  "ac",
  "non-ac",
  "sleeper",
];

export interface IBus extends Document {
  busNumber: string;
  operator: mongoose.Types.ObjectId;
  busType: BusType;
  seatLayout: SeatLayout;
  totalSeats: number;
  amenities: string[];
  images: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// _id: false -- the layout is part of the bus, not a document in its own right.
const seatLayoutSchema = new Schema<SeatLayout>(
  {
    pattern: {
      type: String,
      enum: SEAT_PATTERNS,
      required: [true, "Seat pattern is required"],
    },
    rows: {
      type: Number,
      required: [true, "Number of rows is required"],
      min: [1, "A bus must have at least 1 row"],
      max: [MAX_ROWS, `A bus cannot have more than ${MAX_ROWS} rows`],
    },
    lastRowSeats: {
      type: Number,
      default: undefined,
      min: [1, "The back row must have at least 1 seat"],
      // The cap depends on `pattern`, which a field-level validator cannot
      // see in a typed subdocument. It is enforced in the pre-validate hook
      // below with this.invalidate() instead.
    },
  },
  { _id: false }
);

const busSchema = new Schema<IBus>(
  {
    busNumber: {
      type: String,
      required: [true, "Bus number is required"],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [20, "Bus number must be under 20 characters"],
    },
    operator: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Bus must have an operator"],
    },
    busType: {
      type: String,
      enum: BUS_TYPES,
      required: [true, "Bus type is required"],
    },
    seatLayout: {
      type: seatLayoutSchema,
      required: [true, "Seat layout is required"],
    },
    totalSeats: {
      type: Number,
      required: true,
      min: [1, "A bus must have at least 1 seat"],
    },
    amenities: {
      type: [String],
      default: [],
    },
    // Bare filenames, not paths or URLs. Served from /uploads/buses/<filename>.
    images: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Two jobs, both about keeping the layout and the seat count honest:
//
//   1. Reject a back row with more seats than the layout can hold.
//      this.invalidate() is Mongoose's own way to fail a field from a hook,
//      and it produces a normal ValidationError the global handler already
//      turns into a 400.
//   2. Derive totalSeats from the layout rather than trusting the client to
//      send a matching number. A bus whose totalSeats contradicts its
//      seatLayout breaks the seat map silently -- the UI would draw 40 seats
//      while the API believed there were 36.
busSchema.pre("validate", function () {
  const layout = this.seatLayout;

  if (!layout?.pattern || !layout?.rows) return;

  const cap: number = maxLastRowSeats(layout.pattern);

  if (layout.lastRowSeats && layout.lastRowSeats > cap) {
    this.invalidate(
      "seatLayout.lastRowSeats",
      `A ${layout.pattern} bus can have at most ${cap} seats on the back row`
    );
    return;
  }

  this.totalSeats = countSeats(layout);
});

const Bus = mongoose.model<IBus>("Bus", busSchema);

export default Bus;
