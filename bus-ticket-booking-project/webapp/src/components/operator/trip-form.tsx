// src/components/operator/trip-form.tsx
"use client";

// Schedule a departure: which bus, which route, when, and for how much.
//
// The bus and route pickers are populated from the operator's OWN buses and
// routes -- the API rejects anything else, so offering a global list would
// only produce 403s.
import { useEffect } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMyBuses } from "@/hooks/useBuses";
import { useMyRoutes } from "@/hooks/useRoutes";
import {
  tripFormSchema,
  type TripFormData,
  type TripFormInput,
} from "@/schemas/tripSchema";
import { formatDuration, todayInputValue } from "@/lib/format";
import { BUS_TYPE_LABELS } from "@/types/bus";
import type { Trip } from "@/types/trip";

interface TripFormProps {
  trip?: Trip;
  isPending: boolean;
  onSubmit: (values: TripFormData) => void;
}

export function TripForm({ trip, isPending, onSubmit }: TripFormProps) {
  const today = todayInputValue();

  // A high limit so the selects hold the whole fleet without paging.
  const { data: buses, isLoading: busesLoading } = useMyBuses({ limit: 100 });
  const { data: routes, isLoading: routesLoading } = useMyRoutes({
    limit: 100,
  });

  const form = useForm<TripFormInput, unknown, TripFormData>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: {
      bus: "",
      busRoute: "",
      departureDate: today,
      departureTime: "07:00",
      arrivalTime: "14:00",
      fare: "",
    },
  });

  useEffect(() => {
    if (!trip) return;
    form.reset({
      bus: trip.bus?._id ?? "",
      busRoute: trip.busRoute?._id ?? "",
      // An <input type="date"> wants YYYY-MM-DD, not an ISO timestamp.
      departureDate: trip.departureDate?.slice(0, 10) ?? today,
      departureTime: trip.departureTime,
      arrivalTime: trip.arrivalTime,
      fare: trip.fare,
    });
  }, [trip, form, today]);

  const hasBookings = (trip?.bookedSeats?.length ?? 0) > 0;
  const busList = buses?.data ?? [];
  const routeList = routes?.data ?? [];

  // base-ui's <Select.Value> renders the raw value unless the root is given
  // an items map -- and here the value is a Mongo id, so without these the
  // trigger would read "6b09263bf55ab6482fbf228a".
  const busItems: Record<string, string> = Object.fromEntries(
    busList.map((bus) => [
      bus._id,
      `${bus.busNumber} - ${BUS_TYPE_LABELS[bus.busType] ?? bus.busType} (${bus.totalSeats} seats)`,
    ])
  );

  const routeItems: Record<string, string> = Object.fromEntries(
    routeList.map((route) => [
      route._id,
      `${route.origin} to ${route.destination} (${formatDuration(route.durationHours)})`,
    ])
  );
  const nothingToScheduleWith =
    !busesLoading && !routesLoading && (busList.length === 0 || routeList.length === 0);

  if (nothingToScheduleWith) {
    return (
      <Card className="max-w-2xl">
        <CardContent className="space-y-4 py-10 text-center">
          <CircleAlert className="text-muted-foreground mx-auto size-8" />
          <p className="font-medium">
            You need a bus and a route before you can schedule a trip
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {busList.length === 0 && (
              <Button
                variant="outline"
                render={<Link href="/operator/buses/new" />}
              >
                Add a bus
              </Button>
            )}
            {routeList.length === 0 && (
              <Button
                variant="outline"
                render={<Link href="/operator/routes/new" />}
              >
                Add a route
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-base">
          {trip ? "Edit trip" : "Trip details"}
        </CardTitle>
        {hasBookings && (
          <CardDescription>
            This trip already has {trip?.bookedSeats.length} seat(s) booked, so
            only the fare can be changed.
          </CardDescription>
        )}
      </CardHeader>

      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="bus"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Bus</FieldLabel>
                  <Select
                    items={busItems}
                    value={String(field.value ?? "")}
                    onValueChange={field.onChange}
                    disabled={hasBookings || busesLoading}
                  >
                    <SelectTrigger id={field.name} className="w-full">
                      <SelectValue placeholder="Choose a bus" />
                    </SelectTrigger>
                    <SelectContent>
                      {busList.map((bus) => (
                        <SelectItem key={bus._id} value={bus._id}>
                          {bus.busNumber} &mdash;{" "}
                          {BUS_TYPE_LABELS[bus.busType] ?? bus.busType} (
                          {bus.totalSeats} seats)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="busRoute"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Route</FieldLabel>
                  <Select
                    items={routeItems}
                    value={String(field.value ?? "")}
                    onValueChange={field.onChange}
                    disabled={hasBookings || routesLoading}
                  >
                    <SelectTrigger id={field.name} className="w-full">
                      <SelectValue placeholder="Choose a route" />
                    </SelectTrigger>
                    <SelectContent>
                      {routeList.map((route) => (
                        <SelectItem key={route._id} value={route._id}>
                          {route.origin} &rarr; {route.destination} (
                          {formatDuration(route.durationHours)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <Controller
                name="departureDate"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Date</FieldLabel>
                    <Input
                      {...field}
                      value={String(field.value ?? "")}
                      id={field.name}
                      type="date"
                      min={today}
                      disabled={hasBookings}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="departureTime"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Departs</FieldLabel>
                    <Input
                      {...field}
                      value={String(field.value ?? "")}
                      id={field.name}
                      type="time"
                      disabled={hasBookings}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="arrivalTime"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Arrives</FieldLabel>
                    <Input
                      {...field}
                      value={String(field.value ?? "")}
                      id={field.name}
                      type="time"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="fare"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Fare per seat</FieldLabel>
                  <Input
                    {...field}
                    value={String(field.value ?? "")}
                    id={field.name}
                    type="number"
                    min={0}
                    placeholder="1200"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>
                    In rupees. An overnight arrival time is fine &mdash; 21:00
                    to 06:00 is a normal night bus.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="flex flex-wrap gap-2">
              <Button
                type="submit"
                disabled={isPending}
                className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
              >
                {isPending
                  ? trip
                    ? "Saving..."
                    : "Scheduling..."
                  : trip
                    ? "Save changes"
                    : "Schedule trip"}
              </Button>
              <Button
                type="button"
                variant="outline"
                render={<Link href="/operator/trips" />}
              >
                Cancel
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
