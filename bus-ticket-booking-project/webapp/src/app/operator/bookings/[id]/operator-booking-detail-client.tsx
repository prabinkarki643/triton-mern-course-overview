// src/app/operator/bookings/[id]/operator-booking-detail-client.tsx
"use client";

// The operator's view of one booking: the same BookingSummary the customer
// sees, plus a contact card and the actions only an operator can take.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Mail, Phone, Wallet, X } from "lucide-react";

import { BookingSummary } from "@/components/booking/booking-summary";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useBooking,
  useMarkBookingPaid,
  useUpdateBookingStatus,
} from "@/hooks/useBookings";
import { formatNpr } from "@/lib/format";

export default function OperatorBookingDetailClient({
  bookingId,
}: {
  bookingId: string;
}) {
  const router = useRouter();
  const { data: booking, isLoading } = useBooking(bookingId);
  const updateStatus = useUpdateBookingStatus();
  const markPaid = useMarkBookingPaid();

  if (isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Skeleton className="h-96 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Booking not found.</p>
        <Button variant="outline" render={<Link href="/operator/bookings" />}>
          Back to bookings
        </Button>
      </div>
    );
  }

  const customer =
    typeof booking.user === "object" ? booking.user : null;

  const canConfirm = booking.status === "pending";
  const canCancel = booking.status !== "cancelled";
  const canMarkPaid =
    booking.paymentMethod === "cod" &&
    booking.paymentStatus !== "paid" &&
    booking.status !== "cancelled";
  const isPaid = booking.paymentStatus === "paid";

  return (
    <div className="space-y-4">
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/operator/bookings" />}
      >
        <ArrowLeft className="size-4" />
        All bookings
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <BookingSummary booking={booking} />

          {customer && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Customer</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-medium">{customer.name}</p>
                <a
                  href={`mailto:${customer.email}`}
                  className="text-muted-foreground flex items-center gap-1.5 hover:underline"
                >
                  <Mail className="size-3.5" />
                  {customer.email}
                </a>
                <a
                  href={`tel:${customer.phone}`}
                  className="text-muted-foreground flex items-center gap-1.5 hover:underline"
                >
                  <Phone className="size-3.5" />
                  {customer.phone}
                </a>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle className="text-base">Actions</CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            {canConfirm && (
              <Button
                className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90 w-full"
                disabled={updateStatus.isPending}
                onClick={() =>
                  updateStatus.mutate({
                    id: booking._id,
                    status: "confirmed",
                  })
                }
              >
                <Check className="size-4" />
                Confirm booking
              </Button>
            )}

            {canMarkPaid && (
              <Button
                variant="outline"
                className="w-full"
                disabled={markPaid.isPending}
                onClick={() => markPaid.mutate(booking._id)}
              >
                <Wallet className="size-4" />
                {markPaid.isPending
                  ? "Recording..."
                  : `Cash received (${formatNpr(booking.totalPrice)})`}
              </Button>
            )}

            {isPaid && (
              <div
                className="rounded-lg border px-3 py-2 text-xs"
                style={{ borderColor: "var(--chart-status-good)" }}
              >
                <p className="font-medium">
                  Paid &mdash; {formatNpr(booking.totalPrice)}
                </p>
                {booking.transactionId && (
                  <p className="text-muted-foreground mt-0.5 font-mono break-all">
                    {booking.transactionId}
                  </p>
                )}
              </div>
            )}

            {canCancel && (
              <>
                <Separator />
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button
                        variant="destructive"
                        className="w-full"
                        disabled={updateStatus.isPending}
                      />
                    }
                  >
                    <X className="size-4" />
                    Cancel booking
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Seats {booking.seats.join(", ")} go back on sale and
                        {customer ? ` ${customer.name}` : " the customer"} is
                        emailed. This cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep it</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() =>
                          updateStatus.mutate(
                            { id: booking._id, status: "cancelled" },
                            {
                              onSuccess: () =>
                                router.push("/operator/bookings"),
                            }
                          )
                        }
                      >
                        Cancel booking
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}

            <Separator />

            <Button
              variant="outline"
              className="w-full"
              render={<Link href={`/operator/trips/${booking.trip?._id}/edit`} />}
            >
              View this trip
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
