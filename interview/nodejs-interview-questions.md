# Interview Questions — Node.js & Backend (Fresher / Junior)

> 40 questions with model answers, covering Node, Express, MongoDB,
> authentication and deployment — the backend half of this course.
> You built all of it, so answer from your own project wherever you can.

**How to use this file.** Read the answer, close the file, say it out loud.
If you cannot explain it without looking, you do not know it yet.

**The backend differentiator:** juniors who can talk about **security** and
**data integrity** stand out immediately. Questions 27–36 are where most
candidates are weakest, so they are where you can gain the most.

---

## A. Node.js Fundamentals

### 1. What is Node.js?
A runtime that lets JavaScript run **outside the browser**, built on Chrome's V8 engine. It adds what a server needs and a browser cannot have — the file system, network sockets, processes — so you can write a web server in JavaScript.

### 2. How does server JavaScript differ from browser JavaScript?
Same language, different surroundings. The browser gives you `window`, `document` and the DOM; Node gives you `process`, `fs`, `__dirname` and `require`. There is no DOM on the server, which is exactly why `window.location` cannot be read during server rendering.

### 3. Node is single-threaded — how does it serve many users at once?
It does not block. Slow work (database query, file read, HTTP call) is handed off and Node carries on handling other requests; when the result arrives, its callback is queued and run. This makes Node excellent for **I/O-heavy** work like an API, and poor for **CPU-heavy** work, which would block the one thread.

### 4. What is the event loop?
The mechanism that takes finished callbacks off the queue and runs them on the single thread, once the current code has finished. "Non-blocking" means your code hands work away and returns, rather than waiting.

### 5. What is `package.json`, and what is the lockfile for?
`package.json` declares your dependencies with **ranges** (`^5.2.1` means 5.x). `package-lock.json` records the **exact** versions actually installed, so every machine and your server get an identical tree. Commit both; never commit `node_modules`.

### 6. `dependencies` or `devDependencies`?
`dependencies` are needed at **runtime** in production — Express, Mongoose, bcrypt. `devDependencies` are build-and-development-only — TypeScript, `tsx`, type packages. Putting TypeScript in `dependencies` just makes the deploy slower; putting Express in `devDependencies` breaks production.

### 7. CommonJS or ES Modules?
CommonJS is Node's original system: `require()` / `module.exports`. ES Modules are the standard: `import` / `export`. This course compiles TypeScript to CommonJS on the backend. You cannot freely mix them, which is the cause of the classic `Cannot use import statement outside a module` error.

### 8. How do you handle configuration and secrets?
Environment variables, loaded from a `.env` file with `dotenv`:

```ts
const PORT = Number(process.env.PORT) || 4001;
```

`.env` is **gitignored**; a `.env.example` with the keys and no values is committed so the next person knows what to set. Secrets in git are permanent — they stay in the history even after you delete the file.

### 9. Why `npm run build` and `node dist/index.js` in production, rather than `tsx`?
`tsx` compiles TypeScript on every start, costing memory and start-up time you may not have on a small server. Compiling once with `tsc` and running plain JavaScript is faster and is what a production host expects.

---

## B. Express

### 10. What is Express, and what is middleware?
Express is a minimal framework for HTTP servers. **Middleware** is a function with `(req, res, next)` that runs in order on the way to your handler — it can read or change the request, end the response, or call `next()` to continue. `express.json()`, `cors()`, and your own `requireAuth` are all middleware.

### 11. Walk through the lifecycle of a request in your app.
Request arrives → `cors` → `express.json()` parses the body → the route matches → `requireAuth` verifies the JWT and sets `req.user` → the validator checks the input → the controller queries MongoDB → responds `{ data }`. If anything throws, the global error handler responds instead.

### 12. Route params or query strings?
**Params** identify a resource and are part of the path: `/api/rooms/:id`, read with `req.params.id`. **Query strings** filter or paginate a collection: `/api/rooms?page=2&location=Pokhara`, read with `req.query`. Remember query values are always **strings** — `req.query.page` is `"2"`, not `2`.

### 13. Which HTTP status codes do you actually use?
| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created (after a POST) |
| 400 | Bad request / validation failed |
| 401 | Not authenticated (no or bad token) |
| 403 | Authenticated, but not allowed |
| 404 | Not found |
| 409 | Conflict (the dates are already booked) |
| 500 | Something broke on our side |

The distinction they listen for is **401 vs 403**: 401 is "who are you?", 403 is "I know who you are, and no".

### 14. How do you handle errors in Express?
Every handler wraps its work in `try/catch`, logs the real error on the server, and returns a **safe** message to the client:

```ts
} catch (error: unknown) {
  console.error("createBooking error:", error);
  res.status(500).json({ message: "Failed to create booking" });
}
```

