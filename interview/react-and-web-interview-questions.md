# Interview Questions — Web & React (Fresher / Junior)

> 40 questions with model answers, aimed at your **first developer job**.
> Every topic here is something this course actually taught, so you have
> built the thing you are being asked about — say so in the interview.

**How to use this file.** Do not memorise the answers word for word; an
interviewer can tell. Read the answer, close the file, and explain it out
loud in your own words. If you cannot, you do not know it yet.

**The single best habit:** finish every answer with an example from your own
project. *"...and that is how the room search filters work in my booking
app"* turns a textbook answer into evidence.

---

## A. Web Fundamentals

### 1. What is the difference between HTML, CSS and JavaScript?
HTML is the **structure** (headings, lists, forms), CSS is the **presentation** (colour, spacing, layout), JavaScript is the **behaviour** (what happens when you click). A page works with only HTML; CSS and JS make it usable and interactive.

### 2. What are semantic HTML elements, and why use them?
Elements that describe their meaning — `<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`, `<button>` — rather than a generic `<div>`. They matter for **accessibility** (screen readers announce a `<button>` as a button), **SEO**, and readability. A clickable `<div>` is not keyboard-focusable; a `<button>` is, for free.

### 3. Explain the CSS box model.
Every element is a box of four layers, inside out: **content → padding → border → margin**. Padding is inside the border, margin is outside it. `box-sizing: border-box` makes `width` include padding and border, which is almost always what you want — it is why Tailwind sets it globally.

### 4. Flexbox or Grid — when would you use each?
**Flexbox is one-dimensional** — a row *or* a column. Use it for a navbar, a button group, centring one thing. **Grid is two-dimensional** — rows *and* columns together. Use it for page layouts and card galleries. They combine happily: a grid of cards where each card uses flex inside.

### 5. What is CSS specificity?
The rule that decides which style wins when several target the same element. Roughly: **inline style > id > class > element**. If two rules have equal specificity, the one written later wins. Fighting specificity with `!important` is a sign the CSS needs restructuring.

### 6. How do you make a site responsive?
A `<meta name="viewport">` tag, fluid widths rather than fixed pixels, and **media queries** that change layout at breakpoints. Tailwind does this with prefixes — `class="flex-col md:flex-row"` is a column on mobile and a row from medium screens up. Design mobile-first: write the small-screen style, then add larger breakpoints.

### 7. localStorage, sessionStorage and cookies — what is the difference?
| | Lives until | Sent to server? |
|---|---|---|
| `localStorage` | You delete it | No |
| `sessionStorage` | Tab closes | No |
| Cookie | Its expiry date | **Yes**, on every request |

Cookies are the only one the server sees automatically, which is why auth tokens often live there. The other two are browser-only.

### 8. What happens when you type a URL and press Enter?
DNS turns the domain into an IP address, the browser opens a connection (TLS if HTTPS), sends an HTTP request, and the server responds with HTML. The browser parses that into the DOM, fetches CSS/JS/images it references, builds the render tree, and paints. You do not need every detail — showing you know it is **request → response → parse → render** is enough at this level.

### 9. What is the DOM?
The browser's in-memory tree representation of your HTML. JavaScript changes the page by changing the DOM, not by editing the HTML file. React keeps its own lightweight copy (the virtual DOM) and updates the real one only where they differ.

### 10. GET or POST — what is the difference?
`GET` **reads** and puts its parameters in the URL, so it can be bookmarked and cached, and must never change data. `POST` **sends a body** and is used to create something. Also `PUT`/`PATCH` to update and `DELETE` to remove. Never send a password in a `GET` — it would end up in the URL and in server logs.

---

## B. JavaScript

### 11. `var`, `let` or `const` — which and why?
Use `const` by default, `let` when the value must be reassigned, and **`var` never**. `var` is function-scoped and hoisted, which causes surprising bugs; `let` and `const` are block-scoped. Note `const` stops *reassignment*, not mutation — you can still `push` to a `const` array.

### 12. `==` or `===`?
`===` compares value **and type** with no conversion. `==` converts first, which is why `0 == "0"` is `true`. **Always use `===`** unless you deliberately want `== null` to catch both `null` and `undefined`.

### 13. How does an arrow function differ from a regular function?
Shorter syntax, and — the important part — an arrow function **does not have its own `this`**; it uses `this` from the surrounding scope. That is exactly what you want inside a React component or a `.map()` callback. It is also why a Mongoose schema method that needs `this` must be a regular function, not an arrow.

### 14. Explain `map`, `filter` and `reduce`.
All three return a **new** array and leave the original alone. `map` transforms each item (same length out), `filter` keeps items passing a test (shorter or equal), `reduce` collapses the array to one value.

