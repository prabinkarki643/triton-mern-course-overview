// src/components/operator/route-photo-picker.tsx
"use client";

// One photo, not a gallery -- so this is a thin wrapper over a single file
// input with a preview, rather than the bus's grid.
import { ImageOff, Upload } from "lucide-react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface RoutePhotoPickerProps {
  previews: string[];
  onFilesSelected: (files: FileList | null) => void;
  // An existing photo on an edit form, already on the server.
  currentUrl?: string | null;
}

export function RoutePhotoPicker({
  previews,
  onFilesSelected,
  currentUrl,
}: RoutePhotoPickerProps) {
  // A freshly picked file wins over whatever is already saved, so the
  // operator sees what they are about to upload.
  const shown = previews[0] ?? currentUrl ?? null;

  return (
    <Field>
      <FieldLabel htmlFor="route-image">
        Photo{" "}
        <span className="text-muted-foreground font-normal">(optional)</span>
      </FieldLabel>

      <Input
        id="route-image"
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        onChange={(event) => onFilesSelected(event.target.files)}
      />

      <FieldDescription>
        Shown on the home page and in search results. One image, up to 5 MB.
      </FieldDescription>

      {shown ? (
        <div className="mt-1 overflow-hidden rounded-lg border">
          {/* Plain <img>: a blob: preview and a cross-origin upload are
              both things next/image cannot take without extra config. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shown}
            alt="Route photo preview"
            className="aspect-[16/9] w-full object-cover"
          />
        </div>
      ) : (
        <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-xs">
          <ImageOff className="size-3.5" />
          No photo chosen &mdash; a stock image will be used instead
        </p>
      )}

      {previews.length > 0 && (
        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <Upload className="size-3.5" />
          This will be uploaded when you save
        </p>
      )}
    </Field>
  );
}
