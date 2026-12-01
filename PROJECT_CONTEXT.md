# NALA: Project Context, Business Flows & Coding Standards

> Reference for anyone (developer or AI agent) continuing work on this codebase.
> Read this before adding features, wiring a backend, or changing UI.
> Snapshot of the code as of 2026-11-30 (commit `acc8230`).


> **Update 2026-12-01 (branch `feature/table-reservation-integration`):** Reserve a Table is now live against the
> RMS booking API (`components/rms-api.ts`, `components/ReservationForm.tsx`): date, guests, stay length, live
> times, optional table choice, email, then hold + confirm, and the confirmation page shows the real reference and
> table. **One website per branch:** each deployment is built with its own `NEXT_PUBLIC_RMS_BRANCH_ID` (the branch id
> the admin portal uses), so guests never choose a restaurant. Also set `NEXT_PUBLIC_RMS_API_URL` (see `.env.example`). Gaps 1, 2 and 7 (booking part) in §7.3 are resolved because hours and slots come from the server.

---

## 1. What this project is

**NALA** is the website for a royal Indian restaurant in Chelsea, London (address and phone are placeholders).
The site does four jobs:

1. **Brand and marketing**: home, about (the legend of King Nala), the menu, a gallery and testimonials.
2. **Table reservations**: a booking form, available site-wide in a modal dialog.
3. **Online delivery ordering**: menu browsing, cart, guest checkout and a receipt.
4. **Enquiries**: a contact form for groups, celebrations and feedback.

**Current state: front-end only.** None of the three forms (booking, order, enquiry) sends data anywhere. Each
form validates its input, puts the result in `sessionStorage` and shows a thank-you page. Each submit handler
has a `TODO` where the backend call belongs (see §7).

### Tech stack

| Area | Choice |
|---|---|
| Framework | **Next.js 16.4** App Router, with `cacheComponents: true` and `partialPrefetching: true` (`next.config.ts`) |
| UI | **React 19.3**, TypeScript 5 (`strict: true`), path alias `@/*` → project root |
| Styling | **Tailwind CSS v4** (CSS-first config in `app/globals.css`, no `tailwind.config.js`) |
| Animation | **GSAP 3** + `SplitText`, driven by `data-reveal` attributes (`components/RevealController.tsx`) |
| Fonts | `next/font/google`: Yeseva One (headings) and Geist (body), standing in for the licensed Bogota and Neue Haas Grotesk |
| State | No libraries. `useSyncExternalStore` over `localStorage` / `sessionStorage` |
| Backend / DB / auth | **None** |
| Tests / lint / formatter | **None configured** (no ESLint, Prettier, test runner or CI) |

> ⚠️ `AGENTS.md` warns that this Next.js version has breaking changes compared with older docs. Check
> `node_modules/next/dist/docs/` before using an unfamiliar Next API. `next dev` re-adds that block to
> AGENTS.md on its own.

### Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (also the only type/compile check available)
npm start        # serve the build
```

Environment variable: only `NEXT_PUBLIC_SITE_URL` (optional, defaults to `https://nala.restaurant`). It is used
for canonical URLs, the sitemap, robots and JSON-LD.

---

## 2. Directory map

