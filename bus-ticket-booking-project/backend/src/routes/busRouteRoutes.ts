// src/routes/busRouteRoutes.ts
// Mounted at /api/routes. The file is named after the BusRoute model rather
// than the URL, because `Route` is also an Express type -- see the comment
// at the top of models/BusRoute.ts.
import { Router } from "express";
import {
  createRoute,
  deleteRoute,
  deleteRouteImage,
  getMyRoutes,
  getRouteById,
  getRoutes,
  setRouteImage,
  updateRoute,
} from "../controllers/busRouteController";
import { requireAuth, requireRole } from "../middleware/auth";
import { routeUpload } from "../middleware/upload";
import { validateResult } from "../middleware/validate";
import {
  createRouteValidator,
  listRoutesValidator,
  routeIdValidator,
  routeImageValidator,
  updateRouteValidator,
} from "../validators/busRoute.validator";

const router: Router = Router();

// Public
router.get("/", listRoutesValidator, validateResult, getRoutes);

// Operator: their own routes -- must be BEFORE /:id so "my-routes" is not
// parsed as an id.
router.get(
  "/my-routes",
  requireAuth,
  requireRole("operator"),
  listRoutesValidator,
  validateResult,
  getMyRoutes
);

router.get("/:id", routeIdValidator, validateResult, getRouteById);

// Operator only
// routeUpload runs BEFORE the validators, because the text fields of a
// multipart request do not exist until multer has parsed the body.
router.post(
  "/",
  requireAuth,
  requireRole("operator"),
  routeUpload.single("image"),
  createRouteValidator,
  validateResult,
  createRoute
);

router.put(
  "/:id",
  requireAuth,
  requireRole("operator"),
  updateRouteValidator,
  validateResult,
  updateRoute
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("operator"),
  routeIdValidator,
  validateResult,
  deleteRoute
);

// A route holds one photo, so this REPLACES rather than appends.
router.post(
  "/:id/image",
  requireAuth,
  requireRole("operator"),
  routeUpload.single("image"),
  routeImageValidator,
  validateResult,
  setRouteImage
);

router.delete(
  "/:id/image",
  requireAuth,
  requireRole("operator"),
  routeImageValidator,
  validateResult,
  deleteRouteImage
);

export default router;
