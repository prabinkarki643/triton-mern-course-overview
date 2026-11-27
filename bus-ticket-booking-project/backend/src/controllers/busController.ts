// src/controllers/busController.ts
// Bus CRUD for operators, plus a public list and detail so customers can see
// what coach they are booking.
//
// Ownership is checked inline in every operator handler rather than in a
// middleware. It reads as more code, but the check is right next to the
// query that loaded the document, so it is impossible to add a new handler
// and forget it.
import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import Bus, { type IBus } from "../models/Bus";
import Trip from "../models/Trip";
import { paths } from "../config/paths";
import { buildSeatMap } from "../utils/seatMap";

// Amenities arrive as a JSON string when the request is multipart, because a
// multipart text field cannot carry a real array.
function parseAmenities(value: unknown): string[] | undefined {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

// Delete files from disk, ignoring any that have already gone. Used when a
// create fails after multer has already written the uploads.
function removeFiles(filenames: string[]): void {
  filenames.forEach((filename) => {
    const filePath = path.join(paths.busImages, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  });
}

// GET /api/buses -- public, paginated list
export const getBuses = async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, busType, sort, page, limit } = req.query as {
      search?: string;
      busType?: string;
      sort?: "newest" | "oldest" | "seats_asc" | "seats_desc";
      page?: number;
      limit?: number;
    };

    const filter: Record<string, unknown> = { isActive: true };

    if (busType) {
      filter.busType = busType;
    }
    if (search) {
      filter.busNumber = { $regex: search, $options: "i" };
    }

    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };
    else if (sort === "seats_asc") sortOption = { totalSeats: 1 };
    else if (sort === "seats_desc") sortOption = { totalSeats: -1 };

    const pageNum: number = Number(page) || 1;
    const limitNum: number = Number(limit) || 10;
    const skip: number = (pageNum - 1) * limitNum;

    const [buses, total] = await Promise.all([
      Bus.find(filter)
        .populate("operator", "name email")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Bus.countDocuments(filter),
    ]);

    const totalPages: number = Math.ceil(total / limitNum);

    res.json({
      data: buses,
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
    console.error("getBuses error:", error);
    res.status(500).json({ message: "Failed to fetch buses" });
  }
};

// GET /api/buses/my-buses -- the operator's own fleet
export const getMyBuses = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { search, busType, sort, page, limit } = req.query as {
      search?: string;
      busType?: string;
      sort?: "newest" | "oldest" | "seats_asc" | "seats_desc";
      page?: number;
      limit?: number;
    };

    const filter: Record<string, unknown> = { operator: req.user!.userId };

    if (busType) {
      filter.busType = busType;
    }
    if (search) {
      filter.busNumber = { $regex: search, $options: "i" };
    }

    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };
    else if (sort === "seats_asc") sortOption = { totalSeats: 1 };
    else if (sort === "seats_desc") sortOption = { totalSeats: -1 };

    const pageNum: number = Number(page) || 1;
    const limitNum: number = Number(limit) || 10;
    const skip: number = (pageNum - 1) * limitNum;

    const [buses, total] = await Promise.all([
      Bus.find(filter).sort(sortOption).skip(skip).limit(limitNum),
      Bus.countDocuments(filter),
    ]);

    const totalPages: number = Math.ceil(total / limitNum);

    res.json({
      data: buses,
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
    console.error("getMyBuses error:", error);
    res.status(500).json({ message: "Failed to fetch your buses" });
  }
};

// GET /api/buses/:id -- public detail, includes the computed seat map
export const getBusById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const bus: IBus | null = await Bus.findById(req.params.id).populate(
      "operator",
      "name email phone"
    );

    if (!bus) {
      res.status(404).json({ message: "Bus not found" });
      return;
    }

    // Send the seat map alongside the bus so the client does not have to
    // reimplement the numbering. It still can -- lib/seat-map.ts mirrors this
    // -- but a detail page should not need to.
    res.json({
      data: {
        ...bus.toObject(),
        seatMap: buildSeatMap(bus.seatLayout),
      },
    });
  } catch (error: unknown) {
    console.error("getBusById error:", error);
    res.status(500).json({ message: "Failed to fetch bus" });
  }
};

// POST /api/buses -- operator adds a bus, with up to 5 photos
export const createBus = async (req: Request, res: Response): Promise<void> => {
  const uploaded: string[] = ((req.files as Express.Multer.File[]) || []).map(
    (file) => file.filename
  );

  try {
    const { busNumber, busType, seatLayout } = req.body;

    const existing: IBus | null = await Bus.findOne({
      busNumber: String(busNumber).toUpperCase(),
    });
    if (existing) {
      // Multer has already written the files, so clean up before replying.
      removeFiles(uploaded);
      res
        .status(400)
        .json({ message: "A bus with this number already exists" });
      return;
    }

    const bus: IBus = await Bus.create({
      busNumber,
      busType,
      seatLayout,
      operator: req.user!.userId,
      amenities: parseAmenities(req.body.amenities) ?? [],
      images: uploaded,
    });

    res.status(201).json({ data: bus });
  } catch (error: unknown) {
    console.error("createBus error:", error);
    removeFiles(uploaded);

    // Surface Mongoose's own message -- it explains which rule failed, e.g.
    // a back row with more seats than the layout allows.
    if (error instanceof Error && error.name === "ValidationError") {
      res.status(400).json({ message: error.message });
      return;
    }

    res.status(500).json({ message: "Failed to create bus" });
  }
};

