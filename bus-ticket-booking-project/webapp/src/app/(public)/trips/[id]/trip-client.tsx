// src/app/(public)/trips/[id]/trip-client.tsx
"use client";

// The booking page. Three things happen here: pick seats, name the
// passengers, choose how to pay.
//
// Selected seats are NOT a form field. They are component state, because a
// seat grid is not an input and modelling it as one fights both React Hook
// Form and Zod. The passenger rows are a form field array, kept in step
// with the seats by hand -- see onToggleSeat.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ImageOff,
  MapPin,
} from "lucide-react";

import { SeatMap } from "@/components/seats/seat-map";
import { PassengerFields } from "@/components/booking/passenger-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useTrip } from "@/hooks/useTrips";
import { useCreateBooking } from "@/hooks/useBookings";
import { useInitiateEsewaPayment } from "@/hooks/usePayments";
import { useCurrentUser } from "@/hooks/useAuth";
import {
  bookingFormSchema,
  MAX_SEATS_PER_BOOKING,
  type BookingFormData,
  type BookingFormInput,
} from "@/schemas/bookingSchema";
import {
  formatDateWithWeekday,
  formatDuration,
  formatNpr,
} from "@/lib/format";
import { busImageUrl } from "@/lib/image-url";
import { BUS_TYPE_LABELS } from "@/types/bus";

const PAYMENT_LABELS: Record<string, string> = {
  cod: "Cash on boarding",
  esewa: "Pay now with eSewa",
};

