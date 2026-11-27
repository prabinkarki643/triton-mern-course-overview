# Test credentials

Throwaway accounts for poking at the running app. They live in the
`bookbusticket` database on the shared Atlas cluster, so anyone on the
project sees the same ones.

> **These are dev accounts on a teaching project.** They are deliberately
> boring and they are in git on purpose, so a teammate can get going without
> asking. Never reuse this password anywhere real, and never add a real
> account to this file.

---

## The accounts

| Role | Email | Password |
|---|---|---|
| **Operator** | `sita.operator@example.com` | `secret123` |
| **Passenger** | `ram.customer@example.com` | `secret123` |

Log in at **http://localhost:3003/login**.

### What each one sees

**Operator** lands on `/operator/dashboard` — the sidebar portal, with buses,
routes, trips and bookings.

**Passenger** lands on `/` — search, seat picking, their own tickets. No
`/operator/*` access at all; the layout checks the role server-side and
redirects them home.

### Seed data these accounts already own

| | |
|---|---|
| Route | Kathmandu → Pokhara, 200 km, 7h |
| Bus | `BA 2 KHA 7788`, Tourist, 2+2 with a 5-seat back row, **41 seats** |
| Trip | Fri 04 Dec 2026, 07:00 → 14:00, Rs 1,200 |
| Booking | `BUS-VYB7N2` — seats B3, B4, confirmed and paid |

Public ticket check (no login): **http://localhost:3003/tickets/BUS-VYB7N2**

---

## If these do not work

They may have been deleted, the database may have been reset, or you may be
pointing at a different `MONGODB_URI`. Nothing is special about them — just
make your own.

### The quick way: register in the UI

Go to **http://localhost:3003/register** and fill the form. The first field
is the one that matters:

- **"List my buses (operator)"** → an operator account
- **"Book tickets (passenger)"** → a passenger account

Use any `@example.com` address and a password of at least 6 characters.
Email verification is optional — nothing is gated behind it, you will just
see a red dot on your avatar until you verify.

Then update the table above so the next person is not stuck.

### The quick way: curl

Both servers must be running (backend on 4003).

```bash
# An operator
curl -s -X POST http://localhost:4003/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Sita Gurung",
    "email": "sita.operator@example.com",
    "password": "secret123",
    "phone": "9801234567",
    "role": "operator"
  }'

# A passenger -- role defaults to "user", so it can be left out
curl -s -X POST http://localhost:4003/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Ram Bahadur",
    "email": "ram.customer@example.com",
    "password": "secret123",
    "phone": "9807654321"
  }'
```

A successful response is `201` with `{ "data": { "user": {...}, "token": "..." } }`.

If you get `400 A user with this email already exists`, the account is
already there — the password just is not what this file says. Either pick a
new email, or reset it:

```bash
# 1. Ask for a code (it goes to the Mailtrap sandbox inbox, not a real one)
curl -s -X POST http://localhost:4003/api/auth/forgot-password \
  -H 'Content-Type: application/json' \
  -d '{"email":"sita.operator@example.com"}'

# 2. Read the 6-digit code at https://mailtrap.io/inboxes, then:
curl -s -X POST http://localhost:4003/api/auth/reset-password \
  -H 'Content-Type: application/json' \
  -d '{"email":"sita.operator@example.com","otp":"123456","newPassword":"secret123"}'
```

---

## Giving a new operator something to look at

A fresh operator account has an empty dashboard. Three things, in order —
each one needs the one before it:

1. **A route** — `/operator/routes/new` (Kathmandu → Pokhara, 200 km, 7h)
2. **A bus** — `/operator/buses/new` (the seat map previews as you type)
3. **A trip** — `/operator/trips/new` (pick the bus and route, set a date and fare)

Only then does the trip appear in the public search at `/trips`.

Or do it with curl. Grab a token from the register/login response first:

```bash
TOKEN="paste-the-token-here"
API=http://localhost:4003/api

ROUTE_ID=$(curl -s -X POST $API/routes \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"origin":"Kathmandu","destination":"Pokhara","distanceKm":200,"durationHours":7}' \
  | node -p "JSON.parse(require('fs').readFileSync(0,'utf8')).data._id")

BUS_ID=$(curl -s -X POST $API/buses \
  -H "Authorization: Bearer $TOKEN" \
  -F "busNumber=BA 2 KHA 7788" -F "busType=tourist" \
  -F "seatLayout[pattern]=2x2" -F "seatLayout[rows]=10" -F "seatLayout[lastRowSeats]=5" \
  -F 'amenities=["WiFi","Charging port"]' \
  | node -p "JSON.parse(require('fs').readFileSync(0,'utf8')).data._id")

curl -s -X POST $API/trips \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"bus\":\"$BUS_ID\",\"busRoute\":\"$ROUTE_ID\",\"departureDate\":\"2026-12-04\",\"departureTime\":\"07:00\",\"arrivalTime\":\"14:00\",\"fare\":1200}"
```

Note the bus is **multipart** (`-F`), not JSON — it accepts photo uploads on
the same request. `seatLayout[pattern]` with brackets is how Express
reassembles the nested object out of flat multipart fields.

---

## Payments

`paymentMethod: "cod"` works end to end locally: book, then have the
operator use **Mark cash received**.

`paymentMethod: "esewa"` sends you to eSewa's sandbox with the public test
merchant (`EPAYTEST`). **It will not complete on plain localhost** — the
sandbox validates `success_url` / `failure_url` and rejects
`http://localhost`, dropping you on eSewa's home page instead of the login
form. To test it properly:

```bash
ngrok http 4003
# put the https tunnel URL in backend/.env as SERVER_BASE_URL, then restart
```

---

## Other credentials

Everything else lives in `backend/.env` (gitignored). `backend/.env.example`
lists every variable with a comment explaining it. The Mailtrap sandbox
captures all outbound email — no message from this app ever reaches a real
inbox.
