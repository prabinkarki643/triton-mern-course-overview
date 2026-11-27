// src/components/booking/passenger-fields.tsx
"use client";

// One name/phone row per selected seat. The rows are driven by
// useFieldArray and kept in step with the seat map by the parent, so
// deselecting a seat removes its passenger row.
import { Controller, type Control, type UseFormRegister } from "react-hook-form";
import { Armchair } from "lucide-react";
import {
  Field,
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
import type { BookingFormInput } from "@/schemas/bookingSchema";

const GENDER_LABELS: Record<string, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
};

interface PassengerFieldsProps {
  control: Control<BookingFormInput>;
  register: UseFormRegister<BookingFormInput>;
  // Parallel to the passengers array, so row 0 is labelled with seat 0.
  seats: string[];
}

export function PassengerFields({ control, seats }: PassengerFieldsProps) {
  if (seats.length === 0) {
    return (
      <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-center text-sm">
        Pick a seat to enter passenger details.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {seats.map((seat, index) => (
        <div key={seat} className="space-y-3">
          <p className="flex items-center gap-1.5 text-sm font-medium">
            <Armchair className="text-brand size-4" />
            Seat {seat}
          </p>

          <FieldGroup>
            <div className="grid gap-3 sm:grid-cols-2">
              <Controller
                name={`passengers.${index}.name`}
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Full name</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      placeholder="Ram Bahadur"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name={`passengers.${index}.phone`}
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Phone</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="tel"
                      inputMode="tel"
                      placeholder="98XXXXXXXX"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Controller
                name={`passengers.${index}.age`}
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      Age{" "}
                      <span className="text-muted-foreground font-normal">
                        (optional)
                      </span>
                    </FieldLabel>
                    <Input
                      {...field}
                      // Two things at once. An unfilled optional number
                      // must send "" rather than 0, or Zod coerces it into
                      // a real age. And field.value is typed loosely here
                      // because the schema coerces this field, so String()
                      // pins it to what <input> accepts.
                      value={field.value === undefined ? "" : String(field.value)}
                      id={field.name}
                      type="number"
                      min={0}
                      max={120}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name={`passengers.${index}.gender`}
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      Gender{" "}
                      <span className="text-muted-foreground font-normal">
                        (optional)
                      </span>
                    </FieldLabel>
                    <Select
                      items={GENDER_LABELS}
                      value={field.value ? String(field.value) : ""}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id={field.name} className="w-full">
                        <SelectValue placeholder="Prefer not to say" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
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
        </div>
      ))}
    </div>
  );
}
