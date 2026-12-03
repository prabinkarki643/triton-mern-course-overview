# Project Lesson 05: Deployment (Vercel + Render)

## What You Will Learn
- Why your project needs **two** deployments, not one, and which half goes where
- Getting MongoDB Atlas to accept connections from a server that has no fixed IP address
- Deploying the Express backend to **Render**, building with `tsc` rather than running `tsx`
- Deploying the Next.js frontend to **Vercel**, from a subfolder of the same repository
- The chicken-and-egg problem: each half needs the other's URL before it can work
- The four free-tier limits that will make you think your code is broken when it is not
- Why `NEXT_PUBLIC_` variables ignore the value you just typed into the dashboard
- Getting eSewa's callbacks to work for the first time
- A test plan for the deployed application, and what to check before your defence

**Why this lesson matters for your marks.** "It works on my machine" is not a submission. Your examiner will open a URL. If that URL shows a white screen, a CORS error in the console, or a login that silently fails, it does not matter how good the code is — they cannot see it. A deployed, working link is the single highest-value thing you can hand in, and it takes an afternoon.

---

## 5.1 What "deployed" actually means here

Up to now you have run two commands in two terminals, and both halves talked to each other over `localhost`. Nothing outside your laptop could reach either of them.

Deployment replaces each `localhost` with a public address:

| | Development | Production |
|---|---|---|
| Frontend | `http://localhost:3000` | `https://your-project.vercel.app` |
| Backend | `http://localhost:4001` | `https://your-project-api.onrender.com` |
| Database | Atlas (already remote) | Atlas (the same, or a second cluster) |

**Your database is already deployed.** You have been talking to MongoDB Atlas over the internet since project lesson 01.2. That half is done.

### Why two different platforms

| | Hosts | Why |
|---|---|---|
| **Vercel** | The Next.js app | Vercel builds Next.js. Server Components, the App Router and `next build` are all first-class, because Vercel makes Next.js |
| **Render** | The Express API | A long-running Node process that listens on a port, which is exactly what Render runs |

You could host both on one platform. You should not, for this project: Next.js on anything other than Vercel means configuring the build yourself, and a long-running Express server does not fit Vercel's model without rewriting it.

### One repository, two deployments

Your repository looks like this:

```
your-project/
├── backend/      <- Render deploys THIS folder
└── webapp/       <- Vercel deploys THIS folder
```

Both platforms let you point at a **subfolder** of a repository. You do not need to split the repository in two, and you should not. One repository, one history, two services watching it.

---

## 5.2 Before you deploy: the five-minute checklist

Work through this first. Every item is something that silently breaks a deployment.

### 1. Nothing is hard-coded

Search your backend for anything that should come from the environment:

```bash
cd backend
grep -rn "localhost" src/
```

The only hits should be **fallbacks**, like this:

```ts
const PORT: number = Number(process.env.PORT) || 4001;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
```

That pattern is correct: the real value comes from the environment, and the `||` is only there so the project still runs on your laptop without a `.env`.

> **Render sets `PORT` for you.** It picks the port and passes it in. If you ignore `process.env.PORT` and listen on 4001 regardless, Render will wait, find nothing on the port it expects, and fail the deploy with "no open ports detected".

### 2. The build scripts are right

Your `backend/package.json` already has what you need:

```json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "start": "tsx src/index.ts",
    "build": "tsc",
    "serve": "node dist/index.js",
    "typecheck": "tsc --noEmit"
  }
}
```

**In production you run `build` then `serve`, not `dev` or `start`.**

`tsx` compiles TypeScript on the fly, every time the process starts. That is wonderful while you are developing and wasteful on a server: it costs memory and start-up time you do not have on a free plan. `tsc` compiles once at build time, and `node dist/index.js` runs plain JavaScript.

Check it works locally before you rely on it:

```bash
cd backend
npm run build          # should create dist/ with .js files
npm run serve          # should start exactly like npm run dev
```

If `npm run build` fails, fix it now. Render will fail in the same place, but with a worse error message.

### 3. `.gitignore` is doing its job

```bash
# from your project root
git status --porcelain --untracked-files=all | grep -E "\.env$|node_modules|\.next"
```

That should print **nothing**. If it prints a `.env`, stop and fix `.gitignore` before you go any further — see project lesson 03 §3.5.

