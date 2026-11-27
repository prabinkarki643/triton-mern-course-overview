// src/models/BusRoute.ts
// A journey an operator runs -- Kathmandu to Pokhara, 200 km, about 7 hours.
//
// Named BusRoute rather than Route on purpose: `Route` is also a type
// exported by Express, and these files import from "express". Keeping the
// model name distinct avoids an import collision that TypeScript reports in
// a thoroughly unhelpful way. The API is still mounted at /api/routes.
import mongoose, { Schema, Document } from "mongoose";

export interface IBusRoute extends Document {
  origin: string;
  destination: string;
  distanceKm: number;
  durationHours: number;
  operator: mongoose.Types.ObjectId;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const busRouteSchema = new Schema<IBusRoute>(
  {
    origin: {
      type: String,
      required: [true, "Origin is required"],
      trim: true,
      maxlength: [60, "Origin must be under 60 characters"],
    },
    destination: {
      type: String,
      required: [true, "Destination is required"],
      trim: true,
      maxlength: [60, "Destination must be under 60 characters"],
    },
    distanceKm: {
      type: Number,
      required: [true, "Distance is required"],
      min: [1, "Distance must be at least 1 km"],
    },
    durationHours: {
      type: Number,
      required: [true, "Duration is required"],
      min: [0.5, "Duration must be at least half an hour"],
    },
    operator: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Route must have an operator"],
    },
    // A bare filename, like Bus.images -- served from
    // /uploads/routes/<filename>. Singular: a route is a pair of places
    // and needs one hero shot, not a gallery.
    image: {
      type: String,
      default: undefined,
    },
  },
  { timestamps: true }
);

// One operator cannot create the same route twice. Two different operators
// both running Kathmandu -> Pokhara is normal and allowed.
busRouteSchema.index(
  { operator: 1, origin: 1, destination: 1 },
  { unique: true }
);

const BusRoute = mongoose.model<IBusRoute>("BusRoute", busRouteSchema);

export default BusRoute;