```js
rooms.map(r => r.title)              // ["Deluxe", "Suite"]
rooms.filter(r => r.price < 5000)    // only cheap rooms
rooms.reduce((sum, r) => sum + r.price, 0)   // total
```

In React you will use `map` constantly, to turn an array of data into an array of JSX.

### 15. What is a Promise, and what does `async/await` do?
A Promise represents a value that is not ready yet — it is **pending**, then **fulfilled** or **rejected**. `async/await` is nicer syntax for the same thing: `await` pauses until the Promise settles, so asynchronous code reads top to bottom. Wrap it in `try/catch` to handle rejection.

```js
try {
  const { data } = await axios.get("/api/rooms");
} catch (error) {
  toast.error("Could not load rooms");
}
```

### 16. What is the event loop, in one minute?
JavaScript runs on a **single thread**, so it can only do one thing at a time. Slow work (network, timers) is handed to the browser or Node, and when it finishes, its callback is queued. The event loop takes callbacks off that queue and runs them once the current code has finished. That is why a long `for` loop freezes the page but an `await` does not.

### 17. Explain spread and rest.
Same `...` syntax, opposite directions. **Spread** unpacks: `{ ...user, name: "New" }` copies `user` then overrides `name` — the standard way to update state immutably. **Rest** collects: `function f(first, ...others)` gathers remaining arguments into an array.

### 18. What is destructuring?
Pulling values out of an object or array into variables:

```js
const { data, isLoading } = useRooms();
const [first, second] = myArray;
```

You already use it every time you call a React hook.

### 19. What is a closure?
A function that remembers the variables from where it was defined, even after that outer function has returned. It is how `useState` keeps a value between renders, and why a stale variable captured in an old closure is a classic React bug.

### 20. Why TypeScript rather than plain JavaScript?
It catches a whole class of mistakes **before you run the code** — a typo in a property name, passing a string where a number is expected, forgetting that a value might be `undefined`. It also gives real autocomplete. The cost is extra typing; the benefit is that refactoring a large project stops being frightening.

### 21. `interface` or `type` in TypeScript?
Largely interchangeable for describing object shapes. `interface` can be reopened and extended, so it suits public API shapes; `type` can also describe unions (`type Status = "pending" | "confirmed"`), which `interface` cannot. Pick one per codebase and be consistent.

### 22. What is the difference between `any` and `unknown`?
`any` switches type-checking **off** — you can do anything with it and TypeScript will not complain, which defeats the point. `unknown` says "I do not know this type yet", and forces you to check before using it. Prefer `unknown`; treat `any` as a last resort.

---

## C. React Core

### 23. What is React and why use it?
A library for building user interfaces out of **reusable components**, where you describe what the UI should look like for a given state and React works out the DOM updates. Without it you manually find elements and change them, which gets unmanageable fast.

### 24. What is a component?
A function that returns JSX. It takes input (props) and returns a piece of UI. Components compose: a `RoomCard` inside a `RoomList` inside a page. Keep them small and named for what they show.

### 25. What is JSX?
HTML-like syntax inside JavaScript that compiles to function calls. Differences from HTML to remember: `className` not `class`, `onClick` not `onclick`, every tag must close, and `{}` embeds a JavaScript expression.

### 26. Props vs state?
**Props** are passed *in* from a parent and are **read-only** inside the component. **State** is owned by the component and changes over time, and changing it triggers a re-render. Rule of thumb: if the component itself changes the value, it is state; otherwise it is a prop.

### 27. Why can you not just do `myArray.push(x)` to update state?
React decides whether to re-render by comparing the old and new value by **reference**. `push` mutates the same array, so the reference is unchanged and React sees no change. Create a new one instead:

```js
setItems([...items, newItem]);          // ✅ new array
setUser({ ...user, name: "New name" }); // ✅ new object
```

### 28. What does `useEffect` do, and when does it run?
It runs code **after** render for things outside React — a subscription, a timer, a manual DOM measurement. The dependency array controls when: `[]` runs once on mount, `[id]` re-runs whenever `id` changes, and no array re-runs after every render. Return a function to clean up (clear the timer, unsubscribe).

> **Follow-up they often ask:** "Would you use `useEffect` to fetch data?" You *can*, but you then hand-roll loading, error, caching and refetching. This course uses **React Query**, which does all of that — see Q35.

### 29. Why does React need a `key` when rendering a list?
To identify which item is which between renders, so it can move or reuse DOM nodes instead of rebuilding them. Use a **stable unique id** from your data (`room._id`). Using the array index breaks when the list is reordered or filtered — state ends up attached to the wrong row.

### 30. Controlled vs uncontrolled components?
A **controlled** input has its value in React state and an `onChange` that updates it — React is the single source of truth. An **uncontrolled** input keeps its own value in the DOM and you read it with a ref. React Hook Form deliberately leans on uncontrolled inputs for performance, which is why typing in a big form does not re-render everything.

