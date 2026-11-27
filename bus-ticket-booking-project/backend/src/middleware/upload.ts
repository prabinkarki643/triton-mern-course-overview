// src/middleware/upload.ts
// Multer, configured once and then pointed at whichever folder the upload
// belongs in. Bus photos and route photos have identical rules -- same
// types, same size cap, same naming -- so they share one factory rather
// than two near-identical copies that drift apart.
import multer, { FileFilterCallback } from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";
import { paths } from "../config/paths";

// Accept only jpg, png and webp. Checks the MIME type AND the extension --
// either alone is trivially spoofed.
const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  const allowedMimeTypes: string[] = ["image/jpeg", "image/png", "image/webp"];
  const allowedExtensions: string[] = [".jpg", ".jpeg", ".png", ".webp"];

  const mimeOk: boolean = allowedMimeTypes.includes(file.mimetype);
  const extOk: boolean = allowedExtensions.includes(
    path.extname(file.originalname).toLowerCase()
  );

  if (mimeOk && extOk) {
    cb(null, true);
  } else {
    cb(new Error("Only .jpg, .png, and .webp image files are allowed"));
  }
};

function createUploader(uploadDir: string, maxFiles: number) {
  // Make sure the directory exists on boot (Multer will not create it).
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      // Prefix with a timestamp so two uploads of "bus.jpg" never collide.
      const uniqueSuffix: string = `${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}`;
      const ext: string = path.extname(file.originalname).toLowerCase();
      const base: string = path
        .basename(file.originalname, ext)
        .replace(/[^a-z0-9]/gi, "-")
        .toLowerCase();
      cb(null, `${uniqueSuffix}-${base}${ext}`);
    },
  });

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5 MB per file
      files: maxFiles,
    },
  });
}

// A coach has a gallery: up to five photos, field name "images".
export const busUpload = createUploader(paths.busImages, 5);

// A route has one hero shot: field name "image", singular.
export const routeUpload = createUploader(paths.routeImages, 1);

// Kept as the default export so existing bus routes read unchanged.
export default busUpload;