### 4. `.env.example` is complete

Your `.env.example` is the list you will work from when filling in the hosting dashboard. If a variable is missing from it, you will forget to set it, and you will spend an hour on an error that says `undefined`.

```bash
# every variable your code reads
grep -rho "process\.env\.[A-Z_]*" backend/src/ | sort -u
```

Compare that list against `backend/.env.example`. They should match.

### 5. Pin your Node version

Render's default Node version changes over time. A project that built in March can fail in October because the default moved under it. Pin it:

```json
// backend/package.json
{
  "engines": {
    "node": ">=20.0.0 <23.0.0"
  }
}
```

Always include an **upper** bound. `">=20"` on its own means "any future version", which is how you get a build that breaks for no reason you changed.

---

## 5.3 Atlas: letting a server with no fixed address connect

Your Atlas cluster currently allows connections from your laptop's IP address, because that is what you set in project lesson 01.2.

Render's servers do not have one fixed IP address. They have many, and they change.

**Atlas → Network Access → Add IP Address → Allow access from anywhere (`0.0.0.0/0`)**

### "Isn't that insanely insecure?"

It is a fair question and your examiner may well ask it. The honest answer:

`0.0.0.0/0` opens the **network** to anyone, but it does not open the **database**. A connection still has to present the username and password in your connection string. The IP allow-list is a second layer, not the only one.

What this means in practice:
- Your Atlas password is now the only thing between the internet and your data. It must be long and random. Not `password123`, not your project name
- Never commit the connection string. It is in `.env`, which is in `.gitignore`
- If you ever paste the connection string into a chat, a screenshot or a slide, **change the password afterwards**

A production system at a company would use a fixed outbound IP or a private network. For a student project on a free plan, `0.0.0.0/0` plus a strong password is the normal, accepted trade-off — and being able to explain exactly that trade-off is worth more marks than avoiding it.

### Consider a second database

Your development database is full of test rubbish: users called "aaa", bookings for the year 3000, half-finished records from when you were debugging.

In your connection string, the database name sits after the host:

```
mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/yourproject-dev?appName=Cluster0
mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/yourproject-prod?appName=Cluster0
                                                   ^^^^^^^^^^^^^^^^
```

Change that one word and you have a clean database on the same free cluster. Use `-prod` in Render, keep `-dev` on your laptop, and your demo is not full of test data.

---

## 5.4 Deploying the backend to Render

The backend goes first. The frontend needs the backend's URL, so there is no choice about the order.

### Step 1: Push everything

```bash
git add .
git commit -m "Prepare backend for deployment"
git push
```

Render deploys what is on GitHub, not what is on your laptop. This catches people out every single time.

### Step 2: Create the service

1. Sign up at **render.com** with your GitHub account
2. **New → Web Service**
3. Connect your repository (grant access to the private repo when GitHub asks)

### Step 3: The settings that matter

| Setting | Value | Why |
|---|---|---|
| **Name** | `yourproject-api` | Becomes `https://yourproject-api.onrender.com` |
| **Region** | Singapore, or whichever is nearest | Closest to Nepal of the usual choices |
| **Root Directory** | `backend` | **The one everybody forgets.** Without it, Render looks for `package.json` at the repository root, finds nothing, and fails |
| **Runtime** | Node | |
| **Build Command** | `npm install && npm run build` | Installs dependencies, then compiles TypeScript to `dist/` |
| **Start Command** | `npm run serve` | Runs the compiled JavaScript. **Not** `npm run dev` |
| **Instance Type** | Free | |

### Step 4: Environment variables

**Environment → Add Environment Variable**, one row per line of your `.env`. Open `backend/.env.example` and work down it.

| Key | Value |
|---|---|
| `MONGODB_URI` | Your Atlas string, pointing at the `-prod` database |
| `JWT_SECRET` | A **new** long random string — see below |
| `CLIENT_URL` | Leave as `http://localhost:3000` for now. You will come back to this in §5.6 |
| `SMTP_HOST` | `sandbox.smtp.mailtrap.io` |
| `SMTP_PORT` | **`2525`** — not 587. See §5.7 |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | From your Mailtrap inbox |
| `SMTP_DEFAULT_FROM` | `no-reply@yourproject.example` |

Do **not** set `PORT`. Render provides it.

#### Generate a real JWT secret