Never return the raw error — stack traces and database messages leak how your system is built. There is also a global error-handling middleware (four arguments) as the backstop.

### 15. What is CORS, and why did you hit it?
Browsers block a page on one origin from calling a different origin unless that server allows it. Your frontend on `:3000` calling your API on `:4001` is cross-origin, so the API must say who it trusts:

```ts
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
```

It is a **browser** protection — `curl` is unaffected, which is why an endpoint can work in the terminal and fail in the browser.

### 16. What makes an API RESTful?
Resources as nouns in the URL, HTTP verbs for the action, and consistent responses. `GET /api/rooms` lists, `POST /api/rooms` creates, `GET /api/rooms/:id` fetches one, `PUT/PATCH` updates, `DELETE` removes. `POST /api/getRooms` is the thing to avoid.

### 17. Why validate on the server when the form already validates?
Because the frontend can be bypassed entirely — `curl`, Postman, or a modified page. **Client validation is for user experience; server validation is for correctness and security.** This course validates twice deliberately: Zod in the browser for instant feedback, `express-validator` on the server as the real gate.

### 18. Why does route order matter in Express?
Routes match **in the order declared**. If `/:id` is declared before `/my-rooms`, a request for `/my-rooms` matches `/:id` with `id = "my-rooms"` and fails confusingly. Always put literal paths before parameter paths.

---

## C. MongoDB & Mongoose

