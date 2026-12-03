// src/controllers/notificationController.ts
// Reads and marks the caller's own notifications. Every handler filters by
// req.user!.userId, so there is no way to read or mark somebody else's --
// ownership is the query, not a separate check.
import { Request, Response } from "express";
import Notification from "../models/Notification";

// GET /api/notifications -- paginated, newest first, mine only
export const getMyNotifications = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { unreadOnly, page, limit } = req.query as {
      unreadOnly?: string;
      page?: number;
      limit?: number;
    };

    const filter: Record<string, unknown> = { user: req.user!.userId };
    // express-validator leaves this as the string "true"/"false", so compare
    // against the string rather than trusting a boolean.
    if (unreadOnly === "true") filter.readAt = { $exists: false };

    const pageNum: number = page ? Number(page) : 1;
    const limitNum: number = limit ? Number(limit) : 10;
    const skip: number = (pageNum - 1) * limitNum;

    const [notifications, total] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Notification.countDocuments(filter),
    ]);

    const totalPages: number = Math.ceil(total / limitNum);

    res.json({
      data: notifications,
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
    console.error("getMyNotifications error:", error);
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
};

// GET /api/notifications/unread-count -- just the number for the bell badge
// Deliberately its own endpoint: the frontend polls this every 60 seconds,
// and countDocuments on an indexed filter is far cheaper than fetching rows
// the badge would throw away.
export const getUnreadCount = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const count: number = await Notification.countDocuments({
      user: req.user!.userId,
      readAt: { $exists: false },
    });

    res.json({ data: { count } });
  } catch (error: unknown) {
    console.error("getUnreadCount error:", error);
    res.status(500).json({ message: "Failed to fetch unread count" });
  }
};

// PATCH /api/notifications/:id/read -- mark one as read
export const markNotificationRead = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Filtering by user in the query is what makes this safe: somebody
    // else's id simply does not match, so they get the same 404 as a
    // non-existent one and learn nothing about whether it exists.
    const notification = await Notification.findOne({
      _id: req.params.id,
      user: req.user!.userId,
    });

    if (!notification) {
      res.status(404).json({ message: "Notification not found" });
      return;
    }

    // Only stamp it the first time. Opening the same notification twice
    // should not move the timestamp, and an already-read row needs no
    // write at all.
    if (!notification.readAt) {
      notification.readAt = new Date();
      await notification.save();
    }

    res.json({ data: notification });
  } catch (error: unknown) {
    console.error("markNotificationRead error:", error);
    res.status(500).json({ message: "Failed to mark notification read" });
  }
};

// POST /api/notifications/read-all -- clear the badge in one go
export const markAllNotificationsRead = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = await Notification.updateMany(
      { user: req.user!.userId, readAt: { $exists: false } },
      { $set: { readAt: new Date() } }
    );

    res.json({ data: { updated: result.modifiedCount } });
  } catch (error: unknown) {
    console.error("markAllNotificationsRead error:", error);
    res.status(500).json({ message: "Failed to mark notifications read" });
  }
};