Do not reuse your development secret, and do not type something memorable. Anyone who guesses it can forge a token for any account:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste that output. It is 96 characters of hex and nobody is guessing it.

### Step 5: Deploy, and read the log

Click **Create Web Service**. The build log scrolls past. You are waiting for:

```
==> Running build command 'npm install && npm run build'...
==> Build successful
==> Running 'npm run serve'
MongoDB connected successfully
Server running on port 10000
==> Your service is live
```

Then check it from your own terminal:

```bash
curl https://yourproject-api.onrender.com/api/health
# {"status":"ok","message":"API is running"}
```

If you get that JSON back, your API is on the internet. Half the job is done.

> **A note on `dns.setServers`.** Your `index.ts` points Node at Google's DNS servers, because some college and office networks cannot resolve the SRV records an Atlas `mongodb+srv://` string needs. On Render it is harmless. If you ever see `querySrv ENOTFOUND` in the Render logs, that line is the first thing to try removing — Render's own DNS is fine, and the override is only there for your campus wifi.

---

## 5.5 Deploying the frontend to Vercel

### Step 1: Import the project

1. Sign up at **vercel.com** with GitHub
2. **Add New → Project**
3. Import the same repository

### Step 2: The settings that matter

| Setting | Value |
|---|---|
| **Framework Preset** | Next.js (detected automatically) |
| **Root Directory** | `webapp` ← **click Edit and set this** |
| Build / Output / Install commands | Leave them alone |

Root Directory is the same trap as on Render. Your `package.json` is in `webapp/`, not at the repository root.

### Step 3: Environment variables

Just one, for now:

| Key | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://yourproject-api.onrender.com/api` |

**The trailing `/api` matters.** Your routes are mounted at `/api/...` on the backend, and your services call `api.get("/auth/me")`. Miss it and every single request 404s.

If your project needs to know **its own** public URL — for a QR code target, a share link, an email — think before adding a second variable. There are two cases, and the first is more common than people expect.

**The URL points back at the same app, and the code runs in the browser.** Use `window.location.origin` and add no variable at all. The origin the visitor is already on is by definition the right one — on localhost, on a LAN address, or on your deployed domain — so it cannot drift. The bus-ticket project's e-ticket QR does exactly this:

```tsx
const verifyUrl = `${window.location.origin}/tickets/${booking.ticketRef}`;
```

`window` does not exist during the server render, so this belongs in a client component behind a mount guard — render a same-size placeholder until then, or the layout jumps.

**The URL must be known on the server**, where there is no `window` — an email body built by the backend, or Open Graph metadata. Only then is a variable the right tool, and **mind the name**: a value only the server reads does *not* take the `NEXT_PUBLIC_` prefix. That prefix means "ship this to the browser", so using it here would publish a value nothing in the browser needs.

In practice you probably already have it. Your backend got `CLIENT_URL` in §5.6, so an email it sends can build links from that:

```ts
const link = `${process.env.CLIENT_URL}/bookings/${booking._id}`;
```

If a **server component** in the Next.js app needs it too, add a plain `APP_URL` (no prefix) on Vercel and read it with `process.env.APP_URL`. You do not know the URL until the first deploy, so deploy once, read what Vercel gives you, set it, then **redeploy** — for the reason in §5.7.

> Why prefer the origin where you can: a `NEXT_PUBLIC_` value is baked in at build time (§5.7). Forget to update it on deploy and every printed ticket carries a QR pointing at `http://localhost:3003` — unscannable, and nothing warns you. `window.location.origin` has no such failure mode.

### Step 4: Deploy

Click **Deploy**. A minute or two later you have a URL.

**No code changes were needed.** Your `services/api.ts` already reads `process.env.NEXT_PUBLIC_API_URL`:

```ts
export const API_URL: string =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001/api";
```

In development the fallback applies. In production Vercel supplies the real value. That one line is why deployment is a configuration job and not a rewrite — and it is worth saying so in your defence.

---

## 5.6 The chicken and the egg

Open your Vercel URL now and try to log in. It will fail, and the browser console will say something like:

```
Access to XMLHttpRequest at 'https://yourproject-api.onrender.com/api/auth/login'
from origin 'https://your-project.vercel.app' has been blocked by CORS policy
```

This is correct behaviour. Your backend is still configured to trust `http://localhost:3000`:

