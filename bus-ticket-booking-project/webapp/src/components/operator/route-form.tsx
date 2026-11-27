// src/components/operator/route-form.tsx
"use client";

// One form, used for both "add a route" and "edit a route". The only
// difference is the defaults it starts with and what the submit does, so
// both are props rather than two near-identical files.
import { useEffect } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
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
  routeFormSchema,
  type RouteFormData,
  type RouteFormInput,
} from "@/schemas/routeSchema";
import type { BusRoute } from "@/types/route";

interface RouteFormProps {
  route?: BusRoute;
  isPending: boolean;
  onSubmit: (values: RouteFormData) => void;
  // The create page slots its photo picker in here; the edit page manages
  // its photo separately, below the form.
  children?: React.ReactNode;
}

export function RouteForm({
  route,
  isPending,
  onSubmit,
  children,
}: RouteFormProps) {
  const form = useForm<RouteFormInput, unknown, RouteFormData>({
    resolver: zodResolver(routeFormSchema),
    defaultValues: {
      origin: "",
      destination: "",
      distanceKm: "",
      durationHours: "",
    },
  });

  // Prefill once the route arrives. form.reset rather than defaultValues,
  // because on an edit page the data lands after the first render.
  useEffect(() => {
    if (!route) return;
    form.reset({
      origin: route.origin,
      destination: route.destination,
      distanceKm: route.distanceKm,
      durationHours: route.durationHours,
    });
  }, [route, form]);

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-base">
          {route ? "Edit route" : "Route details"}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                name="origin"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>From</FieldLabel>
                    <Input
                      {...field}
                      value={String(field.value ?? "")}
                      id={field.name}
                      placeholder="Kathmandu"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="destination"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>To</FieldLabel>
                    <Input
                      {...field}
                      value={String(field.value ?? "")}
                      id={field.name}
                      placeholder="Pokhara"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                name="distanceKm"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Distance (km)</FieldLabel>
                    <Input
                      {...field}
                      value={String(field.value ?? "")}
                      id={field.name}
                      type="number"
                      min={1}
                      placeholder="200"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="durationHours"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      Journey time (hours)
                    </FieldLabel>
                    <Input
                      {...field}
                      value={String(field.value ?? "")}
                      id={field.name}
                      type="number"
                      step="0.5"
                      min={0.5}
                      placeholder="7"
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldDescription>
                      Decimals are fine &mdash; 7.5 means seven and a half
                      hours.
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            {children}

            <div className="flex flex-wrap gap-2">
              <Button
                type="submit"
                disabled={isPending}
                className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
              >
                {isPending
                  ? route
                    ? "Saving..."
                    : "Adding..."
                  : route
                    ? "Save changes"
                    : "Add route"}
              </Button>
              <Button
                type="button"
                variant="outline"
                render={<Link href="/operator/routes" />}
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
