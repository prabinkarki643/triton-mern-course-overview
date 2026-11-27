// src/app/(protected)/bookings/[id]/booking-detail-client.tsx
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, CreditCard, QrCode, RotateCcw } from "lucide-react";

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
import { useBooking, useUpdateBookingStatus } from "@/hooks/useBookings";
import { useInitiateEsewaPayment } from "@/hooks/usePayments";
import { formatNpr } from "@/lib/format";

export default function BookingDetailClient({
  bookingId,
}: {
  bookingId: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: booking, isLoading } = useBooking(bookingId);
  const updateStatus = useUpdateBookingStatus();
  const initiateEsewa = useInitiateEsewaPayment();

  // eSewa redirects back here with ?payment=success|failed. Toast it ONCE,
  // then strip the param -- otherwise every re-render re-toasts, and a
  // refresh or a shared link replays a payment result that already happened.
  const paymentHandled = useRef(false);
  const payment = searchParams.get("payment");

  useEffect(() => {
    if (!payment || paymentHandled.current) return;
    paymentHandled.current = true;

    if (payment === "success") {
      toast.success("Payment received -- your seats are confirmed");
    } else {
      toast.error("Payment did not go through. You can try again.");
    }

    router.replace(`/bookings/${bookingId}`, { scroll: false });
  }, [payment, bookingId, router]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Skeleton className="h-96 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="font-medium">We could not find that booking.</p>
        <Button
          variant="outline"
          className="mt-4"
          render={<Link href="/bookings" />}
        >
          Back to my tickets
        </Button>
      </div>
    );
  }

  const canCancel = booking.status === "pending";
  const canPayWithEsewa =
    booking.paymentMethod === "esewa" &&
    booking.paymentStatus !== "paid" &&
    booking.status !== "cancelled";
  const isPaid = booking.paymentStatus === "paid";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/bookings" />}
        className="mb-4"
      >
        <ArrowLeft className="size-4" />
        My tickets
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <BookingSummary booking={booking} />

        <Card className="lg:sticky lg:top-20 h-fit">
          <CardHeader>
            <CardTitle className="text-base">Actions</CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            {/* The ticket is the point of the whole app, so it leads. */}
            <Button
              className="bg-brand-strong text-brand-foreground hover:bg-brand-strong/90 w-full"
              render={<Link href={`/bookings/${booking._id}/ticket`} />}
            >
              <QrCode className="size-4" />
              View e-ticket
            </Button>

            {canPayWithEsewa && (
              <Button
                variant={booking.paymentStatus === "failed" ? "destructive" : "outline"}
                className="w-full"
                disabled={initiateEsewa.isPending}
                onClick={() => initiateEsewa.mutate(booking._id)}
              >
                {booking.paymentStatus === "failed" ? (
                  <RotateCcw className="size-4" />
                ) : (
                  <CreditCard className="size-4" />
                )}
                {initiateEsewa.isPending
                  ? "Opening eSewa..."
                  : booking.paymentStatus === "failed"
                    ? "Retry payment"
                    : `Pay ${formatNpr(booking.totalPrice)} with eSewa`}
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

            {booking.paymentMethod === "cod" && !isPaid &&
              booking.status !== "cancelled" && (
                <p className="text-muted-foreground text-xs">
                  Pay {formatNpr(booking.totalPrice)} in cash when you board.
                </p>
              )}

            {canCancel && (
              <>
                <Separator />
                {/* Destructive actions always sit behind a dialog that names
                    the consequence. */}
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
                    Cancel this booking
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Seats {booking.seats.join(", ")} will be released for
                        somebody else to buy. This cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep it</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() =>
                          updateStatus.mutate(
                            { id: booking._id, status: "cancelled" },
                            { onSuccess: () => router.push("/bookings") }
                          )
                        }
                      >
                        Yes, cancel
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
              render={<Link href={`/trips/${booking.trip?._id}`} />}
            >
              View this departure
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