```ts
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
```

A browser will not let one origin call another unless the second one says it is allowed. Right now the backend has never heard of your Vercel domain.

### The fix, and the order

Each half needs the other's URL, and neither exists until it is deployed. So you go round once:

1. **Deploy the backend** → you now have the Render URL
2. **Deploy the frontend** with `NEXT_PUBLIC_API_URL` set to that Render URL → you now have the Vercel URL
3. **Go back to Render** → set `CLIENT_URL` to the Vercel URL → Render redeploys automatically
4. Now both halves know about each other

Step 3 in full: **Render → your service → Environment → `CLIENT_URL` → `https://your-project.vercel.app`**

No trailing slash. `https://your-project.vercel.app/` with a slash will not match the browser's `Origin` header, and CORS will still fail — with an identical error message, which is a miserable hour to spend.

### Preview deployments will fail CORS, and that is expected

Every branch you push gets its own Vercel URL, like `your-project-git-feature-xyz.vercel.app`. None of those match `CLIENT_URL`, so every preview deployment fails to reach the API.

Three honest options:

| Option | What you do | Trade-off |
|---|---|---|
| **Ignore it** | Test on production only | Fine for a student project. Recommended |
| **Allow a list** | `origin: [process.env.CLIENT_URL, "https://preview-url.vercel.app"]` | Works, but you edit it for every branch |
| **Allow the pattern** | A function that accepts any `*.vercel.app` origin | Convenient; also lets anybody's Vercel app call your API. Do not ship this |

Pick the first one and be able to explain why the third is a bad idea.

---

## 5.7 Four things that will make you think your code is broken

These are not bugs. Every one of them has cost somebody an evening.

### 1. The first request takes a minute

> Render **spins down** a Free web service that goes 15 minutes without receiving any inbound traffic. Spinning back up "takes about one minute."

So: you deploy, you test, it works. You come back after dinner, open the site, and it hangs. You assume you broke it.

You did not. The server was asleep and is getting up.

What to do about it:
- **Before your defence, open the API URL a minute before you start.** Wake it up. Do not do this live in front of an examiner
- You can add a loading state that says "waking the server, this takes a moment" so a cold start looks deliberate rather than broken
- Do not "solve" it with a cron job that pings your own service every ten minutes. It burns your free instance hours — you get **750 per month**, and a 31-day month is 744 hours, so a service that never sleeps uses nearly all of them. Run out and Render suspends the service until next month

### 2. Uploaded files vanish

This is the one that really hurts, and you need to know about it before your demo rather than during it.

Render's free tier has an **ephemeral filesystem**. The docs are blunt: local changes such as "uploaded images" are

> "lost every time the service redeploys, restarts, or spins down."

And separately: "Render might restart a Free web service at any time."

So if your project uses multer to save images into `backend/uploads/`, those images are gone after the next deploy, the next restart, or the next fifteen quiet minutes. The database still holds the filename. The file behind it does not exist. Your app shows broken images.

**Free web services cannot attach a persistent disk.** That is not a setting you have missed; it is not offered on the free plan.

Three real options:

| Option | How | Honest assessment |
|---|---|---|
| **Accept it, re-upload before the demo** | Change nothing. Upload your images an hour before you present | Free, and genuinely fine for a defence. Risky if the service restarts mid-demo |
| **Object storage** | Cloudinary's free tier, or AWS S3. Multer writes to the service instead of the disk, and the database stores a full URL | The correct answer. Costs you an afternoon of rework |
| **Paid Render plan + disk** | The cheapest paid compute plan is **$7/month**, with disks at **$0.25/GB per month** on top | Works, costs money, and attaching a disk disables zero-downtime deploys |

For a student project, option 1 with a sentence in your README is defensible. What is *not* defensible is not knowing — if your examiner asks "what happens to these photos when the server restarts?" the answer "I don't know" is much worse than "they are lost, here is why, and here is what I would do about it in production."

### 3. OTP emails stop working

Render **blocks outbound traffic on ports 25, 465 and 587**.

Port 587 is the one in your `.env`. It is Mailtrap's default and it worked perfectly on your laptop. On Render, every attempt to send an OTP will hang and then time out, and your forgot-password flow will quietly fail.

**The fix is one line in your Render environment:**

```bash
SMTP_PORT=2525
```

