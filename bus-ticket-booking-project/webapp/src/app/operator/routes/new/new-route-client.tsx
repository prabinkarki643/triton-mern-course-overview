// src/app/operator/routes/new/new-route-client.tsx
"use client";

import { useRouter } from "next/navigation";
import { RouteForm } from "@/components/operator/route-form";
import { RoutePhotoPicker } from "@/components/operator/route-photo-picker";
import { useCreateRoute } from "@/hooks/useRoutes";
import { useImagePreviews } from "@/hooks/use-image-previews";
import type { RouteFormData } from "@/schemas/routeSchema";

export default function NewRouteClient() {
  const router = useRouter();
  const createRoute = useCreateRoute();
  // 1 -- a route carries a single hero shot, not a gallery.
  const { files, previews, onFilesSelected } = useImagePreviews(1);

  function onSubmit(values: RouteFormData) {
    // Multipart so the optional photo travels with the text fields, the
    // same shape as creating a bus.
    const formData = new FormData();
    formData.append("origin", values.origin);
    formData.append("destination", values.destination);
    formData.append("distanceKm", String(values.distanceKm));
    formData.append("durationHours", String(values.durationHours));

    if (files[0]) {
      formData.append("image", files[0]);
    }

    createRoute.mutate(formData, {
      onSuccess: () => router.push("/operator/routes"),
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Add a route</h1>
        <p className="text-muted-foreground text-sm">
          Where this journey starts and ends, how far it is and how long it
          takes.
        </p>
      </div>

      <RouteForm isPending={createRoute.isPending} onSubmit={onSubmit}>
        <RoutePhotoPicker
          previews={previews}
          onFilesSelected={onFilesSelected}
        />
      </RouteForm>
    </div>
  );
}