### 19. Why MongoDB rather than MySQL?
Mongo stores flexible JSON-like documents, so the shape can vary and nested data (a booking's passenger list) lives in one document rather than a join. It suited this project's pace of change. Be fair about the trade-off: for strict relational data with heavy joins and transactions, a SQL database is usually the better tool.

### 20. Database, collection, document — what maps to what?
Document ≈ a row, collection ≈ a table, database ≈ a database. A document is BSON — JSON with extra types like `ObjectId` and real dates.

### 21. What is Mongoose, and what does a schema give you?
A library that puts structure on top of MongoDB, which is schemaless by default. A schema declares the fields, types, required rules and defaults, and gives you a **model** to query with — plus validation, middleware hooks and TypeScript types.

### 22. How do you model a relationship, and what does `populate` do?
Store the other document's `ObjectId` and declare what it points at:

```ts
room: { type: Schema.Types.ObjectId, ref: "Room", required: true }
```

`populate("room")` then swaps that id for the actual document when you query. It is convenient, but it is an extra query — only populate the fields you need: `.populate("room", "title price")`.

### 23. What is an index, and when do you add one?
A lookup structure that lets Mongo find matching documents without scanning the collection. Add one for fields you **filter or sort on often**. A unique index also enforces a rule — a unique index on `email` makes duplicate accounts impossible at the database level, not just in your code.

### 24. How would you paginate results?
`skip` and `limit`, with the total so the UI can render page controls — and run both queries in parallel:

```ts
const [rows, total] = await Promise.all([
  Booking.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
  Booking.countDocuments(filter),
]);
```

Note that `skip` gets slower on very large collections; cursor-based pagination is the usual next step.

### 25. What is an aggregation pipeline?
A sequence of stages that transforms documents in the database — `$match` to filter, `$group` to total, `$sort` to order. The dashboard revenue figures use one. The point is that the summing happens **in the database**, so you are not pulling thousands of bookings into Node to add them up.

### 26. How did you stop two people booking the same room for the same dates?
On the server, before saving, query for any existing non-cancelled booking whose range overlaps the requested one and reject with 409 if found. Two ranges overlap when `existing.checkIn < new.checkOut && existing.checkOut > new.checkIn`.

> **The strong follow-up:** "What if two requests arrive at the same instant?" Then a check-then-write can let both through. The fix is to make the check and the write **one atomic operation** — a conditional `findOneAndUpdate`, or a unique index that makes the second write fail. The bus-ticket project does exactly this for seats.

---

## D. Authentication & Security

### 27. Authentication or authorisation?
**Authentication** is *who are you* — logging in. **Authorisation** is *what are you allowed to do* — can this user edit this room. You need both: `requireAuth` then an ownership or role check.

### 28. How are passwords stored, and why not encrypted?
**Hashed with bcrypt**, never encrypted and never plain. Encryption is reversible — anyone with the key gets every password. Hashing is one-way: you can only hash the login attempt and compare. bcrypt also **salts** each hash, so two users with the same password get different hashes, and it is deliberately slow to resist brute force.

```ts
user.password = await bcrypt.hash(password, 10);
const ok = await bcrypt.compare(attempt, user.password);
```

### 29. What is a JWT, and what is inside it?
A signed token in three dot-separated parts: **header.payload.signature**. The payload holds claims such as `userId`, `role` and an expiry. The signature is generated with your `JWT_SECRET`, so the server can verify nothing was tampered with.

> **The catch most juniors miss:** the payload is only **base64-encoded, not encrypted** — anyone can read it. Never put anything secret in a JWT.

### 30. Where should the token be stored, and what is the trade-off?
`localStorage` is simple but readable by any JavaScript on the page, so it is exposed to **XSS**. An `httpOnly` cookie cannot be read by JavaScript, but is sent automatically and so needs **CSRF** protection. Knowing that neither is simply "correct" is the answer they want. *(This course uses localStorage in the Vite app and a cookie in the Next.js app — partly so you have met both.)*

### 31. How does the server know who is calling?
The client sends the token in a header:

```
Authorization: Bearer <token>
```

`requireAuth` middleware reads it, verifies the signature with `jwt.verify`, and attaches `req.user = { userId, role }`. Every handler then trusts `req.user` rather than anything in the request body — **never** take a `userId` from the body to decide ownership.

### 32. How do you stop a normal user reaching an admin page?
Two layers. The frontend hides or redirects for **user experience**, and the server enforces it with `requireAuth` plus a role check for **security**. If asked which matters: the server. The frontend can be bypassed with `curl` in seconds.

### 33. Someone opens another user's booking by guessing the URL. What should happen?
The query is scoped to the caller, so it returns nothing, and you respond **404 — not 403**. A 403 confirms the record exists, which leaks information. Making ownership part of the query (`{ _id: id, user: req.user.userId }`) rather than a separate `if` means there is no check left to forget.

### 34. Name some common security mistakes a junior makes.
Secrets committed to git; returning raw error objects; trusting `userId` from the request body; no rate limit on login; storing passwords reversibly; `0.0.0.0/0` on the database **with a weak password**; and logging tokens or passwords. Naming three or four of these with a fix each is a very strong answer.

### 35. What is SQL injection, and does MongoDB have an equivalent?
Injection is user input being interpreted as part of a query. Mongo is not immune — **NoSQL injection** happens when an object is passed where a string was expected, for example `{ "email": { "$gt": "" } }` matching any user. The defence is the same: validate and coerce input types before they reach the query.

### 36. Why send emails "fire and forget"?
Because an email is a side effect, not the user's goal. If you `await` it and SMTP is down, the **booking fails** for a reason the user does not care about. So you start it and do not wait, catching failure so it only logs:

```ts
void notifyOwner(booking).catch((err) => console.error("email failed:", err));
```

---

## E. Practical & Deployment

### 37. How do file uploads work in your app?
`multipart/form-data` from the browser, parsed by **Multer** on the server, with limits on file size and type. The file is written to disk and only the **filename** is stored on the document; the frontend builds the URL from it.

> **The deployment catch:** many hosts have an **ephemeral filesystem** — uploaded files vanish on redeploy or restart. The real-world fix is object storage (Cloudinary, S3) with the URL in the database.

### 38. How do you verify an online payment is genuine?
Never trust the browser redirect — anyone can forge that URL. The gateway's response is **signed** (HMAC), so you recompute the signature with your secret key and compare. Better still, make a **server-to-server** call to the gateway asking it to confirm the transaction status before you mark anything paid.

### 39. How would you deploy this project?
Three pieces: the **database** on MongoDB Atlas, the **API** on Render (build with `tsc`, start the compiled output), and the **frontend** on Vercel. Then they must know about each other — the frontend's API URL points at the backend, and the backend's `CLIENT_URL` allows the frontend's origin for CORS. Environment variables are set in each host's dashboard, never in git.

### 40. Your deployed API returns 500 but works locally. How do you debug it?
Work outwards from evidence, not guesses:
1. **Read the server logs** — the stack trace is usually right there
2. Check environment variables are actually set on the host (`undefined` database URL is the classic)
3. Check the database allows connections from the server's IP
4. Reproduce with `curl` to rule the frontend out
5. Compare the production `NODE_ENV` and Node version with local

Saying "I would check the logs first" is a better answer than any specific guess.

---

## Questions To Ask Them

- How is the backend structured — one service or several?
- How do you handle database migrations and schema changes?
- What does deployment look like day to day?
- Is there code review, and would my work be reviewed?

---

## The Night Before

- [ ] You can explain **hashing vs encryption** and why bcrypt is slow on purpose
- [ ] You can explain **401 vs 403**, and why you return 404 for someone else's record
- [ ] You can explain what a JWT contains — and that the payload is **readable**
- [ ] You can describe your **double-booking** check, and what happens under a race
- [ ] You can say why client validation is **not** security
- [ ] Your API runs locally and you can hit an endpoint with `curl` in front of them

> **Be honest about limits.** "My project does not handle that yet, but I would…" is a far better answer than inventing a feature. Interviewers probe, and a story that unravels costs you more than the gap ever would.