Port 2525 is Mailtrap's documented alternative, offered precisely "for environments where 587 is blocked", which Mailtrap notes is "common with cloud providers". Nothing else changes — same host, same username, same password.

### 4. Changing `NEXT_PUBLIC_API_URL` appears to do nothing

You notice the API URL is wrong. You fix it in Vercel's dashboard. You reload. It is still wrong. You reload harder. Still wrong.

**`NEXT_PUBLIC_` variables are baked into the JavaScript at build time, not read at runtime.**

That is what the prefix means. The value is inlined into the bundle during `next build`, because the browser has no way to read a server's environment variables. Changing the dashboard value changes what the *next* build will use. It cannot reach into a bundle that has already shipped.

**Vercel → Deployments → the latest one → ⋯ → Redeploy.**

The same rule explains the other half of the prefix: anything named `NEXT_PUBLIC_` is **visible to anyone** who opens DevTools. Never put a secret behind it. API keys, database strings and your JWT secret belong in the backend's environment, where the browser cannot reach them.

---

## 5.8 Cookies, HTTPS, and why this all still works

Worth understanding, because it looks like it should break and does not.

Your token lives in a cookie set by `js-cookie`:

```ts
Cookies.set(TOKEN_KEY, token, {
  expires: 7,
  path: "/",
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
});
```

Two things change in production, and both work out:

**`secure: true` kicks in.** A `secure` cookie is only sent over HTTPS. Vercel serves HTTPS by default, so the cookie is stored and sent normally. This is also why `secure` is tied to `NODE_ENV` rather than hard-coded — on `localhost`, which is plain HTTP, a `secure` cookie is silently discarded, and you would be stuck in a login loop with no error message.

**The frontend and backend are now on different domains** — and this does not matter, because the cookie never travels to the backend. Read the flow again:

1. `lib/auth.ts` sets the cookie on the **Vercel** domain
2. The axios interceptor **reads** it and sends `Authorization: Bearer <token>`
3. The backend only ever sees that header

So there is no cross-site cookie. The server-side route guards in `(protected)/layout.tsx` read the cookie with `cookies()` from `next/headers` — that code runs on Vercel, on the same domain that set it, so it works exactly as it did locally.

**This is a very good viva question to be ready for.** "Your frontend and API are on different domains — how does authentication survive that?" The answer is above, and it demonstrates you understand what you built.

---

## 5.9 Payments actually work now

If your project integrates eSewa, you may have noticed its sandbox never completed a payment on your laptop. That was not your code.

eSewa validates the `success_url` and `failure_url` you send it, and it **rejects `http://localhost`** — you get dropped on eSewa's home page instead of the login form.

Now that your backend has a public HTTPS address, set it:

```bash
# Render → Environment
SERVER_BASE_URL=https://yourproject-api.onrender.com
```

and your callbacks resolve for the first time. Run one end-to-end sandbox payment and watch the booking flip to paid.

> **Mind the spin-down here.** A customer sits on eSewa's page for two minutes while they pay. If your free service went to sleep in the meantime, the callback hits a sleeping server, waits a minute for it to wake, and may time out. Wake the service before you demonstrate a payment.

---

## 5.10 Testing what you deployed

Do not assume. Walk it.

```bash
# 1. Is the API awake and connected to the database?
curl https://yourproject-api.onrender.com/api/health

# 2. Does a public endpoint return real data?
curl https://yourproject-api.onrender.com/api/<your-public-list-route>

# 3. Does registration work against the production database?
curl -X POST https://yourproject-api.onrender.com/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test User","email":"test@example.com","password":"secret123","phone":"9800000000"}'
```

Then in the browser, on the **Vercel** URL, with DevTools open on the Console and Network tabs:

- [ ] The home page renders, with images
- [ ] Register a new account → you land logged in
- [ ] Log out, log back in
- [ ] Reload a protected page → you stay logged in (the cookie survived)
- [ ] Open a protected URL in a private window → redirected to login
- [ ] Create something as the privileged role
- [ ] Upload an image → it displays
- [ ] **Redeploy the backend, then reload that image** → this is the §5.7 lesson, learned safely rather than during your defence
- [ ] Complete a booking end to end
- [ ] Forgot-password → the OTP email arrives in Mailtrap (this is the port 2525 check)
- [ ] The Console is free of red errors

