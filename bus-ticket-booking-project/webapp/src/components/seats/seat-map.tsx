// src/components/seats/seat-map.tsx
"use client";

// The seat picker.
//
// THE DRIVER SITS ON THE RIGHT. Nepal drives on the right-hand side of the
// vehicle, so the cab badge is at the top RIGHT of the grid and the
// boarding door at the top left. Most seat-map tutorials are written for
// left-hand-drive countries and put the wheel on the left; copying that
// would draw a bus no Nepali passenger would recognise.
//
// Seats are real <button>s, not divs: that gives keyboard focus, Enter and
// Space for free, and lets `disabled` mean something to a screen reader.
import { DoorOpen, SteeringWheel } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SeatMap as SeatMapData } from "@/types/bus";

interface SeatMapProps {
  seatMap: SeatMapData;
  bookedSeats: string[];
  selectedSeats: string[];
  onToggleSeat?: (seat: string) => void;
  // The operator's bus form uses this to preview a layout with no trip
  // behind it -- nothing is bookable, it is just a picture.
  readOnly?: boolean;
}

export function SeatMap({
  seatMap,
  bookedSeats,
  selectedSeats,
  onToggleSeat,
  readOnly = false,
}: SeatMapProps) {
  const { rows, leftCount, rightCount } = seatMap;

  // The aisle disappears only on a FULL-WIDTH back row -- a bench across
  // the whole coach. Being the last row is not enough on its own: a bus
  // with no lastRowSeats set has an ordinary final row, aisle and all.
  const seatsPerNormalRow = leftCount + rightCount;

  return (
    <div className="w-full">
      {/* The coach outline. max-w keeps a 5-across sleeper from stretching
          to the full width of a desktop screen. */}
      <div className="bg-muted/30 mx-auto w-full max-w-sm rounded-2xl border p-4">
        {/* Front of the bus: door on the left, driver on the RIGHT. */}
        <div className="mb-4 flex items-center justify-between border-b pb-3">
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <DoorOpen className="size-4" />
            Door
          </div>
          <div className="bg-background flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium">
            <SteeringWheel className="size-4" />
            Driver
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {rows.map((row) => {
            const isFullWidthBackRow =
              row.isLastRow && row.seats.length !== seatsPerNormalRow;

            return (
            <div
              key={row.label}
              className="flex items-center justify-center gap-2"
            >
              {row.seats.map((seat, index) => {
                const isBooked = bookedSeats.includes(seat.number);
                const isSelected = selectedSeats.includes(seat.number);
                // The aisle sits after the left-hand block.
                const showAisle =
                  !isFullWidthBackRow && index === leftCount - 1;

                return (
                  <div key={seat.number} className="flex items-center">
                    <button
                      type="button"
                      disabled={readOnly || isBooked}
                      onClick={() => onToggleSeat?.(seat.number)}
                      aria-pressed={isSelected}
                      aria-label={
                        isBooked
                          ? `Seat ${seat.number}, already booked`
                          : isSelected
                            ? `Seat ${seat.number}, selected`
                            : `Seat ${seat.number}, available`
                      }
                      className={cn(
                        "flex size-9 items-center justify-center rounded-md border text-xs font-medium transition-colors",
                        "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                        isBooked &&
                          "bg-muted text-muted-foreground cursor-not-allowed border-transparent line-through",
                        isSelected &&
                          "bg-brand-strong text-brand-foreground border-transparent",
                        !isBooked &&
                          !isSelected &&
                          "bg-background hover:border-brand hover:text-brand",
                        readOnly && !isBooked && "cursor-default"
                      )}
                    >
                      {seat.number}
                    </button>

                    {/* The aisle: a gap you can see, so the two blocks of
                        seats read as two blocks. */}
                    {showAisle && <span className="w-6" aria-hidden />}
                  </div>
                );
              })}
            </div>
            );
          })}
        </div>
      </div>

      <SeatLegend />
    </div>
  );
}

// Colour alone never says which seat is which: every state has a shape and
// a word here, and each seat button carries an aria-label too.
export function SeatLegend() {
  return (
    <div className="text-muted-foreground mt-4 flex flex-wrap items-center justify-center gap-4 text-xs">
      <span className="flex items-center gap-1.5">
        <span className="bg-background size-4 rounded border" />
        Available
      </span>
      <span className="flex items-center gap-1.5">
        <span className="bg-brand-strong size-4 rounded" />
        Selected
      </span>
      <span className="flex items-center gap-1.5">
        <span className="bg-muted size-4 rounded" />
        Booked
      </span>
    </div>
  );
}
