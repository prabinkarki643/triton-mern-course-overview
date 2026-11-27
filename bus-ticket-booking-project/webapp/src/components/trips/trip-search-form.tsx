// src/components/trips/trip-search-form.tsx
"use client";

// From / to / date, then off to /trips with those as query params. The
// results page reads them straight out of the URL, so a search is
// shareable and the back button works.
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { tripSearchSchema, type TripSearchFormData } from "@/schemas/bookingSchema";
import { todayInputValue } from "@/lib/format";
import { cn } from "@/lib/utils";

interface TripSearchFormProps {
  defaultValues?: Partial<TripSearchFormData>;
  className?: string;
}

export function TripSearchForm({
  defaultValues,
  className,
}: TripSearchFormProps) {
  const router = useRouter();
  const today = todayInputValue();

  const form = useForm<TripSearchFormData>({
    resolver: zodResolver(tripSearchSchema),
    defaultValues: {
      from: defaultValues?.from ?? "",
      to: defaultValues?.to ?? "",
      date: defaultValues?.date ?? today,
    },
  });

  function onSubmit(values: TripSearchFormData) {
    const params = new URLSearchParams({
      from: values.from.trim(),
      to: values.to.trim(),
      date: values.date,
    });
    router.push(`/trips?${params.toString()}`);
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className={cn(
        "bg-card grid gap-3 rounded-xl border p-4 shadow-sm sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end",
        className
      )}
    >
      <Controller
        name="from"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>From</FieldLabel>
            <Input
              {...field}
              id={field.name}
              placeholder="Kathmandu"
              aria-invalid={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        name="to"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>To</FieldLabel>
            <Input
              {...field}
              id={field.name}
              placeholder="Pokhara"
              aria-invalid={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        name="date"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Date</FieldLabel>
            <Input
              {...field}
              id={field.name}
              type="date"
              // You cannot travel into the past.
              min={today}
              aria-invalid={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Button
        type="submit"
        size="lg"
        className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90 h-9"
      >
        <Search className="size-4" />
        Search
        <ArrowRight className="size-4" />
      </Button>
    </form>
  );
}
