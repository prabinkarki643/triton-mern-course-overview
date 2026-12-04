# Building a Professional LinkedIn Profile (Fresher Developer)

> For students finishing this course and looking for a **first developer job**.
> Every example is written for someone with no paid experience yet — because
> that is the actual situation, and pretending otherwise is what makes most
> fresher profiles unconvincing.

**Set expectations honestly.** LinkedIn does not get you hired. It gets you
**found**, and it decides whether someone who found you keeps reading. Your
projects and how you talk about them do the hiring. Treat this as a two-hour
job you do once and tidy monthly — not a daily habit.

**Related files:** [interview/react-and-web-interview-questions.md](react-and-web-interview-questions.md) ·
[interview/nodejs-interview-questions.md](nodejs-interview-questions.md) ·
[Lesson 30 — build your portfolio site](../lessons/30-developer-portfolio.md)

---

## 1. What Actually Matters (in order)

Most "optimise your LinkedIn" advice is a checklist of 40 items. Ignore it. For a fresher developer these seven do nearly all the work:

| # | Thing | Why it matters |
|---|---|---|
| 1 | **Headline** | Shown in every search result, every comment, every message. The most-read line you own |
| 2 | **Photo** | Profiles with one get far more engagement. Without one you read as abandoned |
| 3 | **Featured link to a live project** | The one thing most freshers do not have. Enormous advantage |
| 4 | **About** | Where a human decides whether to reply |
| 5 | **Projects with real detail** | Your substitute for work experience |
| 6 | **Skills** | How recruiters' filters find you at all |
| 7 | **Custom URL** | Costs 30 seconds; makes your CV look deliberate |

Do these seven properly and you are ahead of most graduates in your batch. Everything after is polish.

---

## 2. Photo and Banner

**Photo**
- Head and shoulders, your face taking roughly 60% of the frame
- Plain, uncluttered background — a wall is perfect
- Decent light, preferably daylight facing a window
- Look at the camera. A small smile reads as approachable
- A recent phone photo is completely fine. This is not a studio portrait

Avoid: group photos cropped to your head, sunglasses, heavy filters, a wedding photo, the default grey avatar.

**Banner** (the wide image behind your photo)
The default blue is forgettable. A plain dark banner with your stack written on it, or a simple abstract image, already signals effort. Free sources: Unsplash, or make one in Canva in five minutes. Keep text well away from the edges — it crops differently on mobile.

---

## 3. Headline — Your Highest-Value Field

The default is your most recent education, e.g. *"Student at Triton College"*. That tells a recruiter nothing except that you are not working yet.

**Write what you do and what you build with.** You have 220 characters.

❌ **Weak**
```
Student at Triton College
BCA Student | Seeking Opportunities | Hardworking and Passionate
Aspiring Developer | Web Enthusiast | Quick Learner
```

✅ **Strong**
```
Full-Stack Developer (MERN) | React · Node.js · MongoDB | BCA Student at Triton College
```
```
Junior Full-Stack Developer | React, TypeScript, Express, MongoDB | Building booking platforms
```
```
Frontend Developer | React · TypeScript · Tailwind | Open to junior roles in Kathmandu
```

**The rules:**
- **Name the technologies.** Recruiters search "React", not "passionate"
- Drop "aspiring", "enthusiast", "hardworking", "quick learner" — every profile says these, so they carry no information
- Never "ninja", "rockstar", "guru"
- "Student" is fine **alongside** your stack, not instead of it
- Mention your city if you want local work

> **Why the technologies matter so much:** recruiters search by keyword. If "React" does not appear in your headline, skills or About, their search will not return you — however good you are.

---

## 4. Custom URL

Default: `linkedin.com/in/ram-bahadur-8a7f3d921`
Yours: `linkedin.com/in/rambahadur`

**Edit public profile & URL** → top right → edit. Thirty seconds, and it is what goes on your CV, your portfolio footer ([lesson 30](../lessons/30-developer-portfolio.md) puts it in `siteConfig.socials`) and your email signature.

---

## 5. About — Where a Human Decides

Five short paragraphs maximum. Write in **first person**. Only the first two lines show before "see more", so put something real there.

**A formula that works for a fresher:**
1. Who you are and what you build
2. What you have actually built — with a link
3. Your stack, specifically
4. What you are looking for
5. How to reach you

**Worked example — adapt, do not copy:**

