# Project Presentation Guide — Room Booking App

> A step-by-step guide to help you prepare and deliver your **final project defence**.
> Follow the official format, keep the slides simple, and rehearse once out loud before the day.

This guide uses the **Room Booking App** (BookMyRoom) built in this course as the worked example throughout. **Your project will be different** — a bus ticket system, a futsal court booking app, a clinic appointment system (see [PROJECT_TITLE_IDEAS.md](PROJECT_TITLE_IDEAS.md)). Everywhere you see a room-booking example, swap in your own and the structure still fits.

**This is a full-stack project**, which changes the presentation in three ways compared with a simple website:
1. Your block diagram has **three tiers** — frontend, backend API, database.
2. You have **two kinds of user** (a customer and an owner/admin) and must demo both.
3. Examiners will ask about **authentication, the database and security**. Those questions are in §Viva below.

---

## The rules (read these first)

| Rule | Value |
|------|-------|
| **Maximum slides** | **10** |
| **Presentation time** | **10 minutes** |
| **Viva / live demo** | **5 minutes** |
| **Date** | _Confirm with your supervisor_ |
| **Time** | _Confirm_ — arrive 15 minutes early |

**Three things to notice:**
1. The format lists **11 sections** but you may use **only 10 slides**. We combine two onto one slide (mapping below). ✅
2. **10 minutes ≈ 1 minute per slide.** Do not write paragraphs — write **short bullets** and *say* the detail out loud.
3. **If you worked in a group**, both members present. Agree beforehand who speaks to which slides, and be ready for "which part did *you* build?" — your **git history is the evidence** (see [project-lessons/03-github-setup-and-teamwork.md](project-lessons/03-github-setup-and-teamwork.md)).

---

## The official format (11 sections)

1. Cover page
2. Introduction
3. Objectives of the Study
4. Features of Project
5. Block Diagram / Flow Chart
6. System Requirement (Packages Used)
7. Testing Plan
8. Future Enhancement
9. Conclusion
10. Screenshots of the project
11. Thank You

---

## Fitting 11 sections into 10 slides

| Slide | Section(s) | ~Time |
|------:|------------|------|
| 1 | Cover page | 30 sec |
| 2 | Introduction | 1 min |
| 3 | Objectives of the Study | 1 min |
| 4 | Features of Project | 1.5 min |
| 5 | Block Diagram / Flow Chart | 1.5 min |
| 6 | System Requirement (Packages Used) | 1 min |
| 7 | Testing Plan | 1 min |
| 8 | Future Enhancement | 1 min |
| 9 | Screenshots of the project | 1 min |
| 10 | Conclusion **+** Thank You | 30 sec |

> Keep **Screenshots** to **one** slide (a neat grid). If you would rather use two screenshot slides, combine **Introduction + Objectives** instead to stay within 10.

---

## Slide-by-slide guide

For each slide: **what it is → what to put on it → an example** to adapt. Keep each slide to **3–6 short bullets**.

### Slide 1 — Cover page
Clean and centred. First impression.
- Project title — e.g. **"BookMyRoom — A Room Booking Web Application"**
- **Full name(s)**, roll number(s), programme (BCA / BSc CSIT), semester
- College name and **supervisor's name**
- Date
- *Optional:* a screenshot of your app, faded, as the background

> Give it a **real product name**, not "Final Year Project". "BookMyRoom" reads better than "Online Room Booking System Using MERN Stack".

### Slide 2 — Introduction
What your project is, in plain words.
- One line on what it does: *"A web application where guests browse and book rooms online, and owners manage their rooms and bookings from a dashboard."*
- The problem it solves: *"Small guesthouses in Nepal take bookings over the phone, so double-bookings and lost records are common. This moves it online."*
- The technology in one line: *"Built with React and TypeScript on the frontend, Express and MongoDB on the backend."*
- *Tip:* imagine explaining it to a family member — that is the right level.

> Name a **real problem for real people**. "There was no system" is weak; "owners track bookings in a notebook and double-book rooms" is strong.