### 31. How do you render something conditionally?
Ternary for either/or, `&&` for "show or nothing":

```jsx
{isLoading ? <Skeleton /> : <RoomList rooms={rooms} />}
{error && <p className="text-destructive">{error.message}</p>}
```

Careful with `&&` on numbers: `{count && <X/>}` renders `0` when count is zero. Use `count > 0 &&`.

### 32. What is "lifting state up"?
When two sibling components need the same data, move the state to their closest common parent and pass it down as props. It is the standard fix for "these two components need to stay in sync".

### 33. What problem does Context solve?
**Prop drilling** — passing a value through many layers that do not care about it. Context lets a deep child read a value directly. Good for genuinely global things (theme, current user). Do not reach for it to avoid every prop; it makes components harder to reuse and re-renders all consumers.

### 34. When would you use `useMemo` or `useCallback`?
`useMemo` caches an expensive **calculation** between renders; `useCallback` caches a **function** so a child that depends on it does not re-render unnecessarily. Only reach for them when you have an actual performance problem — used everywhere by default they add noise and can make things slower.

### 35. What causes a component to re-render?
Its state changes, its props change, its parent re-renders, or a context it consumes changes. A re-render is React calling your function again — it does **not** mean the DOM was rebuilt; React only touches the parts that actually differ.

---

## D. The Ecosystem You Used

### 36. Why React Query instead of `useEffect` + `fetch`?
With `useEffect` you hand-write loading state, error state, caching, refetching, and race-condition handling for every screen. React Query gives you all of it:

```js
const { data, isLoading, error } = useQuery({
  queryKey: ["rooms", filters],
  queryFn: () => roomApi.getAll(filters),
});
```

The **query key** is the cache identity, so including `filters` means every filter combination is cached separately. After a mutation you `invalidateQueries` and affected screens refetch themselves.

### 37. How does React Router work, and how did you protect a route?
It maps URLs to components without a full page reload. Protection is a wrapper component that checks for a token and redirects if missing:

```jsx
<Route path="/dashboard" element={
  <ProtectedRoute><Dashboard /></ProtectedRoute>
} />
```

**Be honest about what this is:** it is a UX guard. It stops the page rendering, but anyone can call your API directly, so the **real** security is `requireAuth` on the server. Saying this unprompted is a strong signal in an interview.

### 38. Why React Hook Form and Zod rather than plain state?
Hand-rolled forms mean a `useState` per field plus manual validation. React Hook Form manages the fields and keeps re-renders minimal; Zod describes the rules **once** as a schema and infers the TypeScript type from it, so the type and the validation can never drift apart.

```ts
const schema = z.object({
  email: z.string().min(1, "Email is required").pipe(z.email("Enter a valid email")),
  guests: z.coerce.number<string | number>().min(1, "At least 1 guest"),
});
```

> **A trap worth knowing:** a number input gives you a *string* while you type. `z.coerce` converts it, which means the schema's input and output types differ — so the form needs `useForm<Input, unknown, Output>`, not one shared type.

### 39. What is Tailwind, and is "utility CSS" not just inline styles?
Tailwind gives you small single-purpose classes (`flex`, `p-4`, `text-sm`) composed in the markup. Unlike inline styles it supports hover, focus, dark mode and breakpoints (`md:flex-row`), enforces a consistent scale, and ships only the classes you used. The honest trade-off: markup gets noisy — the answer is extracting a component, not a custom CSS file.

### 40. What is shadcn/ui? Is it a component library?
Deliberately **not** a dependency you install and import. The CLI **copies the component's source into your project**, so you own and can edit it. The upside is total control and no version lock-in; the downside is you do not get upstream fixes automatically. It is built on accessible primitives (Radix / Base UI), so focus handling and keyboard navigation come correct out of the box.

---

## Questions To Ask Them

An interview is two-way, and having none looks disinterested.

- What does a typical day look like for a junior here?
- Who would I learn from — is there code review or mentoring?
- What does the team use day to day, and why that stack?
- What would a good first three months look like?

---

## The Night Before

- [ ] You can explain **props vs state** and **why not to mutate state** without hesitating
- [ ] You can explain the **key** prop and why the array index is a poor choice
- [ ] You can say honestly that a frontend route guard is **UX, not security**
- [ ] Your project is **running locally** and you can demo it in two minutes
- [ ] Your GitHub is open and your commits are yours
- [ ] You have one story about a bug you fixed and **how you found it**

> **"I don't know" is a complete answer** when followed by "— but I would find out by…". Bluffing collapses on the first follow-up; honesty plus a method is what they are actually testing for.