```
I am a final-year BCA student at Triton College who builds full-stack web
applications with React and Node.js.

Most recently I built BookMyRoom, a room booking platform where guests
search and book rooms and owners manage listings and bookings from a
dashboard. It handles authentication, image uploads, online payments
through eSewa, and prevents double-booking by checking date overlaps on
the server. Live: https://bookmyroom-demo.vercel.app
Code: https://github.com/yourname/bookmyroom

Day to day I work with React, TypeScript, Tailwind CSS, React Query and
React Hook Form on the frontend, and Express, MongoDB and Mongoose on the
backend. I am comfortable designing REST APIs, working with JWT
authentication, and deploying to Vercel and Render.

I am looking for a junior or intern full-stack role in Kathmandu or
remote, where I can learn from code review and ship real features.

Reach me at yourname@example.com.
```

**Why this works:** it is specific, it is verifiable, and it names technologies a search will match. Compare with the usual version — *"I am a passionate and hardworking developer eager to learn new technologies and contribute to a dynamic organisation"* — which says nothing a recruiter can act on.

---

## 6. Featured — Your Biggest Advantage

The **Featured** section pins links and images near the top of your profile. Most freshers leave it empty. Fill it and you immediately look different.

Pin, in this order:
1. **Your live deployed project** — the actual working URL
2. **Your portfolio site** (lesson 30)
3. **Your GitHub profile**
4. A certificate, only if it is meaningful

> **One deployed, working link is worth more than any adjective in your headline.** It is the difference between claiming you can build things and demonstrating it. Check it actually loads before you pin it, and again every month. If it is hosted on a free tier that sleeps when idle, open it a minute before any interview so it is awake.

---

## 7. Experience — When You Have None

Do not fabricate. Do not invent a company. It unravels in the first interview and that is a much worse outcome than a short profile.

**What legitimately goes here:**
- Internships, even unpaid, even two weeks
- Freelance work — *"Freelance Web Developer · Self-employed"* is honest if you were genuinely paid
- Part-time or campus technical work (lab assistant, IT support, college website)
- Volunteer technical work for a club, NGO or local business

**What does not:** your college coursework dressed up as a job.

Write each entry as **what you did and what changed**, not duties:

❌ *"Worked on frontend development using React."*
✅ *"Built the booking flow for a room rental site in React and TypeScript — date selection, server-side availability checks and eSewa payment. Cut the booking journey from five screens to two."*

**If you have nothing at all:** leave Experience empty and make **Projects** excellent. An empty Experience section with three strong projects reads far better than a padded one.

---

## 8. Projects — Your Substitute for Experience

Add each real project separately. Two or three good ones beat six thin ones.

**For each project include:**
- A clear name — "BookMyRoom — Room Booking Platform", not "Final Year Project"
- **Live URL** and **GitHub URL**
- 3–5 lines: what it does, your stack, one hard thing you solved
- Your role, honestly — if it was a two-person group project, say so

**Worked example:**

```
BookMyRoom — Room Booking Platform
Live: https://bookmyroom-demo.vercel.app · Code: https://github.com/you/bookmyroom

A full-stack booking application with two user roles. Guests search rooms
with filters and pagination, book dates and pay through eSewa or on
arrival. Owners manage listings, upload photos and confirm bookings from
a dashboard with revenue statistics.

Built with React, TypeScript, Tailwind and React Query on the frontend;
Express, MongoDB and Mongoose on the backend. Authentication uses JWT
with bcrypt-hashed passwords.

The interesting problem was preventing double-booking: two overlapping
requests must not both succeed, so availability is checked on the server
inside the same operation that writes the booking, and the loser gets a
409 rather than a silent conflict.

Group project with one partner — I built the backend API and the owner
dashboard.
```

That last paragraph is the one most students leave out, and it is the one an interviewer will ask about. **Naming a hard problem is what makes you sound like a developer rather than someone who followed a tutorial.**

---

## 9. Skills

**Add 15–25, not 50.** A list containing React, Node.js, MS Word, Photoshop, Leadership and Teamwork dilutes the signal.

Pin your **top three** — they show first. For this course that is usually **React · Node.js · MongoDB** or **React · TypeScript · Express**.

Group what you add:
- **Languages:** JavaScript, TypeScript, HTML, CSS
- **Frontend:** React, React Router, React Query, Tailwind CSS, React Hook Form
- **Backend:** Node.js, Express, REST APIs, JWT
- **Database:** MongoDB, Mongoose
- **Tools:** Git, GitHub, Postman, VS Code, Vercel, Render

Only list what you would be comfortable being asked about. If "Docker" is on your profile, expect a Docker question.

