# BookBusTicket

A bus ticket booking platform: passengers search departures, pick their own
seat and pay; operators list buses, plan routes, schedule trips and manage
every booking from one dashboard.

Built to the same patterns as **BookMyRoom** (`../bookmyroom_app`) so that
anyone who knows that project can read this one, with the frontend moved to
Next.js with the JWT in a cookie, exactly as **CargoTruck**
(`../cargo-truck-project`) and project lesson 04 establish.

---

## The two roles

| Role | Can |
|---|---|
| `user` | Search trips, pick seats, book and pay, see their tickets |
| `operator` | Everything above, plus a portal for buses, routes, trips and bookings |

The role is chosen at registration. It is stored on the user and signed into
the JWT, so the backend can enforce it.

---

## Running it

Two terminals. **Backend first** -- the frontend has nothing to talk to
otherwise.

```bash
# Terminal 1
cd backend
cp .env.example .env     # then fill in MONGODB_URI and JWT_SECRET
npm install
npm run dev              # http://localhost:4003

# Terminal 2
cd webapp
cp .env.example .env.local
npm install
npm run dev              # http://localhost:3003
```

| | Port |
|---|---|
| Backend (Express) | **4003** |
| Frontend (Next.js) | **3003** |

`NEXT_PUBLIC_API_URL=http://localhost:4003/api` -- **the trailing `/api`
matters**. Routes are mounted at `/api/...` on the backend and the services
call `api.get("/auth/me")`.

### Useful scripts

```bash
# backend
npm run dev        # tsx watch -- restarts on save
npm run typecheck  # tsc --noEmit, run before every commit
npm run build      # compiles src/ to dist/

# webapp
npm run dev
npm run typecheck
npm run lint
npm run build      # the real test -- see "What the build output proves"
```

---

## Structure

```
bus-ticket-booking-project/
├── backend/
│   └── src/
│       ├── index.ts            entry point -- middleware, routes, error handler
│       ├── config/             database.ts, mail.ts, paths.ts
│       ├── models/             User, OtpToken, Bus, BusRoute, Trip, Booking
│       ├── controllers/        the logic for each route
│       ├── routes/             which URL maps to which controller
│       ├── middleware/         auth.ts (requireAuth, requireRole), upload, validate
│       ├── validators/         express-validator chains
│       ├── services/           otp, mail, esewa, cron
│       └── utils/              seatMap.ts  <- the seat numbering, shared in spirit
│                               with webapp/src/lib/seat-map.ts
└── webapp/
    └── src/
        ├── app/
        │   ├── (public)/       navbar shell, NO guard  -- /, /trips, /tickets
        │   ├── (auth)/         centred shell, redirects if ALREADY logged in
        │   ├── (protected)/    navbar shell, redirects if NOT logged in
        │   └── operator/       sidebar shell + server-side ROLE check
        ├── components/
        │   ├── layout/         navbar, theme toggle
        │   ├── operator/       sidebar, nav, forms, table columns
        │   ├── seats/          the seat map
        │   ├── booking/        cards, summary, passenger fields
        │   ├── dashboard/      stat cards, charts, columns
        │   └── ui/             shadcn
        ├── hooks/              React Query hooks, one file per domain
        ├── services/           axios instance + one api object per domain
        ├── schemas/            Zod schemas
        ├── lib/                auth.ts (the ONLY place the cookie is touched),
        │                       format, status, image-url, seat-map, esewa
        └── types/
```

---

## Conventions

**Response shapes.** Successful responses are wrapped:
`{ "data": { ... } }`, and lists add a sibling `meta` with
`page / limit / total / totalPages / hasNextPage / hasPrevPage`. Errors are
`{ "message": "..." }`, and validation failures add
`errors: [{ field, message }]`. The five OTP endpoints return
`{ "message": "..." }` at the top level, with no `data` envelope.

**The token is a cookie, not `localStorage`.** That is what lets
`(protected)/layout.tsx` check for a login on the *server*, before a page
renders. A cookie travels with the request; `localStorage` does not exist
there.

