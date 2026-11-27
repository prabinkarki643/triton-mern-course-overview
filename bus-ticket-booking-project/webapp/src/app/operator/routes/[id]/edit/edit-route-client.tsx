// src/app/operator/routes/[id]/edit/edit-route-client.tsx
"use client";

// The text fields save as JSON; the photo has its own endpoints. That is
// why the photo card sits OUTSIDE the form -- replacing a picture is a
// separate action from correcting a distance.
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ImageOff, Trash2, Upload } from "lucide-react";

import { RouteForm } from "@/components/operator/route-form";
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
  useDeleteRouteImage,
  useRoute,
  useSetRouteImage,
  useUpdateRoute,
} from "@/hooks/useRoutes";
import { useImagePreviews } from "@/hooks/use-image-previews";
import { routeImageUrl } from "@/lib/image-url";

export default function EditRouteClient({ routeId }: { routeId: string }) {
  const router = useRouter();
  const { data: route, isLoading } = useRoute(routeId);
  const updateRoute = useUpdateRoute();
  const setImage = useSetRouteImage();
  const deleteImage = useDeleteRouteImage();
  const { files, previews, onFilesSelected, clearPreviews } =
    useImagePreviews(1);

  if (isLoading) {
    return <Skeleton className="h-96 max-w-2xl rounded-xl" />;
  }

  if (!route) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Route not found.</p>
        <Button variant="outline" render={<Link href="/operator/routes" />}>
          Back to routes
        </Button>
      </div>
    );
  }

  function uploadPhoto() {
    if (!files[0]) return;
    const formData = new FormData();
    formData.append("image", files[0]);
    setImage.mutate(
      { id: routeId, formData },
      { onSuccess: () => clearPreviews() }
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit route</h1>
        <p className="text-muted-foreground text-sm">
          {route.origin} to {route.destination}
        </p>
      </div>

      <RouteForm
        route={route}
        isPending={updateRoute.isPending}
        onSubmit={(values) =>
          updateRoute.mutate(
            { id: routeId, payload: values },
            { onSuccess: () => router.push("/operator/routes") }
          )
        }
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">Photo</CardTitle>
          <CardDescription>
            Shown on the home page and in search results. Uploading replaces
            whatever is there now.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {route.image ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-lg border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={routeImageUrl(route.image)}
                  alt={`${route.origin} to ${route.destination}`}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
              <Button
                variant="destructive"
                size="sm"
                disabled={deleteImage.isPending}
                onClick={() => deleteImage.mutate(routeId)}
              >
                <Trash2 className="size-4" />
                {deleteImage.isPending ? "Removing..." : "Remove photo"}
              </Button>
            </div>
          ) : (
            <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
              <ImageOff className="size-4" />
              No photo yet &mdash; a stock image is used instead
            </p>
          )}

          <div className="space-y-3 border-t pt-4">
            <Input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(event) => onFilesSelected(event.target.files)}
            />

            {previews[0] && (
              <>
                <div className="overflow-hidden rounded-lg border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previews[0]}
                    alt="New route photo"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
                <Button
                  onClick={uploadPhoto}
                  disabled={setImage.isPending}
                  className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
                >
                  <Upload className="size-4" />
                  {setImage.isPending ? "Uploading..." : "Upload this photo"}
                </Button>
              </>
            )}

            <p className="text-muted-foreground text-xs">
              One image, up to 5 MB. JPG, PNG or WebP.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