```
app/                         Routes (App Router). Pages are server components and compose sections.
  layout.tsx                 Root shell: fonts, metadata, BookingDialog > CartDrawer > Header/page/FooterCta/Footer, RevealController
  page.tsx                   Home
  about/ menu/ order/ checkout/ contact/          Main pages
  order/confirmed/ reservation/confirmed/ contact/sent/   Thank-you pages (noindex)
  privacy/ cookies/ terms/ booking-policy/        Policy pages (PolicyPage layout)
  style-guide/               Internal design reference (noindex, nofollow)
  sitemap.ts robots.ts manifest.ts icon.tsx apple-icon.tsx opengraph-image.tsx   SEO / PWA file conventions
  globals.css                Design tokens + custom utilities + reveal CSS

components/                  Everything else, kept flat (no subfolders)
  *.tsx (PascalCase)         UI components: page sections, dialogs, forms
  *.ts  (kebab-case)         Data, state and helpers:
    menu-data.ts             THE MENU: single source of truth for dishes and prices (15 courses)
    order-data.ts            Menu → orderable items, order settings, PlacedOrder type, routes
    cart.ts                  Cart store (localStorage, cross-tab sync)
    handoff.ts               Generic "form → thank-you page" store (sessionStorage)
    booking.ts               Booking type, handoff, date helpers
    enquiry-message.ts       Enquiry type and handoff
    restaurant-details.ts    Address, phone, email, hours (human text + schema.org form)
    policies.ts              Policy page list (footer and policy sidebar)
    form-styles.ts           Shared Tailwind class strings for forms
    logo-paths.ts pattern-paths.ts   SVG path data

public/images/               Photos (mostly placeholder stock), menu sketches (/menu/*.png), favicons
public/patterns/lotus-lattice.svg    Brand pattern used as a CSS mask
```

---

## 3. Business flows

### 3.1 Site navigation

Header nav: **Home · About · Menu · Order Online · Contact Us**, plus a **Reserve a Table** button (opens the
dialog) and a **Cart** button (opens the drawer). Every page ends with `FooterCta` (hours and booking prompt) and
`Footer` (policies list).

| Page | Purpose | Main components |
|---|---|---|
| `/` | Brand landing | Hero(+HeroWheel), Statement, Welcome, SignatureDishes, MenuPreview, Reservation (inline form), Faq, Testimonials, Gallery, RestaurantJsonLd |
| `/about` | Story | AboutHero, Legend, HowWeCook, Hospitality, Testimonials |
| `/menu` | Read-only printed menu | PageCover, MenuNav, MenuDish; course sketches from `public/images/menu` |
| `/order` | Order delivery | OrderMenu → OrderCategories, OrderDish, allergen note |
| `/checkout` | Guest checkout | CheckoutForm + CheckoutSummary |
| `/contact` | Contact | ContactHero, Enquiry(EnquiryForm), Faq, Celebrations |

### 3.2 Table reservation flow

```
Any "Reserve a Table" button (BookingButton → useOpenBooking())
  or the inline form on the home page (Reservation section)
      │
      ▼
ReservationForm  (4 steps)
  1 Date   – custom month calendar, Monday first; past days disabled
  2 Guests – 1…6, "7+"  (default "2")
  3 Time   – 18:00 … 21:30 every 30 min; slots already passed today are disabled
  4 Details – name (≥2 chars), phone (≥7 digits), notes (optional: occasion/allergies)
      │ valid
      ▼
bookingHandoff.store(Booking)   // sessionStorage "nala:booking"
form.reset(); dialog closes (onBooked)
router.push("/reservation/confirmed")
      │
      ▼
BookingConfirmation reads useHandoff(bookingHandoff) and reads the request back.
Copy: "we'll call to confirm your table". It is a REQUEST, not a confirmed booking.
```

`Booking = { name, phone, guests, date: "yyyy-mm-dd" (local), time: "HH:MM", notes }`

### 3.3 Online ordering flow (delivery)

