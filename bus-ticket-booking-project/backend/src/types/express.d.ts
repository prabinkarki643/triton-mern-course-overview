// src/types/express.d.ts
// Extends the Express Request type so req.user is recognised everywhere.
// It is optional, which is why controllers write req.user!.userId -- by the
// time a controller runs, requireAuth has already guaranteed it is there.
import "express";
import type { UserRole } from "../models/User";

declare module "express" {
  interface Request {
    user?: {
      userId: string;
      role: UserRole;
    };
  }
}
