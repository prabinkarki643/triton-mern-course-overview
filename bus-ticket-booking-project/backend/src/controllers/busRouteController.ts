// src/controllers/busRouteController.ts
// Routes are the simplest resource in the app: origin, destination, how far
// and how long. They exist so a trip does not have to carry free-text place
// names, which drift ("Pokhara", "pokhara", "Pokhra") and break search.
import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import BusRoute, { type IBusRoute } from "../models/BusRoute";
import Trip from "../models/Trip";
import { paths } from "../config/paths";

// Remove a route photo from disk, ignoring one that has already gone.
function removeRouteImage(filename?: string): void {
  if (!filename) return;
  const filePath = path.join(paths.routeImages, filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

// Shared by the public list and the operator's own list. The only
// difference between them is one line of the filter, so the paging, sorting
// and response shape live in one place.
async function listRoutes(
  req: Request,
  res: Response,
  extraFilter: Record<string, unknown>
): Promise<void> {
  const { origin, destination, search, page, limit } = req.query as {
    origin?: string;
    destination?: string;
    search?: string;
    page?: number;
    limit?: number;
  };

  const filter: Record<string, unknown> = { ...extraFilter };

  if (origin) {
    filter.origin = { $regex: origin, $options: "i" };
  }
  if (destination) {
    filter.destination = { $regex: destination, $options: "i" };
  }
  if (search) {
    filter.$or = [
      { origin: { $regex: search, $options: "i" } },
      { destination: { $regex: search, $options: "i" } },
    ];
  }

  const pageNum: number = Number(page) || 1;
  const limitNum: number = Number(limit) || 10;
  const skip: number = (pageNum - 1) * limitNum;

  const [routes, total] = await Promise.all([
    BusRoute.find(filter)
      .populate("operator", "name email")
      .sort({ origin: 1, destination: 1 })
      .skip(skip)
      .limit(limitNum),
    BusRoute.countDocuments(filter),
  ]);

  const totalPages: number = Math.ceil(total / limitNum);

  res.json({
    data: routes,
    meta: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
}

// GET /api/routes -- public list, powers the from/to pickers on the search form
export const getRoutes = async (req: Request, res: Response): Promise<void> => {
  try {
    await listRoutes(req, res, {});
  } catch (error: unknown) {
    console.error("getRoutes error:", error);
    res.status(500).json({ message: "Failed to fetch routes" });
  }
};

// GET /api/routes/my-routes -- the operator's own routes
export const getMyRoutes = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    await listRoutes(req, res, { operator: req.user!.userId });
  } catch (error: unknown) {
    console.error("getMyRoutes error:", error);
    res.status(500).json({ message: "Failed to fetch your routes" });
  }
};

// GET /api/routes/:id -- public
export const getRouteById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const route: IBusRoute | null = await BusRoute.findById(
      req.params.id
    ).populate("operator", "name email");

    if (!route) {
      res.status(404).json({ message: "Route not found" });
      return;
    }

    res.json({ data: route });
  } catch (error: unknown) {
    console.error("getRouteById error:", error);
    res.status(500).json({ message: "Failed to fetch route" });
  }
};

// POST /api/routes
export const createRoute = async (
  req: Request,
  res: Response
): Promise<void> => {
  // upload.single() puts the file on req.file, not req.files.
  const uploaded: string | undefined = req.file?.filename;

  try {
    const { origin, destination, distanceKm, durationHours } = req.body;

    const route: IBusRoute = await BusRoute.create({
      origin,
      destination,
      distanceKm,
      durationHours,
      operator: req.user!.userId,
      image: uploaded,
    });

    res.status(201).json({ data: route });
  } catch (error: unknown) {
    console.error("createRoute error:", error);
    // Multer has already written the file, so clean up before replying.
    removeRouteImage(uploaded);

    // 11000 is MongoDB's duplicate-key code. Here it can only be the
    // compound unique index on operator + origin + destination.
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      res
        .status(409)
        .json({ message: "You already have a route between those two places" });
      return;
    }

    res.status(500).json({ message: "Failed to create route" });
  }
};

// PUT /api/routes/:id
export const updateRoute = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const route: IBusRoute | null = await BusRoute.findById(req.params.id);

    if (!route) {
      res.status(404).json({ message: "Route not found" });
      return;
    }

    if (route.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only edit your own routes" });
      return;
    }

    const { origin, destination, distanceKm, durationHours } = req.body;

    if (origin !== undefined) route.origin = origin;
    if (destination !== undefined) route.destination = destination;
    if (distanceKm !== undefined) route.distanceKm = distanceKm;
    if (durationHours !== undefined) route.durationHours = durationHours;

    if (route.origin.toLowerCase() === route.destination.toLowerCase()) {
      res
        .status(400)
        .json({ message: "Destination must be different from the origin" });
      return;
    }

    await route.save();

    res.json({ data: route });
  } catch (error: unknown) {
    console.error("updateRoute error:", error);

    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      res
        .status(409)
        .json({ message: "You already have a route between those two places" });
      return;
    }

    res.status(500).json({ message: "Failed to update route" });
  }
};

// DELETE /api/routes/:id
export const deleteRoute = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const route: IBusRoute | null = await BusRoute.findById(req.params.id);

    if (!route) {
      res.status(404).json({ message: "Route not found" });
      return;
    }

    if (route.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only delete your own routes" });
      return;
    }

    const liveTrips: number = await Trip.countDocuments({
      busRoute: route._id,
      status: "scheduled",
    });

    if (liveTrips > 0) {
      res.status(409).json({
        message:
          "This route still has scheduled trips. Cancel them before deleting the route.",
      });
      return;
    }

    removeRouteImage(route.image);
    await route.deleteOne();

    res.status(204).send();
  } catch (error: unknown) {
    console.error("deleteRoute error:", error);
    res.status(500).json({ message: "Failed to delete route" });
  }
};

// POST /api/routes/:id/image -- replace the route's photo
export const setRouteImage = async (
  req: Request,
  res: Response
): Promise<void> => {
  const uploaded: string | undefined = req.file?.filename;

  try {
    const route: IBusRoute | null = await BusRoute.findById(req.params.id);

    if (!route) {
      removeRouteImage(uploaded);
      res.status(404).json({ message: "Route not found" });
      return;
    }

    if (route.operator.toString() !== req.user!.userId) {
      removeRouteImage(uploaded);
      res.status(403).json({ message: "You can only edit your own routes" });
      return;
    }

    if (!uploaded) {
      res.status(400).json({ message: "No image was uploaded" });
      return;
    }

    // A route holds ONE photo, so the old file is replaced rather than
    // added to -- and the old one must be deleted or it leaks on disk
    // forever with nothing pointing at it.
    removeRouteImage(route.image);

    route.image = uploaded;
    await route.save();

    res.json({ data: route });
  } catch (error: unknown) {
    console.error("setRouteImage error:", error);
    removeRouteImage(uploaded);
    res.status(500).json({ message: "Failed to upload route photo" });
  }
};

// DELETE /api/routes/:id/image
export const deleteRouteImage = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const route: IBusRoute | null = await BusRoute.findById(req.params.id);

    if (!route) {
      res.status(404).json({ message: "Route not found" });
      return;
    }

    if (route.operator.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only edit your own routes" });
      return;
    }

    if (!route.image) {
      res.status(404).json({ message: "This route has no photo" });
      return;
    }

    removeRouteImage(route.image);
    route.image = undefined;
    await route.save();

    res.json({ data: route });
  } catch (error: unknown) {
    console.error("deleteRouteImage error:", error);
    res.status(500).json({ message: "Failed to remove route photo" });
  }
};
