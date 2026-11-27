// src/utils/ticketRef.ts
// The human-readable booking reference printed on the ticket and encoded in
// its QR code -- "BUS-7K3QF2".
//
// Two deliberate choices:
//   * crypto.randomInt, not Math.random. A guessable reference would let
//     anyone enumerate other people's tickets through the public verify
//     endpoint.
//   * The alphabet omits I, O, 0 and 1, because a passenger reading a code
//     off a printout cannot reliably tell them apart.
import crypto from "crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const REF_LENGTH = 6;

export function generateTicketRef(): string {
  let code = "";
  for (let i = 0; i < REF_LENGTH; i++) {
    code += ALPHABET[crypto.randomInt(0, ALPHABET.length)];
  }
  return `BUS-${code}`;
}