export default function TripClient({ tripId }: { tripId: string }) {
  const router = useRouter();
  const { data: trip, isLoading } = useTrip(tripId);
  const { data: user } = useCurrentUser();
  const createBooking = useCreateBooking();
  const initiateEsewa = useInitiateEsewaPayment();

  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  // Three generics: what the fields hold, the context, and what
  // handleSubmit receives after Zod has parsed it. See the note on
  // BookingFormInput in schemas/bookingSchema.ts.
  const form = useForm<BookingFormInput, unknown, BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: { passengers: [], paymentMethod: "cod" },
  });

  // Keep the passenger rows the same length as the seat selection. Adding a
  // seat appends an empty row; removing one drops that row and keeps the
  // details already typed into the others.
  useEffect(() => {
    const current = form.getValues("passengers") ?? [];
    const next = selectedSeats.map(
      (_seat, index) => current[index] ?? { name: "", phone: "" }
    );
    form.setValue("passengers", next, { shouldValidate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSeats.length]);

  function toggleSeat(seat: string) {
    setSelectedSeats((previous) => {
      if (previous.includes(seat)) {
        return previous.filter((s) => s !== seat);
      }
      if (previous.length >= MAX_SEATS_PER_BOOKING) {
        toast.error(`You can book up to ${MAX_SEATS_PER_BOOKING} seats at once`);
        return previous;
      }
      return [...previous, seat];
    });
  }

  function onSubmit(values: BookingFormData) {
    if (!user) {
      // Send them to log in, then straight back here.
      router.push(`/login?redirect=/trips/${tripId}`);
      return;
    }

    if (selectedSeats.length === 0) {
      toast.error("Pick at least one seat");
      return;
    }

    createBooking.mutate(
      {
        trip: tripId,
        seats: selectedSeats,
        passengers: values.passengers,
        paymentMethod: values.paymentMethod,
      },
      {
        onSuccess: (booking) => {
          if (values.paymentMethod === "esewa") {
            // No navigation -- the browser is about to leave for eSewa.
            initiateEsewa.mutate(booking._id);
          } else {
            router.push(`/bookings/${booking._id}`);
          }
        },
      }
    );
  }

  if (isLoading) {
    return <TripDetailSkeleton />;
  }

  if (!trip) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="font-medium">We could not find that departure.</p>
        <Button variant="outline" className="mt-4" render={<Link href="/trips" />}>
          Back to search
        </Button>
      </div>
    );
  }

  const fare = trip.fare;
  const total = fare * selectedSeats.length;
  const isPending = createBooking.isPending || initiateEsewa.isPending;
  const bookable = trip.status === "scheduled";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/trips" />}
        className="mb-4"
      >
        <ArrowLeft className="size-4" />
        Back to search
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Trip summary */}
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-2xl font-semibold tabular-nums">
                  {trip.departureTime}
                </span>
                <ArrowRight className="text-muted-foreground size-4" />
                <span className="text-2xl font-semibold tabular-nums">
                  {trip.arrivalTime}
                </span>
                <span className="text-muted-foreground flex items-center gap-1 text-sm">
                  <Clock className="size-4" />
                  {formatDuration(trip.busRoute?.durationHours ?? 0)}
                </span>
              </div>

              <p className="flex items-center gap-2 font-medium">
                <MapPin className="text-muted-foreground size-4" />
                {trip.busRoute?.origin} &rarr; {trip.busRoute?.destination}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Badge variant="secondary">
                  {BUS_TYPE_LABELS[trip.bus?.busType] ?? trip.bus?.busType}
                </Badge>
                <span className="text-muted-foreground">
                  {trip.bus?.busNumber}
                </span>
                <span className="text-muted-foreground">
                  {formatDateWithWeekday(trip.departureDate)}
                </span>
                <span className="text-muted-foreground">
                  {trip.busRoute?.distanceKm} km
                </span>
              </div>

              {trip.bus?.amenities?.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="mb-2 text-sm font-medium">On board</p>
                    <div className="grid grid-cols-2 gap-1.5 text-sm sm:grid-cols-3">
                      {trip.bus.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="text-muted-foreground flex items-center gap-1.5"
                        >
                          <Check className="size-3.5 text-[var(--chart-status-good)]" />
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {trip.bus?.images?.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {trip.bus.images.slice(0, 3).map((image) => (
                    // Plain <img>: these come from the Express server on
                    // another origin, which next/image would need
                    // remotePatterns configured for.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={image}
                      src={busImageUrl(image)}
                      alt={`${trip.bus.busNumber} bus`}
                      className="aspect-video w-full rounded-lg border object-cover"
                    />
                  ))}
                </div>
              ) : (
                /* No photos uploaded. A stock coach shot reads far better
                   than an apology, as long as it is LABELLED as stock --
                   a traveller must not think it is this bus. */
                <div className="relative aspect-[21/9] w-full overflow-hidden rounded-lg border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/bus-placeholder.jpg"
                    alt=""
                    className="size-full object-cover"
                  />
                  <div className="absolute inset-0 bg-zinc-950/35" />
                  <p className="absolute bottom-2 left-3 flex items-center gap-1.5 text-xs text-zinc-200">
                    <ImageOff className="size-3.5" />
                    The operator has not uploaded photos of this coach
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Seat map */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Choose your seats</CardTitle>
            </CardHeader>
            <CardContent>
              {trip.seatMap ? (
                <SeatMap
                  seatMap={trip.seatMap}
                  bookedSeats={trip.bookedSeats}
                  selectedSeats={selectedSeats}
                  onToggleSeat={bookable ? toggleSeat : undefined}
                  readOnly={!bookable}
                />
              ) : (
                <p className="text-muted-foreground text-sm">
                  This bus has no seat layout recorded.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Passengers */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Passenger details</CardTitle>
            </CardHeader>
            <CardContent>
              <PassengerFields
                control={form.control}
                register={form.register}
                seats={selectedSeats}
              />
            </CardContent>
          </Card>
        </div>

        {/* Summary + submit. One form element wraps the fields it owns; the
            seat map sits outside it because seats are not form inputs. */}
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Card className="lg:sticky lg:top-20">
            <CardHeader>
              <CardTitle className="flex items-baseline gap-1">
                <span className="text-2xl">{formatNpr(fare)}</span>
                <span className="text-muted-foreground text-sm font-normal">
                  / seat
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium">Selected seats</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {selectedSeats.length === 0
                    ? "None yet"
                    : selectedSeats.join(", ")}
                </p>
              </div>

              <Separator />

              <Field>
                <FieldLabel htmlFor="paymentMethod">Payment</FieldLabel>
                <Select
                  items={PAYMENT_LABELS}
                  value={form.watch("paymentMethod")}
                  onValueChange={(value) =>
                    form.setValue("paymentMethod", value as "cod" | "esewa")
                  }
                >
                  <SelectTrigger id="paymentMethod" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cod">Cash on boarding</SelectItem>
                    <SelectItem value="esewa">Pay now with eSewa</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              {selectedSeats.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span>
                        {formatNpr(fare)} &times; {selectedSeats.length} seat
                        {selectedSeats.length === 1 ? "" : "s"}
                      </span>
                      <span className="tabular-nums">{formatNpr(total)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-base font-semibold">
                      <span>Total</span>
                      <span className="tabular-nums">{formatNpr(total)}</span>
                    </div>
                  </div>
                </>
              )}

              <Button
                type="submit"
                className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90 w-full"
                size="lg"
                disabled={isPending || selectedSeats.length === 0 || !bookable}
              >
                {isPending
                  ? "Booking..."
                  : !user
                    ? "Log in to book"
                    : "Confirm booking"}
              </Button>

              <p className="text-muted-foreground text-center text-xs">
                {form.watch("paymentMethod") === "esewa"
                  ? "You will be taken to eSewa to pay."
                  : "Your seats are held until the operator confirms."}
              </p>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}

function TripDetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    </div>
  );
}