```
/order  (OrderMenu)
  • Search (accent- and apostrophe-insensitive; matches name, description, choices, course)
  • "Vegetarian" toggle (diet mark, the vegetarian course, or the alsoVegetarian list)
  • Sticky category strip (round photos) jumps to course sections
  • Dish card: "Add" → becomes a − qty + stepper (QuantityStepper)
  • Dishes with choices (e.g. Biryani: Chicken / Mutton) have one cart item per choice
      │ addToCart(key)
      ▼
Cart store (cart.ts) → localStorage "nala:cart" = { [itemKey]: quantity }
  • Shown in: header CartButton badge, FloatingCart bar (hidden on /checkout and /order/confirmed),
    CartDrawer (dialog from the right)
  • Drawer shows lines, subtotal, delivery note and a progress bar toward the minimum
      │ "Checkout"
      ▼
/checkout  (CheckoutForm)
  • Cart can still be edited in the summary
  • Fields: name (≥2), email (regex), WhatsApp (10–15 digits, + ( ) - spaces allowed),
    address (≥10 chars AND contains a UK postcode)
  • Subtotal < £15 minimum → "Place order" is aria-disabled; submitting focuses the shortfall note
  • Payment: cash or card ON DELIVERY (no online payment)
      │ valid
      ▼
PlacedOrder built client-side:
  reference = "NALA-" + random 4 digits      ← placeholder, must come from the server
  address normalised to one line with the postcode upper-cased ("SW3 4RP")
  lines snapshot { name, choice, quantity, price, image }, subtotal, deliveryFee, total
orderHandoff.store(order)   // sessionStorage "nala:order"
clearCart(); router.push("/order/confirmed")
      │
      ▼
OrderConfirmation: receipt (lines, subtotal, delivery, total), "we'll confirm on WhatsApp shortly"
```

**Order rules** (`orderSettings` in `order-data.ts`, all placeholders):

| Setting | Value |
|---|---|
| `deliveryFee` | £3.50 |
| `deliveryMinimum` | £15 (subtotal) |
| `maxQuantity` | 20 per line |
| `payment` | "Pay by card or cash when your order arrives." |
| Currency | GBP via `currency` (`Intl.NumberFormat("en-GB")`) in `menu-data.ts`; prices include VAT |

**Cart item keys** are `courseId/slug(dishName)` or `courseId/slug(dishName)/slug(choice)`. The cart stores only
keys and quantities. Names and prices always come from the current menu, so:
- a price change shows in existing carts straight away;
- **renaming a dish or course changes its key, and that item silently drops out of saved carts.**

### 3.4 Enquiry flow

```
/contact → EnquiryForm
  name (≥2), email (regex), phone (optional), topic chip [General | Large group | Celebration | Feedback],
  message (≥10 chars)
      │ valid
      ▼
messageHandoff.store(EnquiryMessage)   // sessionStorage "nala:message"
router.push("/contact/sent") → MessageConfirmation
```

### 3.5 Thank-you page pattern (shared)

All three confirmation pages use `createHandoff<T>(key)` + `useHandoff()` (`components/handoff.ts`):
- The value is kept **in memory** for the client-side navigation and in **sessionStorage**, so it survives a
  refresh. Personal details never go into the URL.
- `useHandoff` returns `undefined` while prerendering/hydrating (render `<ConfirmationPending/>`), `null` when
  there is nothing to show (render a "No … to show" state with a CTA), or the value.
- Confirmation pages are `robots: { index: false }` and left out of the sitemap.

### 3.6 Restaurant facts (single sources)

| Fact | Source |
|---|---|
| Address, phone, email, hours (display) | `details` in `restaurant-details.ts` |
| Same, machine-readable (JSON-LD, sitemap, OG) | `site` in `restaurant-details.ts`. **Keep in step with `details`** |
| Hours | Tue–Sun, lunch 12:00–15:00, dinner 18:00–22:30 (closed Monday) |
| Dishes, prices, diet, spice | `menu` in `menu-data.ts` |
| Policies list | `policies.ts` |

---

## 4. Architecture & state patterns

### 4.1 Server vs client components
- **Default to server components.** Pages and most sections have no `"use client"`.
- Client components (22) are only those that need state, effects or browser APIs: forms, dialogs, cart UI,
  nav, sticky header, sliders, `RevealController`.
- Animations are added to **server** markup via `data-reveal` attributes, so sections don't need to become
  client components just to animate.

### 4.2 Global UI via context providers in the layout
`app/layout.tsx` wraps the app in two providers that each own one native `<dialog>`:
- `BookingDialog` → `useOpenBooking()` (use `BookingButton` to open it)
- `CartDrawer` → `useOpenCart()`; also renders `FloatingCart` and a screen-reader `CartStatus`