// PUT /api/buses/:id -- text fields only; photos have their own endpoints
export const updateBus = async (req: Request, res: Response): Promise<void> => {
  try {
    const bus: IBus | null = await Bus.findById(req.params.id);

    if (!bus) {
      res.status(404).json({ message: "Bus not found" });
      return;
    }

    if (bus.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only edit your own buses" });
      return;
    }

    const { busNumber, busType, seatLayout, amenities, isActive } = req.body;

    if (busNumber !== undefined) bus.busNumber = busNumber;
    if (busType !== undefined) bus.busType = busType;
    if (amenities !== undefined) bus.amenities = amenities;
    if (isActive !== undefined) bus.isActive = isActive;

    if (seatLayout !== undefined) {
      // Changing the seating of a bus that already has booked trips would
      // orphan seat numbers that passengers have paid for.
      const hasLiveTrips: number = await Trip.countDocuments({
        bus: bus._id,
        status: { $ne: "cancelled" },
        bookedSeats: { $ne: [] },
      });

      if (hasLiveTrips > 0) {
        res.status(409).json({
          message:
            "This bus has trips with seats already booked, so its layout cannot be changed",
        });
        return;
      }

      bus.seatLayout = { ...bus.seatLayout, ...seatLayout };
    }

    await bus.save();

    res.json({ data: bus });
  } catch (error: unknown) {
    console.error("updateBus error:", error);

    if (error instanceof Error && error.name === "ValidationError") {
      res.status(400).json({ message: error.message });
      return;
    }

    res.status(500).json({ message: "Failed to update bus" });
  }
};

// DELETE /api/buses/:id
export const deleteBus = async (req: Request, res: Response): Promise<void> => {
  try {
    const bus: IBus | null = await Bus.findById(req.params.id);

    if (!bus) {
      res.status(404).json({ message: "Bus not found" });
      return;
    }

    if (bus.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only delete your own buses" });
      return;
    }

    const liveTrips: number = await Trip.countDocuments({
      bus: bus._id,
      status: "scheduled",
    });

    if (liveTrips > 0) {
      res.status(409).json({
        message:
          "This bus still has scheduled trips. Cancel them before deleting the bus.",
      });
      return;
    }

    removeFiles(bus.images);
    await bus.deleteOne();

    res.status(204).send();
  } catch (error: unknown) {
    console.error("deleteBus error:", error);
    res.status(500).json({ message: "Failed to delete bus" });
  }
};

// POST /api/buses/:id/images -- add photos to an existing bus
export const addBusImages = async (
  req: Request,
  res: Response
): Promise<void> => {
  const uploaded: string[] = ((req.files as Express.Multer.File[]) || []).map(
    (file) => file.filename
  );

  try {
    const bus: IBus | null = await Bus.findById(req.params.id);

    if (!bus) {
      removeFiles(uploaded);
      res.status(404).json({ message: "Bus not found" });
      return;
    }

    if (bus.operator.toString() !== req.user!.userId) {
      removeFiles(uploaded);
      res.status(403).json({ message: "You can only edit your own buses" });
      return;
    }

    if (uploaded.length === 0) {
      res.status(400).json({ message: "No images were uploaded" });
      return;
    }

    bus.images.push(...uploaded);
    await bus.save();

    res.json({ data: bus });
  } catch (error: unknown) {
    console.error("addBusImages error:", error);
    removeFiles(uploaded);
    res.status(500).json({ message: "Failed to add images" });
  }
};

// DELETE /api/buses/:id/images/:imageName
export const deleteBusImage = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Express 5 types a param as string | string[], because a path CAN
    // declare the same name twice. Ours do not, so narrow it once here.
    const id = String(req.params.id);
    const imageName = String(req.params.imageName);

    const bus: IBus | null = await Bus.findById(id);

    if (!bus) {
      res.status(404).json({ message: "Bus not found" });
      return;
    }

    if (bus.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only edit your own buses" });
      return;
    }

    // The real path-traversal guard: the filename has to be one this bus
    // owns. Without it, ../../.env would be a valid target.
    if (!bus.images.includes(imageName)) {
      res.status(404).json({ message: "Image not found on this bus" });
      return;
    }

    removeFiles([imageName]);
    bus.images = bus.images.filter((image) => image !== imageName);
    await bus.save();

    res.json({ data: bus });
  } catch (error: unknown) {
    console.error("deleteBusImage error:", error);
    res.status(500).json({ message: "Failed to delete image" });
  }
};
