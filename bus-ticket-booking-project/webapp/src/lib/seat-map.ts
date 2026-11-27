// src/lib/seat-map.ts
// The browser's copy of the backend's src/utils/seatMap.ts.
//
// KEEP THE TWO IN STEP. The API validates booked seat numbers against its
// copy; this one draws the picker. If the numbering drifts apart, the UI
// offers seats the API rejects, and the bug looks like a server fault.
//
// The API does send a seatMap on GET /trips/:id and GET /buses/:id, and the
// booking pages use that. This copy exists for the operator's bus form,
// which previews a layout that does not exist on the server yet.
import type { SeatLayout, SeatMap, SeatPattern, SeatRow } from "@/types/bus";

const ROW_LABELS: string[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const MAX_ROWS: number = ROW_LABELS.length;

export function splitPattern(pattern: SeatPattern): {
  leftCount: number;
  rightCount: number;
} {
  const [left, right] = pattern.split("x").map(Number);
  return { leftCount: left, rightCount: right };
}

// The aisle itself becomes one extra seat on a full-width back row.
export function maxLastRowSeats(pattern: SeatPattern): number {
  const { leftCount, rightCount } = splitPattern(pattern);
  return leftCount + rightCount + 1;
}

export function buildSeatMap(seatLayout: SeatLayout): SeatMap {
  const { pattern, rows, lastRowSeats } = seatLayout;
  const { leftCount, rightCount } = splitPattern(pattern);
  const perRow: number = leftCount + rightCount;

  const seatRows: SeatRow[] = [];
  const allSeats: string[] = [];

  for (let rowIndex = 0; rowIndex < rows; rowIndex++) {
    const label: string = ROW_LABELS[rowIndex];
    const isLastRow: boolean = rowIndex === rows - 1;

    const seatsInThisRow: number =
      isLastRow && lastRowSeats ? lastRowSeats : perRow;

    const seats = [];
    for (let i = 0; i < seatsInThisRow; i++) {
      const number = `${label}${i + 1}`;
      seats.push({ number, column: i + 1 });
      allSeats.push(number);
    }

    seatRows.push({ label, seats, isLastRow });
  }

  return {
    rows: seatRows,
    allSeats,
    totalSeats: allSeats.length,
    leftCount,
    rightCount,
  };
}

export function countSeats(seatLayout: SeatLayout): number {
  return buildSeatMap(seatLayout).totalSeats;
}