Both use `showModal()`, add `overflow-hidden` to `<html>` while open, close on Escape or on a backdrop click
that starts and ends on the backdrop, and return focus to the opener.

### 4.3 External stores with `useSyncExternalStore`
- `cart.ts`: module-level store, `localStorage`, cross-tab sync through the `storage` event. The server
  snapshot is `""` (not `"{}"`), so `cart.ready === false` during prerender/hydration. **Always check
  `ready` before rendering an "empty" state**, or an empty cart will flash up.
- `handoff.ts`: same idea for the thank-you pages (in-memory + `sessionStorage`).
- Storage access is wrapped in `try/catch` everywhere (private mode or blocked storage must not break the site).
- Stored data is **sanitised on read** (`clean()` drops unknown keys and clamps quantities); confirmation pages
  check the handed-over value's shape.

### 4.4 Cache Components constraints (Next 16)
- **Never read the current time during render**. `ReservationForm` reads `new Date()` in a `useEffect`.
  The sitemap has no `lastModified` for the same reason.
- **`usePathname()` can suspend**: wrap it in `<Suspense>` with a sensible fallback (see `Nav`, `CartDrawer`,
  `FloatingCart`).
- Visited pages stay mounted and hidden (React `Activity`, `display:none`). Forms must **reset their own
  state after submit**, and effects must handle hide/show (see the `useLayoutEffect` cleanup in `CheckoutForm`).
  CSS that targets "the current page" uses `main:not([style*="display: none"])`.

### 4.5 Reveal animation system (`RevealController.tsx`)
Mark elements with attributes; never call GSAP from section components.

| Attribute | Effect |
|---|---|
| `data-reveal="lines"` | Headings / short copy: masked line-by-line slide |
| `data-reveal="rise"` | Paragraphs, labels, buttons |
| `data-reveal="drop"` | Header items |
| `data-reveal="image"` (+ sibling `data-reveal-outline` svg) | Photos open like doors |
| `data-reveal="stagger"` | Direct children rise in turn |
| `data-reveal="card"` (+ `data-card-photo`, `data-card-outline`) | Dish cards |
| `data-reveal="rule"` | Thin line drawn left→right |
| `data-reveal-own` | Starts at once, without waiting for earlier elements |
| `data-reveal-pace="brisk"` (wrapper) | Faster on "task" pages (`/order`) |
| `data-reveal-quick` (wrapper) | Cards just fade (after filtering) |
| `data-reveal-wait` (wrapper) + `useRevealReady()` | Wait for a client-rendered page to commit |
| `data-reveal-delay="0.2"` | Extra delay in seconds |

Rules: **don't nest** reveal elements; **don't put reveals on text React updates after load**; reduced motion
and no-JS show everything (handled in `globals.css`).

### 4.6 Header behaviour
`StickyHeader` sets `data-scrolled` and shrinks from `h-header` to `h-header-compact`. Pages whose content runs
under the header add `data-text-page` on `<main>`, so the header fills with the background once scrolled. Pages
that start under the header use `-mt-header` plus top padding of `var(--spacing-header) + …`.

---

## 5. Coding standards (as practised in this repo)

Follow these to keep new code consistent.

### 5.1 Files & naming
- Components: `PascalCase.tsx`, **default export**, one main component per file (small helpers may be
  exported alongside, e.g. `Arrow`, `CallUs`, `goldButton` from `Confirmation.tsx`).
- Data/logic modules: `kebab-case.ts`, **named exports**.
- **Don't create a `.ts` module whose name differs from a component only by case** (Windows/macOS disks are
  case-insensitive; this is why it's `enquiry-message.ts`, not `enquiry.ts` beside `Enquiry.tsx`).
- `components/` stays flat. Pages live in `app/<route>/page.tsx` and only compose sections and set `metadata`.
- Import with `@/components/...` from `app/`; relative `./x` between components.

