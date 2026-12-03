// src/models/Notification.ts
// In-app notifications. One row per recipient per event -- a payment that
// needs telling to both the guest and the owner is two rows, not one shared
// row with two readers. That keeps "read" per-person, which is the whole
// point of an unread badge.
import mongoose, { Schema, Document } from "mongoose";

// Lowercase, like BookingStatus -- the rest of this codebase stores enums
// in lowercase and the frontend maps them to labels for display.
export type NotificationType =
  | "booking_created"
  | "booking_confirmed"
  | "booking_cancelled"
  | "payment_received";

export interface INotification extends Document {
  user: mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  body?: string;
  linkPath?: string;
  // Null/absent means unread. A date rather than an isRead boolean, because
  // it answers "when did they see it?" as well as "have they?" -- and it
  // costs nothing extra to store.
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Notification must have a recipient"],
    },
    type: {
      type: String,
      enum: [
        "booking_created",
        "booking_confirmed",
        "booking_cancelled",
        "payment_received",
      ],
      required: [true, "Notification type is required"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    body: {
      type: String,
      default: undefined,
      trim: true,
      maxlength: [300, "Body cannot exceed 300 characters"],
    },
    // Where clicking the notification should take you, e.g.
    // "/owner/bookings" or "/bookings/652f...". Stored as a path, never a
    // full URL -- the frontend owns its own origin.
    linkPath: {
      type: String,
      default: undefined,
    },
    readAt: {
      type: Date,
      default: undefined,
    },
  },
  { timestamps: true }
);

// Serves all three reads: the list (user + createdAt), the unread count
// (user + readAt) and the unread-only list (all three).
notificationSchema.index({ user: 1, readAt: 1, createdAt: -1 });

const Notification = mongoose.model<INotification>(
  "Notification",
  notificationSchema
);
export default Notification;
