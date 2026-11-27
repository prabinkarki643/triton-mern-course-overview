// src/app/operator/buses/new/new-bus-client.tsx
"use client";

import { useRouter } from "next/navigation";
import { BusForm } from "@/components/operator/bus-form";
import { BusPhotoPicker } from "@/components/operator/bus-photo-picker";
import { useCreateBus } from "@/hooks/useBuses";
import { useImagePreviews } from "@/hooks/use-image-previews";
import type { BusFormData } from "@/schemas/busSchema";

export default function NewBusClient() {
  const router = useRouter();
  const createBus = useCreateBus();
  const { files, previews, onFilesSelected, maxFiles } = useImagePreviews();

  function onSubmit(values: BusFormData) {
    // Multipart, because the photos travel with the text fields.
    const formData = new FormData();
    formData.append("busNumber", values.busNumber);
    formData.append("busType", values.busType);

    // Bracket notation is how Express's body parser reconstructs a nested
    // object out of flat multipart fields -- seatLayout[pattern] arrives as
    // req.body.seatLayout.pattern.
    formData.append("seatLayout[pattern]", values.pattern);
    formData.append("seatLayout[rows]", String(values.rows));
    if (values.lastRowSeats) {
      formData.append("seatLayout[lastRowSeats]", String(values.lastRowSeats));
    }

    // A multipart text field cannot hold an array, so the amenities go as
    // JSON and the controller parses them back.
    formData.append("amenities", JSON.stringify(values.amenities ?? []));

    files.forEach((file) => formData.append("images", file));

    createBus.mutate(formData, {
      onSuccess: () => router.push("/operator/buses"),
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Add a bus</h1>
        <p className="text-muted-foreground text-sm">
          The coach, its seating and some photos.
        </p>
      </div>

      <BusForm isPending={createBus.isPending} onSubmit={onSubmit}>
        <BusPhotoPicker
          previews={previews}
          onFilesSelected={onFilesSelected}
          maxFiles={maxFiles}
        />
      </BusForm>
    </div>
  );
}