### 5.2 TypeScript
- `strict` mode. Prefer `type` aliases over `interface`.
- Derive types from data instead of duplicating them: `(typeof policies)[number]["href"]`,
  `(typeof orderCourses)[number]["dishes"][number]`.
- Union literals for closed sets (`Diet = "veg" | "vegan"`, `spice?: 1 | 2`).
- `as const` for static config arrays.
- Short JSDoc `/** */` on exported fields whose meaning isn't obvious.

### 5.3 React
- Props typed inline: `({ intro, onBooked }: { intro: ReactNode; onBooked?: () => void })`.
- React 19 context syntax: `<OpenBookingContext value={open}>` (not `.Provider`).
- `useId()` for every form/field id (forms can appear twice on a page: home section + dialog).
- Forms: `noValidate`, read values with `new FormData(e.currentTarget)`, `.trim()` everything, collect errors
  into `Partial<Record<Field, string>>`, then **focus the first invalid field** in visual order.
- Clear a field's error as soon as the user edits it.
- No state libraries and no data-fetching libraries.

### 5.4 Styling (Tailwind v4)
- Design tokens live in `app/globals.css` under `@theme`. **Use the tokens, never raw hex values:**
  - Colours: `forest`, `gold`, `cream`, `sand`, `forest-dark`, `forest-deep` (page bg), `forest-night`
    (darkest), `gold-deep`, `parchment`; semantic `background`, `surface`, `foreground`, `muted`, `accent`,
    `border`.
  - Type sizes are named by pixel size at design width: `text-11 … text-72` (e.g. `text-16`, `text-28`).
    Base `h1`–`h4` sizes are set globally.
  - Spacing: `h-header`, `h-header-compact`, `py-section`/`pt-section`/`pb-section`.
  - Easing: `ease-brand` (UI), `ease-wheel` (hero).
- **Fluid rem**: `html` font-size scales with the viewport so `1rem = 16px` at 393 / 744 / 1440 px widths.
  Design in rem; breakpoints are `sm` (tablet) and `lg` (desktop).
- Custom utilities: `container-fill` (page side padding), `bg-grain`, `bg-scrim`, `bg-scrim-corner`,
  `animate-settle`, `pattern-lotus` (+`--pattern-size`), `mask-edges`, `mask-fade-y`.
- **Visual language**: sharp corners (no `rounded-*`), gold hairline borders (`border-gold/40`), gold diamonds
  (`size-1.5 rotate-45 bg-gold`), `RoyalFrame` corner ornaments on framed boxes, palace-arch photo clips
  (`archPath`), uppercase wide-tracked eyebrows (`text-11 font-medium tracking-widest text-gold uppercase`).
- Reuse shared class strings instead of retyping them:
  - `goldButton`, `outlineButton`, `<Arrow/>` from `Confirmation.tsx`
  - `box`, `label`, `fieldLabel`, `chip`, `input`, `textarea`, `errorText` from `form-styles.ts`
- Transitions: `transition-colors duration-150 ease-brand`; add `motion-reduce:transition-none` to larger motion.
- Use `tabular-nums` on prices and counts.

### 5.5 Accessibility (a strong existing standard; keep it)
- Native `<dialog>` for modals; `aria-haspopup="dialog"` on openers.
- Every input has a `<label>`; errors are linked via `aria-describedby` + `aria-invalid`.
- `role="status"` live regions for cart changes and search result counts (cleared first so a repeated message is
  read again).
- Focus management when the focused element disappears (last cart line removed → heading/empty message; Add ↔
  stepper swap).
- `aria-current="page"` on active nav links; `aria-pressed` on toggles; decorative SVGs `aria-hidden`.
- Links that open a new tab add `<span className="sr-only"> (opens in a new tab)</span>`.
- Respect `prefers-reduced-motion`. Mobile inputs use `text-16` (prevents iOS zoom), `lg:text-14` on desktop.
- Touch targets ≥ 40px (`h-10`/`size-10`/`h-11`).