**Endorsements** matter far less than people think — ask a few classmates to endorse your top three and move on.

---

## 10. Education, Certifications, Languages

**Education** — degree, college, years. Add relevant coursework or your final-year project title if it is substantial.

**Certifications** — only genuine ones with a verifiable link. Three real certificates beat fifteen auto-generated ones; a long list of low-value certificates actively reads as padding.

**Languages** — Nepali (native), English (professional working proficiency), Hindi if applicable. Genuinely useful for both local and remote roles.

---

## 11. Open To Work

Turn on **Open to work** → *Job titles:* Junior Software Developer, Frontend Developer, Full Stack Developer, Software Engineer Intern. *Location:* your city plus Remote.

**Two visibility options:**
- **Recruiters only** — discreet, no green banner
- **All LinkedIn members** — adds the green `#OpenToWork` photo frame

For a student with no job to protect, **the green frame is fine** and does get you found. The "it looks desperate" advice is aimed at senior people quietly leaving a role. It does not apply to you.

---

## 12. Connecting and Messaging

**Connect with:** classmates, seniors a year or two ahead, your teachers, speakers from events you attended, and developers at companies you would like to join.

**Always add a note.** A blank request from a stranger is usually ignored.

```
Hi Sujan — I am a final-year BCA student at Triton College working with
React and Node. I saw you work on the frontend team at [Company]. I have
just finished a full-stack booking app and would like to follow what you
share. Thanks for connecting.
```

**Asking about a role** — be specific, be brief, make it easy to say yes:

```
Hi Anjali — I noticed [Company] is hiring a junior frontend developer. I
have just finished a MERN booking platform (live demo:
https://bookmyroom-demo.vercel.app, code on my GitHub) and I am applying.

If you have five minutes, is there anything you would suggest I
strengthen before I do? Either way, thank you for your time.
```

**Why that works:** it asks for advice, not a favour; it shows evidence up front; and it is short enough to answer from a phone.

**Do not:** send "hi" and wait, send the same paragraph to 200 people, or ask a stranger for a referral in the first message.

---

## 13. Posting — Worth It?

Optional. Nobody is hired for posting. But it does keep your name visible, and one good post a month is plenty.

Things worth posting as a student:
- "I built X — here is what it does and what I learned" with a screenshot and a link
- A bug that took you a day and how you found it
- A short write-up of something you understood properly for the first time

Skip motivational quotes, "Day 37 of #100DaysOfCode" with no content, and reposting other people's work with "Great insight!".

**Engaging thoughtfully on other people's posts costs less and works nearly as well** as posting your own.

---

## 14. Common Mistakes

| Mistake | Fix |
|---|---|
| Headline is just "Student at …" | Add your stack |
| No photo | Take one against a wall today |
| About full of "passionate, hardworking, dynamic" | Replace with what you built and the link |
| 50 skills including MS Office | Cut to 20 technical ones |
| Projects listed with no links | Add live URL and GitHub |
| Claiming a technology you cannot discuss | Remove it |
| Profile says React, CV says Angular | Make them match |
| Live link is broken | Check it monthly |
| Default URL with random digits | Set a custom one |
| Typos and inconsistent capitals | Read it aloud once |

> **The CV, GitHub, portfolio and LinkedIn must tell the same story.** A recruiter who finds a contradiction stops reading. Keep one list of projects and update all four together.

---

## 15. Two-Hour Setup Checklist

**First 20 minutes — the essentials**
- [ ] Photo uploaded
- [ ] Headline rewritten with your stack
- [ ] Custom URL set
- [ ] Location and contact email added

**Next 40 minutes — the substance**
- [ ] About written using the five-part formula
- [ ] Two or three projects added, each with live + GitHub links
- [ ] Skills trimmed to ~20, top three pinned
- [ ] Education filled in

**Last hour — the polish**
- [ ] Featured section with your live project pinned first
- [ ] Banner image replaced
- [ ] Open to work switched on with job titles
- [ ] Experience added if you genuinely have any
- [ ] Read the whole profile aloud and fix what sounds untrue or awkward

**Monthly, 10 minutes**
- [ ] Live demo links still load
- [ ] New project added
- [ ] Headline still accurate

---

## 16. One Last Thing

A polished profile describing projects you cannot explain is worse than a plain one describing projects you can. Every line on your profile is something you may be asked about in an interview — so write it knowing you will have to defend it.

Build real things, deploy them, describe them honestly, and make them easy to find. That is the whole strategy.

— *React & Node.js Course, Triton College · Instructor: Er. Prabin Karki*
