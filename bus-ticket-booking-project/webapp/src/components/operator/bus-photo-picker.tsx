// src/components/operator/bus-photo-picker.tsx
"use client";

import { Upload } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface BusPhotoPickerProps {
  previews: string[];
  onFilesSelected: (files: FileList | null) => void;
  maxFiles: number;
}

export function BusPhotoPicker({
  previews,
  onFilesSelected,
  maxFiles,
}: BusPhotoPickerProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Photos</CardTitle>
        <CardDescription>
          Up to {maxFiles} images, 5 MB each. JPG, PNG or WebP.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          multiple
          onChange={(event) => onFilesSelected(event.target.files)}
        />

        {previews.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {previews.map((preview, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={preview}
                src={preview}
                alt={`Selected photo ${index + 1}`}
                className="aspect-video w-full rounded-lg border object-cover"
              />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <Upload className="size-3.5" />
            Nothing selected yet
          </p>
        )}
      </CardContent>
    </Card>
  );
}