Anything red in the Console is something your examiner will see too.

---

## 5.11 When things go wrong

| Symptom | Almost always |
|---|---|
| Build fails: "Could not read package.json" | **Root Directory** is not set. `backend` on Render, `webapp` on Vercel |
| Deploy fails: "no open ports detected" | You are not using `process.env.PORT`, or the start command is wrong |
| `Cannot find module 'dist/index.js'` | The build command is missing `npm run build`, so `tsc` never ran |
| CORS error in the console | `CLIENT_URL` on Render is not exactly your Vercel URL. Check for a trailing slash |
| Every request 404s | `NEXT_PUBLIC_API_URL` is missing the trailing `/api` |
| API calls still go to `localhost` | `NEXT_PUBLIC_` is baked at build time — **redeploy** (§5.7) |
| First request hangs for a minute | Free-tier spin-down. Not a bug (§5.7) |
| `MongoNetworkError` / connection timeout | Atlas Network Access is not set to `0.0.0.0/0` |
| Authentication failed to Atlas | The password in `MONGODB_URI` needs URL-encoding if it contains `@`, `:`, `/` or `#` |
| Images 404 after a deploy | Ephemeral filesystem. They are gone (§5.7) |
| OTP emails never arrive | `SMTP_PORT` is 587. Change it to 2525 (§5.7) |
| Logged out on every reload | `secure` cookie over plain HTTP, or your frontend is not on HTTPS |
| `querySrv ENOTFOUND` in Render logs | Try removing the `dns.setServers` line from `index.ts` |

**Read the logs.** Render → your service → **Logs** shows everything your server prints, live. Your `console.error("register error:", error)` lines end up there. That is why they exist.

---

## Practice Exercises

### Exercise 1: Deploy the backend
Get `/api/health` responding on a public `onrender.com` URL. Paste the `curl` output into your README.

### Exercise 2: Deploy the frontend
Get your Next.js app live on Vercel, pointing at the Render API. It is finished when you can register a new account through the deployed site.

### Exercise 3: Close the loop
Set `CLIENT_URL` on Render to your Vercel URL and confirm the CORS error disappears. Screenshot the console before and after — that pair of screenshots is good evidence for your report.

### Exercise 4: Break it deliberately
Change `NEXT_PUBLIC_API_URL` in Vercel to something wrong. Reload. Note that the site **still works**, because the old value is baked into the current build. Now redeploy and watch it break. Then fix it and redeploy again. You will never be confused by this again.

### Exercise 5: Prove the filesystem is ephemeral
Upload an image through the deployed app. Confirm it displays. Trigger a redeploy on Render. Reload the page. Write down what you see and one paragraph on what you would do about it in a real product.

### Exercise 6: Document it
Add a **Deployment** section to your README with both live URLs, which platform hosts which half, every environment variable each one needs (names only — never values), and the known limitations of the free tier. Your examiner will read this.

---

## Key Takeaways
1. **Two deployments**: Next.js → Vercel, Express → Render. Atlas was already deployed
2. **Set Root Directory** on both platforms — `backend` and `webapp`. It is the most common first failure
3. Production runs `npm run build` then `npm run serve` — compiled JavaScript, **not** `tsx`
4. Atlas needs `0.0.0.0/0` because Render has no fixed IP. Your password is then the only guard, so make it a real one
5. **Backend first**, then frontend, then come back and set `CLIENT_URL`. Each half needs the other's URL
6. `CLIENT_URL` must match the Vercel origin exactly — **no trailing slash**
7. `NEXT_PUBLIC_API_URL` must **end in `/api`**
8. `NEXT_PUBLIC_` variables are baked in at **build time**. Change one, and you must **redeploy**
9. Anything `NEXT_PUBLIC_` is readable by anyone. Secrets live in the backend's environment
10. Free services **sleep after 15 minutes** and take about a minute to wake. Wake yours before you present
11. Free services have an **ephemeral filesystem**. Uploads are lost on redeploy, restart or spin-down. Know this, and have an answer ready
12. Render **blocks ports 25, 465 and 587**. Mailtrap works on **2525**
13. Your cookie survives two domains because the token travels as a **`Bearer` header**, not as a cross-site cookie
14. eSewa callbacks only work once your backend has a public HTTPS URL
15. **Read the deploy logs.** The answer is almost always in them