### Slide 3 — Objectives of the Study
Why you built it. Start each bullet with a verb.
- To build a **role-based** system with separate guest and owner experiences.
- To implement **secure authentication** using JWT and hashed passwords.
- To prevent **double-booking** through date-overlap checks on the server.
- To integrate an **online payment gateway** (eSewa) alongside cash on delivery.
- To **deploy** the application so it is reachable on the internet.
- *3–5 objectives. Measurable and honest — each should map to something you actually built.*

### Slide 4 — Features of Project
What the app can actually **do**. Group by who uses it — this reads far better than one long list.

**For guests**
- **Browse & search rooms** — filter by location, price and capacity, with pagination.
- **Book a room** — pick dates, see the price calculated live.
- **Pay online** — eSewa, or cash on arrival.
- **My bookings** — track status, cancel a pending booking.

**For owners**
- **Dashboard** — total rooms, bookings, revenue, pending requests.
- **Manage rooms** — add, edit, delete, upload photos.
- **Confirm or cancel** incoming booking requests.

**Shared**
- **Secure login & registration**, forgot-password by email OTP.
- **In-app notifications** — a bell with an unread count ([Lesson 27.1](lessons/27.1-in-app-notifications.md)).
- **Responsive design** and dark mode.

> Pick your **best 6–8**. Do not list what you did not finish.

### Slide 5 — Block Diagram / Flow Chart
A **picture** of how your project is built. Examiners love this slide. For a full-stack project, show **all three tiers**.

**Option A — System architecture (recommended)**

```mermaid
flowchart TD
    U1[Guest Browser] --> FE
    U2[Owner Browser] --> FE
    FE[React + TypeScript<br/>Vite · Tailwind · shadcn/ui] -->|Axios + JWT| API
    API[Express REST API<br/>Node.js + TypeScript] --> DB[(MongoDB Atlas)]
    API --> MAIL[Nodemailer<br/>email + OTP]
    API --> PAY[eSewa<br/>payment gateway]
    API --> FILES[/uploads<br/>room photos/]
```

**Option B — Flow chart of one feature** (good as a *second* diagram if you have room)

```mermaid
flowchart LR
    A[Guest selects dates] --> B[POST /api/bookings]
    B --> C{Dates already<br/>booked?}
    C -- Yes --> D[409 Conflict<br/>show error]
    C -- No --> E[Save booking<br/>status: pending]
    E --> F[Email + notify owner]
    F --> G[Owner confirms]
```

