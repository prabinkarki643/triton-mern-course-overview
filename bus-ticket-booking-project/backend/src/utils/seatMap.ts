// src/utils/seatMap.ts
// Turns a bus's stored seatLayout into the concrete list of seats that exist
// on it. This is the single source of truth for "is B3 a real seat on this
// bus?" -- the Bus model derives totalSeats from it, the booking validator
// rejects seat numbers it does not contain, and the frontend draws its seat
// map from an identical copy at webapp/src/lib/seat-map.ts.
//
// Keep the two files in step. If you change the numbering here, change it
// there too, or the UI will offer seats the API refuses.

// "2x2" means two seats, the aisle, then two more. The first number is the
// LEFT side as a passenger faces forward, the second is the right.
export type SeatPattern = "2x2" | "2x1" | "3x2";

export interface SeatLayout {
  pattern: SeatPattern;
  rows: number;
  // Nepali coaches usually have a full-width back row with no aisle gap.
  // When set, the FINAL row has this many seats instead of the pattern's.
  lastRowSeats?: number;
}

export interface Seat {
  number: string; // "A1"
  column: number; // 1-based, counted left to right across the whole row
}

export interface SeatRow {
  label: string; // "A"
  seats: Seat[];
  isLastRow: boolean;
}

export interface SeatMap {
  rows: SeatRow[];
  allSeats: string[];
  totalSeats: number;
  leftCount: number; // seats to the left of the aisle
  rightCount: number; // seats to the right of the aisle
}

export const SEAT_PATTERNS: SeatPattern[] = ["2x2", "2x1", "3x2"];

// A, B, C ... Z. A coach with more than 26 rows does not exist, and the
// validators cap `rows` well below that.
const ROW_LABELS: string[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const MAX_ROWS: number = ROW_LABELS.length;

// Split "2x2" into its two sides.
export function splitPattern(pattern: SeatPattern): {
  leftCount: number;
  rightCount: number;
} {
  const [left, right] = pattern.split("x").map(Number);
  return { leftCount: left, rightCount: right };
}

// How many seats a full-width back row may hold. One more than the pattern,
// because the aisle itself becomes a seat on the back row.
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

    // Only the final row may differ, and only if lastRowSeats was set.
    const seatsInThisRow: number =
      isLastRow && lastRowSeats ? lastRowSeats : perRow;

    const seats: Seat[] = [];
    for (let i = 0; i < seatsInThisRow; i++) {
      const number: string = `${label}${i + 1}`;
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

// Convenience wrapper -- the Bus model's pre-validate hook only wants the count.
export function countSeats(seatLayout: SeatLayout): number {
  return buildSeatMap(seatLayout).totalSeats;
}
