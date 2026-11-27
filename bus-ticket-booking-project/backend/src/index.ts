// src/index.ts
// The entry point. Read it top to bottom and you have the shape of the whole
// API: what middleware runs, which URLs exist, and what happens when
// something throws.
import express, {
  type Express,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import dns from "dns";
import connectDB from "./config/database";
import { paths } from "./config/paths";
import authRoutes from "./routes/authRoutes";
import busRoutes from "./routes/busRoutes";
import busRouteRoutes from "./routes/busRouteRoutes";
import tripRoutes from "./routes/tripRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import paymentRoutes from "./routes/paymentRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import { startCronJobs } from "./services/cronService";

// Some networks (college and office DNS in particular) cannot resolve the
// SRV records a mongodb+srv:// string needs, and Mongoose fails with
// "querySrv ENOTFOUND" -- which looks like a bad password. Pointing Node at
// Google's resolvers sidesteps it.
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Load environment variables BEFORE anything else reads process.env.
dotenv.config();

const app: Express = express();
const PORT: number = Number(process.env.PORT) || 4003;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3003",
    credentials: true,
  })
);
app.use(express.json());

// Serve uploaded bus images from /uploads/buses/<filename>
app.use("/uploads", express.static(paths.uploads));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/buses", busRoutes);
app.use("/api/routes", busRouteRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Health checks
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "BookBusTicket API is running" });
});

app.get("/", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "BookBusTicket API. Try /api/health." });
});

// Anything that matched no route above. Without this, a typo in a URL
// returns Express's HTML error page, which an axios client cannot read.
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler -- the safety net for anything thrown outside a
// controller's own try/catch (a Mongoose ValidationError, a CastError from a
// malformed id, a MulterError from an oversized upload).
//
// It must take FOUR arguments. Express identifies an error handler by its
// arity, so dropping the unused `next` silently turns this into ordinary
// middleware that never runs.
app.use(
  (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
    console.error("Unhandled error:", err);

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        res.status(400).json({ message: "Each image must be under 5 MB" });
        return;
      }
      if (err.code === "LIMIT_FILE_COUNT") {
        res
          .status(400)
          .json({ message: "You can upload up to 5 images at a time" });
        return;
      }
      res.status(400).json({ message: err.message });
      return;
    }

    if (err.message === "Only .jpg, .png, and .webp image files are allowed") {
      res.status(400).json({ message: err.message });
      return;
    }

    if (err.name === "ValidationError") {
      res.status(400).json({ message: err.message });
      return;
    }

    if (err.name === "CastError") {
      res.status(400).json({ message: "Invalid ID format" });
      return;
    }

    res.status(500).json({ message: err.message || "Server error" });
  }
);

// Connect to the database, then start listening and schedule the sweep.
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    startCronJobs();
  });
});
