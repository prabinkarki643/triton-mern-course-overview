// src/routes/busRoutes.ts
// Mounted at /api/buses.
import { Router } from "express";
import {
  addBusImages,
  createBus,
  deleteBus,
  deleteBusImage,
  getBusById,
  getBuses,
  getMyBuses,
  updateBus,
} from "../controllers/busController";
import { requireAuth, requireRole } from "../middleware/auth";
import upload from "../middleware/upload";
import { validateResult } from "../middleware/validate";
import {
  busIdValidator,
  busImageDeleteValidator,
  createBusValidator,
  listBusesValidator,
  updateBusValidator,
} from "../validators/bus.validator";

const router: Router = Router();

// Public
router.get("/", listBusesValidator, validateResult, getBuses);

// Operator: their own fleet -- must be BEFORE /:id so "my-buses" is not
// parsed as an id.
router.get("/my-buses", requireAuth, requireRole("operator"), getMyBuses);

router.get("/:id", busIdValidator, validateResult, getBusById);

// Operator only. upload.array runs before the validators because the text
// fields of a multipart request do not exist until multer has parsed it.
router.post(
  "/",
  requireAuth,
  requireRole("operator"),
  upload.array("images", 5),
  createBusValidator,
  validateResult,
  createBus
);

router.put(
  "/:id",
  requireAuth,
  requireRole("operator"),
  updateBusValidator,
  validateResult,
  updateBus
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("operator"),
  busIdValidator,
  validateResult,
  deleteBus
);

router.post(
  "/:id/images",
  requireAuth,
  requireRole("operator"),
  upload.array("images", 5),
  busIdValidator,
  validateResult,
  addBusImages
);

router.delete(
  "/:id/images/:imageName",
  requireAuth,
  requireRole("operator"),
  busImageDeleteValidator,
  validateResult,
  deleteBusImage
);

export default router;