**The frontend guards are for user experience.** They check only that a
cookie exists. Anyone can type a fake `token` cookie in DevTools and get past
them. `requireAuth` on the backend verifies the signature on every protected
endpoint, so a forged cookie gets a 401 from every API call. The one
exception is `operator/layout.tsx`, which also fetches `/auth/me`
server-side to check the **role** -- a cookie cannot tell you that.

**Layering: page → hook → service → axios.** Pages never call axios. Services
never know about React Query. Hooks never know about routes -- navigation is
injected at the call site with `mutate(values, { onSuccess })`.

**Toasts live in hooks**, never in components, so one action cannot produce
two different messages from two different screens.

**Forms are RHF `<Controller>` + shadcn `Field`.** shadcn's old `form`
component no longer exists; `npx shadcn add form` silently creates nothing.
Use `field`.

Every file starts with its own path as a comment, then a sentence on *why*
it exists.

---

## The parts worth reading

### Seat holds are atomic, not transactional

A room is one bookable thing, so BookMyRoom can check availability with a
date-range overlap query. A bus has forty separate seats and two people can
click `B3` in the same second.

`bookingController.createBooking` claims seats with a single conditional
update -- the check and the write are one operation:

```ts
const claimedTrip = await Trip.findOneAndUpdate(
  { _id: tripId, status: "scheduled", bookedSeats: { $nin: seats } },
  { $addToSet: { bookedSeats: { $each: seats } } },
  { returnDocument: "after" }
);

if (!claimedTrip) { /* 409 -- somebody else got there first */ }
```

A `find()` followed by a write would leave a gap where both requests believe
the seat is free. No transaction and no replica set needed.

Seats are released again on cancellation, on a failed payment, and by the
cron sweep for abandoned eSewa checkouts.

### The seat map, and which side the driver sits on

`utils/seatMap.ts` on the backend and `lib/seat-map.ts` on the frontend turn
a `seatLayout` (`pattern`, `rows`, optional `lastRowSeats`) into the concrete
list of seats. The backend validates booked seat numbers against its copy;
the frontend draws the picker from the same rules. **Keep them in step.**

**The driver sits on the RIGHT.** Nepal is right-hand drive, so the cab badge
is at the top right of the map and the boarding door at the top left. Most
seat-map tutorials are written for left-hand-drive countries.

`lastRowSeats` handles the full-width back row common on Nepali coaches --
that row loses the aisle; every other row keeps it.

### Payment

eSewa ePay v2. The browser posts a signed payload to eSewa, eSewa redirects
back to our callback, and **we then verify the transaction server-to-server
before marking anything paid**. Without that step, anyone could type the
success URL into their address bar and get a free ticket.

Signing trap: sign the same *string* you send. Signing `"60"` but sending
`"60.00"` gives eSewa's ES104 "invalid signature", which tells you nothing.

> eSewa's sandbox validates `success_url` / `failure_url` and rejects
> `http://localhost`. For a real end-to-end payment test, run
> `ngrok http 4003` and put the tunnel URL in `SERVER_BASE_URL`.

### What the build output proves

```
Route (app)
┌ ○ /
├ ○ /trips
├ ƒ /dashboard
├ ƒ /operator/dashboard
└ ƒ /login
```

Two things. The bracketed folders are gone from the URLs -- that is route
groups working. And `/` is `○` **static** while the guarded routes are `ƒ`
**dynamic**: reading a cookie forces a page to render per request. The public
pages stay fast and cacheable; only the guarded ones do work per visitor.

---

## Where this differs from BookMyRoom, and why

| | BookMyRoom | Here |
|---|---|---|
| Frontend | Vite + React Router | Next.js App Router |
| Token | `localStorage` | **cookie** (so the server can read it) |
| Route guards | `<ProtectedRoute>` component | route-group layouts |
| Backend runner | `ts-node` + `nodemon` | **`tsx`** (project lesson 02 §2.2) |
| Dark mode | hand-rolled provider, hidden `d` shortcut | `next-themes` + a visible toggle |
| Charts | none (the tokens existed, unused) | revenue + status, on real tokens |
| `formatDate` etc. | copy-pasted into 4-6 files | `lib/format.ts`, once |
| Failed validation | `alert()` | `toast.error` |

The architecture is deliberately unchanged. Only the things that were
repeated, missing, or inconsistent were tightened.
