// src/components/operator/bus-form.tsx
"use client";

// Add or edit a bus.
//
// Two things worth noting:
//   1. The seat map previews LIVE as the layout fields change, using the
//      same buildSeatMap the API validates against. An operator should not
//      have to save a bus to find out they built a 61-seat coach.
//   2. Photos are NOT part of this form on an edit. Zod cannot validate a
//      File, and mixing a multipart upload into a JSON save makes both
//      harder -- so the edit page has a separate Photos section.
import { useEffect, useMemo } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { SeatMap } from "@/components/seats/seat-map";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  busFormSchema,
  type BusFormData,
  type BusFormInput,
} from "@/schemas/busSchema";
import { buildSeatMap, maxLastRowSeats } from "@/lib/seat-map";
import {
  AMENITY_OPTIONS,
  BUS_TYPES,
  BUS_TYPE_LABELS,
  SEAT_PATTERNS,
  SEAT_PATTERN_LABELS,
  type Bus,
  type SeatPattern,
} from "@/types/bus";

interface BusFormProps {
  bus?: Bus;
  isPending: boolean;
  onSubmit: (values: BusFormData) => void;
  // The create page appends files to a FormData; the edit page does not.
  children?: React.ReactNode;
}

export function BusForm({ bus, isPending, onSubmit, children }: BusFormProps) {
  const form = useForm<BusFormInput, unknown, BusFormData>({
    resolver: zodResolver(busFormSchema),
    defaultValues: {
      busNumber: "",
      busType: "tourist",
      pattern: "2x2",
      rows: 10,
      lastRowSeats: undefined,
      amenities: [],
    },
  });

  useEffect(() => {
    if (!bus) return;
    form.reset({
      busNumber: bus.busNumber,
      busType: bus.busType,
      pattern: bus.seatLayout.pattern,
      rows: bus.seatLayout.rows,
      lastRowSeats: bus.seatLayout.lastRowSeats,
      amenities: bus.amenities ?? [],
    });
  }, [bus, form]);

  // watch() so the preview tracks every keystroke.
  const pattern = form.watch("pattern") as SeatPattern;
  const rows = Number(form.watch("rows"));
  const lastRowSeats = Number(form.watch("lastRowSeats")) || undefined;

  const preview = useMemo(() => {
    if (!pattern || !rows || rows < 1 || rows > 26) return null;
    const cap = maxLastRowSeats(pattern);
    if (lastRowSeats && lastRowSeats > cap) return null;
    return buildSeatMap({ pattern, rows, lastRowSeats });
  }, [pattern, rows, lastRowSeats]);

  const selectedAmenities = (form.watch("amenities") ?? []) as string[];

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">The bus</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Controller
                    name="busNumber"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          Number plate
                        </FieldLabel>
                        <Input
                          {...field}
                          value={String(field.value ?? "")}
                          id={field.name}
                          placeholder="BA 2 KHA 1234"
                          aria-invalid={fieldState.invalid}
                        />
                        <FieldDescription>
                          Must be unique across the whole platform.
                        </FieldDescription>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    name="busType"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Bus type</FieldLabel>
                        <Select
                          items={BUS_TYPE_LABELS}
                          value={String(field.value ?? "")}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger id={field.name} className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {BUS_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {BUS_TYPE_LABELS[type]}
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
                </div>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Seating</CardTitle>
              <CardDescription>
                The preview on the right updates as you type.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Controller
                  name="pattern"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Layout</FieldLabel>
                      <Select
                        items={SEAT_PATTERN_LABELS}
                        value={String(field.value ?? "")}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger id={field.name} className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {SEAT_PATTERNS.map((p) => (
                            <SelectItem key={p} value={p}>
                              {SEAT_PATTERN_LABELS[p]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>
                        Seats to the left of the aisle, then the right.
                      </FieldDescription>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Controller
                    name="rows"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Rows</FieldLabel>
                        <Input
                          {...field}
                          value={String(field.value ?? "")}
                          id={field.name}
                          type="number"
                          min={1}
                          max={26}
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    name="lastRowSeats"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          Back row seats{" "}
                          <span className="text-muted-foreground font-normal">
                            (optional)
                          </span>
                        </FieldLabel>
                        <Input
                          {...field}
                          value={
                            field.value === undefined
                              ? ""
                              : String(field.value)
                          }
                          id={field.name}
                          type="number"
                          min={1}
                          max={pattern ? maxLastRowSeats(pattern) : 6}
                          placeholder="Same as other rows"
                          aria-invalid={fieldState.invalid}
                        />
                        <FieldDescription>
                          Most Nepali coaches have a full-width back row
                          {pattern
                            ? ` -- up to ${maxLastRowSeats(pattern)} here.`
                            : "."}
                        </FieldDescription>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                </div>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">On board</CardTitle>
            </CardHeader>
            <CardContent>
              <Controller
                name="amenities"
                control={form.control}
                render={({ field }) => (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {AMENITY_OPTIONS.map((amenity) => {
                      const checked = selectedAmenities.includes(amenity);
                      return (
                        <div
                          key={amenity}
                          className="flex items-center gap-2"
                        >
                          <Checkbox
                            id={`amenity-${amenity}`}
                            checked={checked}
                            onCheckedChange={(isChecked) => {
                              const next = isChecked
                                ? [...selectedAmenities, amenity]
                                : selectedAmenities.filter(
                                    (a) => a !== amenity
                                  );
                              field.onChange(next);
                            }}
                          />
                          <Label
                            htmlFor={`amenity-${amenity}`}
                            className="text-sm font-normal"
                          >
                            {amenity}
                          </Label>
                        </div>
                      );
                    })}
                  </div>
                )}
              />
            </CardContent>
          </Card>

          {/* The create page slots its photo picker in here. */}
          {children}

          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              disabled={isPending}
              className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90"
            >
              {isPending
                ? bus
                  ? "Saving..."
                  : "Adding..."
                : bus
                  ? "Save changes"
                  : "Add bus"}
            </Button>
            <Button
              type="button"
              variant="outline"
              render={<Link href="/operator/buses" />}
            >
              Cancel
            </Button>
          </div>
        </div>

        {/* Live preview */}
        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle className="text-base">Seat map preview</CardTitle>
            <CardDescription>
              {preview
                ? `${preview.totalSeats} seats`
                : "Fill in the layout to see it"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {preview ? (
              <SeatMap
                seatMap={preview}
                bookedSeats={[]}
                selectedSeats={[]}
                readOnly
              />
            ) : (
              <p className="text-muted-foreground py-8 text-center text-sm">
                Choose a layout and a number of rows.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {bus && (
        <>
          <Separator className="my-6" />
          <p className="text-muted-foreground text-xs">
            Seating cannot be changed once a trip on this bus has seats
            booked &mdash; those passengers have paid for a specific seat.
          </p>
        </>
      )}
    </form>
  );
}