### 5.6 Copy & content
- **British English** ("enquiry", "colour", "favourite"), `lang="en-GB"`, `en-GB` date/number formats.
- Typographic punctuation: `&rsquo;`, `&ldquo;`, `—`, `’` in data strings.
- Tone: warm and plain, addressing the guest as "you" and the restaurant as "we".

### 5.7 Comments
- Comments explain **why** and describe behaviour in plain English (see `cart.ts`, `handoff.ts`). Keep that style.
- Anything not final is marked `// placeholder — …` (confirm with the client) or `// TODO: …` (engineering work).
  `grep -rn "placeholder —\|TODO" app components` lists them all.

### 5.8 SEO
- Each page exports `metadata` with `title` (template `"%s — NALA"`), `description` and
  `alternates.canonical`.
- Private / transactional pages: `robots: { index: false }`; also leave them out of `app/sitemap.ts`.
- New public pages must be **added to `app/sitemap.ts`**.

---

## 6. How to make common changes

| Task | Where |
|---|---|
| Change a dish, price, diet or spice mark | `components/menu-data.ts` (menu page, home preview and ordering all update). ⚠️ Renaming changes the cart key |
| A dish without a Veg mark that should pass the vegetarian filter | `alsoVegetarian` in `order-data.ts` |
| Dish photos for ordering | `photos` map in `order-data.ts` (currently placeholder pools per course) |
| Delivery fee / minimum / max qty / payment text | `orderSettings` in `order-data.ts` |
| Booking party sizes / time slots | `guestOptions`, `timeOptions` in `ReservationForm.tsx` |
| Enquiry topics | `topics` in `EnquiryForm.tsx` |
| Address, phone, email, hours | `details` **and** `site` in `restaurant-details.ts` |
| Signature dishes on the home page | `SignatureDishes.tsx` (uses `dish(name)`, which **throws at build** if the name isn't on the menu: intended) |
| FAQ / testimonials / gallery | `Faq.tsx`, `Testimonials.tsx`, `Gallery.tsx` |
| New policy page | Add to `policies.ts`, create `app/<slug>/page.tsx` using `PolicyPage` + `PolicySection`, add to the sitemap |
| New page | `app/<route>/page.tsx` (server component, `<main>`, metadata, `data-reveal` marks), add to `Nav` links if needed, add to the sitemap |
| Colours / type scale | `@theme` in `app/globals.css`; mirror it in `app/style-guide/page.tsx` |

---

## 7. Backend integration plan (next major step)

Every form ends in a `TODO` where data should be sent. Recommended approach, consistent with the stack:

### 7.1 Integration points

| Flow | File / line marker | Payload type |
|---|---|---|
| Booking | `ReservationForm.tsx` → `// TODO: send the booking…` | `Booking` (`booking.ts`) |
| Order | `CheckoutForm.tsx` → `// TODO: send the order…` | `PlacedOrder` (`order-data.ts`) |
| Enquiry | `EnquiryForm.tsx` → `// TODO: send the enquiry…` | `EnquiryMessage` (`enquiry-message.ts`) |

### 7.2 Recommended design
- Use **Next.js Server Actions** (or Route Handlers under `app/api/*`) to keep everything in this repo.
- **Validate again on the server** with the same rules (the current checks are client-only). Pull the rules
  into a shared module (e.g. `components/validation.ts`) so client and server agree.
- **Never trust client prices or totals.** The server must rebuild the order from cart keys using
  `orderItem(key)`, apply `orderSettings`, and enforce the minimum and `maxQuantity`.
- **Generate the order reference on the server** (unique and sequential, or ULID-based). The current
  `Math.random()` 4-digit reference will collide.
- Submission UX: disable the button and show "Sending…", handle network errors with an inline message (the
  form must keep its data), and only call `handoff.store` / `clearCart` / `router.push` **after success**.
- Notify the restaurant (email / WhatsApp Business API / POS or booking system) and the guest (email receipt,
  WhatsApp update as promised in the UI copy).
- Add spam protection to public forms (honeypot field, rate limiting, or Turnstile/reCAPTCHA).
- Secrets go in `.env.local` (already git-ignored via `.env*`).
- When systems are chosen, update the **Privacy Policy** (it is marked as needing the named processors and
  retention periods).

### 7.3 Business-rule gaps to settle with the client

| # | Gap | Where |
|---|---|---|
| 1 | Booking calendar allows **Mondays**, but the restaurant is closed Monday (hours: Tue–Sun) | `ReservationForm.tsx` |
| 2 | Booking times are **dinner only (18:00–21:30)**, but lunch 12–3 is advertised | `timeOptions` |
| 3 | No capacity / availability check: bookings are requests confirmed by phone | Booking backend |
| 4 | Ordering has **no opening-hours check**: orders can be placed when the kitchen is closed | Order flow |
| 5 | Delivery area unknown: **any UK postcode is accepted** | `postcodePattern` in `CheckoutForm.tsx` |
| 6 | Delivery fee, minimum and payment method are placeholders | `orderSettings` |
| 7 | Phone validation differs: booking ≥7 digits, checkout 10–15 digits | Unify in a shared validator |
| 8 | Vegetarian status of some unmarked dishes is unconfirmed | `alsoVegetarian` |
| 9 | Allergen info is a phone-only disclaimer, with no per-dish allergens (UK FIR / Natasha's Law guidance) | Menu data model |
| 10 | Placeholder content: address, photos, testimonials, FAQ answers, signature dishes, policy text | See `placeholder —` comments |
| 11 | Licensed fonts (Bogota, Neue Haas Grotesk) not yet added; Google stand-ins in use | `app/layout.tsx`, `globals.css` |

---

## 8. Technical debt & recommended engineering setup

1. **No linting or formatting.** Add ESLint (`eslint-config-next`) and Prettier with
   `prettier-plugin-tailwindcss`. The existing code reads as ~120-char print width, double quotes, trailing
   commas and semicolons.
2. **No tests.** Priorities:
   - unit: `cart.ts` (`clean`, clamping, removal), `order-data.ts` (keys, `itemLabel`), `tidyAddress`, postcode
     and phone validation, `booking.ts` date helpers;
   - e2e (Playwright): booking → confirmation, add to cart → checkout → receipt, enquiry → sent, minimum-order block.
3. **No CI.** Run at least `next build` (type check) + lint + tests on each push.
4. **Duplicated styles and logic:** the Reserve / Send Message buttons in `ReservationForm` and `EnquiryForm` repeat
   the `goldButton` classes inline; the email regex appears in two forms; privacy-note link classes repeat. Reuse
   the shared constants.
5. **Cart keys depend on display names.** If dishes will be renamed often, add a stable `id` to `Dish` in
   `menu-data.ts` and build keys from it.
6. `app/checkout/page.tsx` writes `/order` out by hand rather than importing `orderPath` (deliberate; see the
   comment there). Keep the two in sync.
7. **Images:** `next/image` is used, but most photos are stock placeholders reused across dishes.
8. **Data is hard-coded.** If the client needs to edit the menu or prices without a deploy, move `menu-data.ts` to
   a CMS or DB later, keeping the `Course` / `Dish` types as the contract.

---

## 9. Checklist for any change

- [ ] Server component unless state/effects/browser APIs are needed
- [ ] Uses design tokens and shared class constants, with no raw hex or `rounded-*`
- [ ] Labels, `aria-*`, focus handling and keyboard support; works with reduced motion
- [ ] `data-reveal` marks on new content (not nested, not on text that changes after load)
- [ ] No `new Date()` / `Math.random()` during render; `usePathname` inside `<Suspense>`
- [ ] Storage access wrapped in `try/catch`; stored data validated on read
- [ ] State resets correctly when a page is hidden and shown again (Cache Components keeps it mounted)
- [ ] Page metadata + canonical; sitemap and robots updated if public/private
- [ ] British English copy; placeholders marked `// placeholder — …`
- [ ] `npm run build` passes
