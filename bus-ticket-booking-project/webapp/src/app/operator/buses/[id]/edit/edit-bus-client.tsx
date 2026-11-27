// src/app/operator/buses/[id]/edit/edit-bus-client.tsx
"use client";

// The text fields save as JSON; the photos have their own endpoints. That
// is why the Photos section below sits OUTSIDE the form -- its buttons are
// separate actions, not part of "save changes".
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ImageOff, Upload, X } from "lucide-react";

import { BusForm } from "@/components/operator/bus-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddBusImages,
  useBus,
  useDeleteBusImage,
  useUpdateBus,
} from "@/hooks/useBuses";
import { useImagePreviews } from "@/hooks/use-image-previews";
import { busImageUrl } from "@/lib/image-url";
import type { BusFormData } from "@/schemas/busSchema";

export default function EditBusClient({ busId }: { busId: string }) {
  const router = useRouter();
  const { data: bus, isLoading } = useBus(busId);
  const updateBus = useUpdateBus();
  const addImages = useAddBusImages();
  const deleteImage = useDeleteBusImage();
  const { files, previews, onFilesSelected, clearPreviews, maxFiles } =
    useImagePreviews();

  if (isLoading) {
    return <Skeleton className="h-96 w-full rounded-xl" />;
  }

  if (!bus) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Bus not found.</p>
        <Button variant="outline" render={<Link href="/operator/buses" />}>
          Back to buses
        </Button>
      </div>
    );
  }

  function onSubmit(values: BusFormData) {
    updateBus.mutate(
      {
        id: busId,
        payload: {
          busNumber: values.busNumber,
          busType: values.busType,
          seatLayout: {
            pattern: values.pattern,
            rows: values.rows,
            lastRowSeats: values.lastRowSeats || undefined,
          },
          amenities: values.amenities ?? [],
        },
      },
      { onSuccess: () => router.push("/operator/buses") }
    );
  }

  function uploadPhotos() {
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));
    addImages.mutate(
      { id: busId, formData },
      { onSuccess: () => clearPreviews() }
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit bus</h1>
        <p className="text-muted-foreground text-sm">{bus.busNumber}</p>
      </div>

      <BusForm bus={bus} isPending={updateBus.isPending} onSubmit={onSubmit} />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">Photos</CardTitle>
          <CardDescription>
            Added and removed straight away, separately from the form above.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {bus.images.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {bus.images.map((image) => (
                <div key={image} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={busImageUrl(image)}
                    alt={bus.busNumber}
                    className="aspect-video w-full rounded-lg border object-cover"
                  />
                  <Button
                    variant="destructive"
                    size="icon-xs"
                    aria-label="Remove this photo"
                    className="absolute top-1 right-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                    disabled={deleteImage.isPending}
                    onClick={() =>
                      deleteImage.mutate({ id: busId, imageName: image })
                    }
                  >
                    <X className="size-3" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
              <ImageOff className="size-4" />
              No photos yet
            </p>
          )}

          <div className="space-y-3 border-t pt-4">
            <Input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              multiple
              onChange={(event) => onFilesSelected(event.target.files)}
            />

            {previews.length > 0 && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {previews.map((preview, index) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={preview}
                      src={preview}
                      alt={`New photo ${index + 1}`}
                      className="aspect-video w-full rounded-lg border object-cover"
                    />
                  ))}
                </div>
                <Button
                  onClick={uploadPhotos}
                  disabled={addImages.isPending}
                  className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
                >
                  <Upload className="size-4" />
                  {addImages.isPending
                    ? "Uploading..."
                    : `Upload ${previews.length} photo${previews.length === 1 ? "" : "s"}`}
                </Button>
              </>
            )}

            <p className="text-muted-foreground text-xs">
              Up to {maxFiles} at a time, 5 MB each.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