- Draw yours in **[draw.io](https://draw.io)** or **[Excalidraw](https://excalidraw.com)**, export as an image, paste it on the slide.
- **Label the arrows** — "Axios + JWT", "Mongoose". An unlabelled diagram says much less.
- Boxes and arrows only. One clear diagram beats a busy one.

> Be ready for: **"walk me through what happens when a user clicks Book."** Your diagram should let you trace it with your finger.

### Slide 6 — System Requirement (Packages Used)
Split into software and packages. **Copy from your real `package.json`** — do not list things you did not use.

**To run the project**
- Node.js (LTS), MongoDB Atlas account, a browser, VS Code, Git

**Frontend packages**
- **React** + **Vite** + **TypeScript** — the app foundation
- **Tailwind CSS** + **shadcn/ui** — styling and components
- **React Router** — pages and protected routes
- **React Query** (TanStack) — data fetching, caching, loading states
- **React Hook Form** + **Zod** — forms and validation
- **Axios** — HTTP client
- **TanStack Table** — the data tables in the owner portal
- **Sonner** — toast notifications

**Backend packages**
- **Express** + **TypeScript** — the REST API
- **Mongoose** — MongoDB models and queries
- **jsonwebtoken** — JWT authentication
- **bcrypt** — password hashing
- **express-validator** — request validation
- **Multer** — room photo uploads
- **Nodemailer** — emails and OTP
- **node-cron** — scheduled cleanup of abandoned bookings

**Hosting**
- **Vercel** (frontend) · **Render** (backend) · **MongoDB Atlas** (database)

> You do not need to read all of these aloud. Say *"React, Express, MongoDB and TypeScript throughout"* and let the slide show the rest.

### Slide 7 — Testing Plan
How you checked it works. **Manual testing counts** — describe what you actually did.

- **API testing** — every endpoint tried with Postman / `curl` before wiring the UI.
- **Validation testing** — submitted forms empty, with bad emails, with short passwords.
- **Authorisation testing** — tried to open an owner page as a guest, and to read another user's booking.
- **Booking conflict testing** — booked the same room for overlapping dates twice.
- **Payment testing** — completed and cancelled an eSewa sandbox payment.
- **Responsive testing** — phone, tablet and desktop widths in DevTools.

A table like this looks very professional on the slide:

| Test case | Expected result | Status |
|-----------|-----------------|:------:|
| Register with an existing email | "Email already registered" | ✅ Pass |
| Log in with a wrong password | "Invalid credentials" | ✅ Pass |
| Open `/owner/dashboard` as a guest | Redirected away | ✅ Pass |
| Book dates that overlap an existing booking | Booking rejected | ✅ Pass |
| Open another user's booking by its URL | 404 Not Found | ✅ Pass |
| Upload a 10 MB image | "File too large" | ✅ Pass |
| Cancel an eSewa payment | Booking stays unpaid | ✅ Pass |

> That fifth row — **404, not "Access Denied"** — is worth mentioning out loud. Returning 404 means you do not even confirm that someone else's record exists. Examiners notice that kind of detail.

### Slide 8 — Future Enhancement
Honest ideas for what comes next. Shows you can think ahead.
- **Reviews and ratings** so guests can rate a stay after checkout.
- **A real-time chat** between guest and owner.
- **An admin role** above owners, to approve listings and resolve disputes.
- **A mobile app** (React Native) sharing the same API.
- **Live notifications over WebSockets** instead of polling every 60 seconds.
- *4–5 realistic ideas. Avoid "add AI" unless you can say exactly what it would do.*

> The strongest version names a **limitation you already know about**: *"notifications poll once a minute, so they are up to a minute late — WebSockets would make them instant."* That shows you understand your own trade-offs.

### Slide 9 — Screenshots of the project
Show the **real, running app**. 4–6 clear screenshots in a neat grid.

Best shots to include:
- **Home / room listing** with search and filters
- **Room detail** with the booking form
- **Owner dashboard** — the stats cards and charts photograph well
- **Owner's room management** table
- **A validation error** or the booking confirmation — proves it really works
- **Mobile view** (narrow width) or **dark mode**

> **Take these the night before and save them on your laptop.** Do not plan to take screenshots live, and do not depend on the venue's internet.

### Slide 10 — Conclusion + Thank You
Wrap up and close warmly.
- **Conclusion (2–3 bullets):** what you achieved and what you learned.
  - *"I built a complete full-stack booking application with two user roles, secure authentication and online payments."*
  - *"I learned how a frontend, a REST API and a database fit together — and how to deploy all three."*
- A large **"Thank You"** and your name(s).
- *Optional:* your live URL and GitHub link.

---

## The live demo & viva (5 minutes) — prepare this too

The slides are half of it. You will then **show the app running** and answer questions.

### Demo checklist
- [ ] **Two accounts already registered** — one guest, one owner. Do not register live; it wastes a minute.
- [ ] **Seed data ready** — at least 3–4 rooms with real photos. An empty app demos terribly.
- [ ] Live URL open in a tab **before** you start.
- [ ] The app also running **locally** (`npm run dev` both halves) as a backup.
- [ ] Your **GitHub repo** open in another tab.
- [ ] If you deployed to Render's free tier: **open the API URL a minute beforehand to wake it up** — the first request after 15 idle minutes takes about a minute ([project-lessons/05-deployment.md](project-lessons/05-deployment.md)).

### A 2-minute demo route that covers everything
1. Home → search and filter rooms *(public pages work without login)*
2. Log in as the **guest** → open a room → book dates → show the price calculating
3. Pay with eSewa sandbox **or** choose cash → land on the booking detail
4. Log out → log in as the **owner** → dashboard stats → the new booking appears → **Confirm** it
5. Show the **notification bell** update, and the app at mobile width

> Rehearse this until it takes two minutes. Know which tab everything is in.

### Common viva questions — be ready

**Architecture**
- Walk me through what happens when a user clicks "Book".
- Why separate the frontend and backend instead of one program?
- What does your REST API return — and why the same `{ data: ... }` shape everywhere?

**Authentication & security**
- How are passwords stored? *(bcrypt hashing — and why a hash cannot be reversed.)*
- What is a **JWT**? What is inside it? Where do you store it?
- How does the server know who is calling? *(The `Authorization: Bearer` header and `requireAuth`.)*
- How do you stop a guest opening an owner page? *(Be honest: the frontend guard is for UX, `requireAuth` + `requireRole` on the server is the real security. **This exact point is a favourite question.**)*
- What happens if someone opens another user's booking URL? *(404 — we do not confirm it exists.)*

**Database**
- Why MongoDB and not MySQL?
- What is **Mongoose**? What is a schema?
- How are your collections related? *(Booking references Room and User by ObjectId.)*
- How do you stop two people booking the same room for the same dates?

**Frontend**
- What is a component? What are props and state?
- What does **React Query** do that `useState` + `useEffect` would not?
- Why **TypeScript** instead of plain JavaScript?
- How does form validation work? *(React Hook Form + Zod.)*

**Payments & files**
- How does the eSewa integration work? How do you know a payment is genuine? *(The signature, and verifying server-to-server rather than trusting the browser's redirect.)*
- Where do uploaded images go, and how do you limit size and type? *(Multer.)*

**General**
- Which part was the **most challenging**, and how did you solve it?
- Which part did **you** write? *(For group projects — your commits are the answer.)*
- What would you do differently if you started again?

> **"I don't know, but I would find out by…" is a good answer.** Bluffing is not — examiners ask follow-ups. Never claim a feature you did not build; a demo that matches your slides exactly is worth more than an impressive-sounding list.

---

## Making the slides — tools & tips

**Tools (any one is fine):**
- **Google Slides** (free, works anywhere) — recommended
- **Microsoft PowerPoint**
- **Canva** — ready-made templates ([canva.com](https://www.canva.com))
- **Gamma** — generates slides from an outline ([gamma.app](https://gamma.app))

**Design tips:**
- **One idea per slide.** Big text, few words. Max ~6 lines.
- Consistent theme: 2–3 colours, one font, the same title style throughout.
- Prefer **pictures, icons and diagrams** over walls of text.
- Readable sizes: **titles 28–36pt**, **body 18–24pt**.
- High contrast. Number your slides.
- **Never paste code on a slide.** A screenshot of the running app always beats a screenshot of an editor. Keep code for the viva, where you can open the file.
- Free assets: [Unsplash](https://unsplash.com) for photos, [Flaticon](https://www.flaticon.com) for icons.

---

## Final checklist (the night before)

**Slides**
- [ ] Exactly **10 slides**, in the format order.
- [ ] Cover slide has **name, roll no., programme, college, supervisor, date**.
- [ ] Block diagram shows **all three tiers** and the arrows are labelled.
- [ ] Packages list matches your real **`package.json`** files.
- [ ] **Screenshots saved on your laptop**, not fetched live.

**App**
- [ ] Live URL opens; backend **woken up** if on a free tier.
- [ ] Both halves also run **locally** as a backup.
- [ ] **Guest and owner test accounts** exist, and you know the passwords.
- [ ] Database has **real-looking seed data** with photos.
- [ ] Demo route rehearsed — **2 minutes**.

**You**
- [ ] Rehearsed **once out loud**; it fits in ~10 minutes.
- [ ] You can answer the **top five** viva questions above.
- [ ] (Groups) You both know who speaks to which slide, and who built what.
- [ ] Laptop charged; charger and an **HDMI/USB-C adapter** packed.
- [ ] Arrive **15 minutes early**.

---

**You built a complete, working full-stack application — frontend, backend, database, payments and deployment. That is a genuinely substantial piece of work. Be proud and speak with confidence. Good luck! 🎓**

— *React & Node.js Course, Triton College · Instructor: Er. Prabin Karki*
