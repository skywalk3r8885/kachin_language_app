# Kachin Language App

A gamified app for learning Kachin (Jinghpaw): lessons, vocabulary, the
alphabet, hearts, XP, streaks and quests.

Built on Next.js 16 (App Router, Turbopack), React 19, Tailwind 4, shadcn/ui
and Clerk.

---

## Run it

```bash
npm run dev
```

Open <http://localhost:3000>. You can **Skip login** on the landing page, or
sign in with Clerk — both work.

```bash
npm run build
```

```bash
npx tsc --noEmit
```

```bash
npx eslint .
```

---

## How Kachin words are written  ← read this first

Every Kachin word and sentence is stored as a **token** using exactly the same
convention as your recording filenames. The token is the single source of truth
for the display text, the audio paths, and which parts a learner can tap.

| Separator | Meaning | Example |
| --------- | ------- | ------- |
| `-` | joins syllables into **one unit with one sound file** | `jahpawt-manap` → one unit, plays `jahpawt-manap.mp3` |
| `_` | separates **distinct units, each with its own sound file** | `shani_ka-ang` → `shani` + `ka-ang` |

For a `_` token, **all** of these files are used:

```
shani_ka-ang.mp3   ← the speaker button at the end of the phrase
shani.mp3          ← tapping the word "Shani"
ka-ang.mp3         ← tapping the word "ka ang"
```

Display strips both separators and capitalises the first word only:

```
ngwi-pyaw-ai                 →  "Ngwi pyaw ai"
ngai-na_mying_gaw_nawki_re   →  "Ngai na mying gaw Naw Ki re"
```

Overrides for anything that shouldn't follow that rule:

```ts
{ token: "shaba-si", display: "Shǎba si", english: "eggplant" }        // whole phrase
{ token: "…", unitDisplay: { nawki: "Naw Ki" } }                        // one unit
```

The full grammar lives in [`lib/content/phrase.ts`](lib/content/phrase.ts).

---

## Adding recordings

Files live in `public/audio/<level_Topic>/`, mirroring the folders you record
into:

```
public/audio/level_1_Greeting/shani.mp3
public/audio/level_2_Family/ngai-kaw_kahpu_langai_nga-ai.mp3
```

Each lesson declares its folder once (`audioDir: "level_1_Greeting"`) and every
token in that lesson resolves against it.

**Keeping the folders is the right call.** Every mp3 is fetched individually by
URL whether it sits in one flat folder or twelve, and on Vercel they're served
straight from the CDN — nesting costs nothing at runtime and is far easier to
maintain. Some files are duplicated across topics (`grai.mp3`, `ngai.mp3`);
that's a few KB and it lets you re-record a word per topic if the intonation
differs.

**A missing file never breaks anything.** The speaker button still renders and
still responds to the tap — it's simply silent. Buttons never disappear based on
what's on disk.

### Still needed

These tokens are referenced but have no recording yet:

- `public/audio/level_2_Family/nang-kaw.mp3`
- `public/audio/level_2_Family/ngai-na.mp3`
- `public/audio/level_2_School/de.mp3`

Also: your source folder still has `hkraike.mp3` (with the `r`) for *parrot* —
the copy here was renamed to `hkaike.mp3`, so rename the original before the
next copy across. Same for `level_2_Food/ngai_shakau-hpraw_sha-ai.mp3`, renamed
here to `…hparaw…` to match `shakau-hparaw.mp3`.

---

## Where everything lives

```
app/
  (marketing)/          Landing page — sign in, sign up, or skip login
  (main)/               Signed-in app: sidebar + stats bar
    learn/              Level and lesson select
    placement/          "How much Kachin do you know?"
    vocabulary/         Topics, generated from the Level 1 lessons
    alphabet/           All 40 letters, one flat grid
    achievements/       Streak, points, progress, quests, leaderboard
    shop/               Spend points on hearts
  lesson/[lessonId]/    Full-screen lesson runner

lib/
  content/              ← ALL LEARNING CONTENT. Edit these, not components.
    phrase.ts           The token grammar
    level-1.ts          Six single-word lessons
    level-2.ts          Six sentence lessons
    lessons.ts          Assembles levels; placement test
    vocabulary.ts       Derived from level-1.ts
    alphabet.ts         The 40 letters
    quests.ts           Achievement milestones
  progress/             Hearts, XP, streaks (see "Progress" below)
  audio.ts              Playback + synthesized sound effects
  theme.ts              Light/dark mode
  guest.ts              Skip-login cookie

components/lesson/      The lesson engine and five challenge types
```

---

## Editing lessons

### Teaching pages

Level 1 shows **3 words per page**; Level 2 shows **1 sentence per page** and
shuffles them each attempt:

```ts
teachPageSize: 3,
teachShuffle: true,   // Level 2 only
```

### The five question types

| Type | What the learner does |
| ---- | --------------------- |
| `IMAGE_CHOICE` | Picks the word matching a picture |
| `LISTEN_CHOICE` | Hears a recording, picks the word |
| `SPELL` | Drags alphabet chunks into order — picture is the only clue |
| `FILL_BLANK` | Picks the missing word; `answers` can list several correct ones |
| `ARRANGE_WORDS` | Drags words into a sentence; `answers` holds every valid ordering |

`IMAGE_CHOICE` and `LISTEN_CHOICE` take a **pool** and pick the answer at
random each attempt, so retaking a lesson tests a different word from the same
set without you authoring a second question:

```ts
{ type: "LISTEN_CHOICE", id: "…", question: "Listen and choose the correct word",
  pool: ["ngwi-pyaw-ai", "chyeju-kaba", "mying"] }
```

More than one right answer:

```ts
answers: [
  ["ngai", "shakau", "hkyeng", "nra", "sha", "ai"],
  ["ngai", "shakau", "hkyeng", "sha", "nra", "ai"],
]
```

### Publishing Level 3

Levels 1 and 2 are live. Level 3 is an empty published-off shell in
`lib/content/lessons.ts` — add lessons and flip `published: true`.

### ⚠️ Translations

Every English translation came from your lesson plans. Nothing was guessed —
a wrong word in a language app teaches the wrong thing, and there's no reliable
automatic source for Jinghpaw. If you want a word added, supply the translation.

---

## Themes and dark mode

Two buttons in the sidebar, **independent of each other**:

| Button | Controls | Set on `<html>` |
| ------ | -------- | --------------- |
| Swatches | Which palette — Jade or Red Panda | `data-theme="jade\|panda"` |
| Sun / moon | Light or dark | `class="dark"` |

Each theme defines **both** a light and a dark variant, so dark mode works the
same whichever palette is on. All four combinations live in
[`app/globals.css`](app/globals.css). Dark mode follows your operating system
until you choose; both choices are then remembered per browser.

**Jade** — the original green and gold.
**Red Panda** — warm amber (#D97706) on cream (#FFF8F0), with the brief's
green as the "correct" colour, a teal for links so it stays distinct from it,
and a rose red for wrong answers that can't be confused with the amber brand.
Amber buttons take dark brown text rather than white: white on #D97706 is only
3.2:1, which fails accessibility at button text sizes, while dark brown reaches
4.9:1. All four combinations were measured at 4.5:1 or better.

To add a theme: add two blocks to `globals.css` (light and dark), then add it
to `THEMES` in [`lib/theme.ts`](lib/theme.ts). The switcher cycles through
whatever is in that list.

Colours are referenced by **role**, never by name — `bg-brand`, `text-correct-text`,
`border-wrong-dark`, `bg-card`, `text-muted-foreground`. Each role has four
variants:

- base — solid fill (button background)
- `-dark` — the 4px bottom border / pressed edge
- `-soft` — tinted background behind a message
- `-text` — readable text on a page or `-soft` background

Plus `-foreground`, the text ON a solid fill, chosen per theme for contrast.

The `-text` split is what makes dark mode work: on a dark page a dark green is
unreadable, so dark mode brightens `-text` while leaving the button fill alone.

Illustrations are hand-written SVG in `public/images/words/` and
`public/images/sentences/`, named after their token. Drop in your own artwork
with the same filename and it just works.

---

## Guest mode and sign-in

**Skip login** sets a `kla_guest` cookie that `proxy.ts` accepts in place of a
Clerk session. Signing in still works exactly as before and takes precedence —
guest mode only removes the requirement. Guests see a badge in the sidebar with
Sign in / Sign up buttons, and the cookie is cleared automatically once they
have a real session.

To require accounts again, delete the guest check in
[`proxy.ts`](proxy.ts) and remove `<GuestButton />` from the landing page.

---

## Progress: where it's stored

Hearts, XP, streaks and completed lessons are handled in two places, chosen
automatically:

| Who | Where progress lives |
| --- | -------------------- |
| **Guests** (Skip login) | `localStorage` — this device only |
| **Signed-in learners** | Neon Postgres, with `localStorage` as a cache |

```
lib/progress/
  types.ts        Progress shape + the ProgressStore interface
  rules.ts        Game rules as pure functions (no React, no storage)
  local-store.ts  localStorage implementation
  synced-store.ts Database implementation (writes local first, then syncs)
  actions.ts      Server actions — read/write the database, leaderboard query
  provider.tsx    Picks the store based on whether you're signed in
lib/db/
  schema.ts       The user_progress table
  index.ts        Neon connection (null when DATABASE_URL isn't set)
```

Three things worth knowing:

- **Writes go to `localStorage` first**, then sync in the background. The UI
  never waits on the network, and a dropped connection mid-lesson doesn't lose
  the last few answers.
- **Signing in carries your guest progress across.** The first load after
  sign-in finds no database row, so whatever you built up as a guest is pushed
  up rather than thrown away.
- **No `DATABASE_URL` is a supported state, not a broken one.** Without it
  everyone stays on `localStorage` and the app runs exactly as before. That's
  why it builds and deploys fine before you set the database up.

The client never sends a user id — `actions.ts` reads it from the Clerk session
server-side, so one learner can't read or write another's row.

---

## Setting up the database (Neon)

Optional. Skip it and the app still works; add it when you want progress to
follow people between devices and the leaderboard to be real.

1. Sign up at <https://neon.tech> and create a project (the free tier is plenty).
2. Copy the connection string — it looks like
   `postgresql://user:password@ep-xxx.aws.neon.tech/neondb?sslmode=require`
3. Add it to `.env`:

   ```
   DATABASE_URL=postgresql://...
   ```

4. Create the table:

   ```bash
   npm run db:push
   ```

5. Restart `npm run dev`. Sign in, finish a lesson, and you'll appear on the
   leaderboard.

To browse the data:

```bash
npm run db:studio
```

If you change `lib/db/schema.ts`, run `npm run db:push` again.

---

## Deploying to Vercel

**Your existing Vercel account is enough** — one account holds many projects.
You don't need a new one; this becomes a second project alongside your current
site. The free Hobby tier is fine for a prototype.

### 1. Push the code

```bash
git push origin main
```

### 2. Import into Vercel

Go to <https://vercel.com/new>, pick this GitHub repo, and import it. Vercel
detects Next.js — there are no build settings to change.

### 3. Add environment variables

In the import screen (or later under Settings → Environment Variables):

| Variable | Required | Where to get it |
| -------- | -------- | --------------- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | yes | Clerk dashboard → API Keys |
| `CLERK_SECRET_KEY` | yes | Clerk dashboard → API Keys |
| `DATABASE_URL` | only if using the database | Neon connection string |

### 4. Deploy

You get a URL like `kachin-language-app.vercel.app`. Anyone with the link can
open it and press **Skip login** — no account needed to try the whole app.

### Clerk on the deployed site

Your current Clerk keys are **development** keys, which is why the console
warns about usage limits. Sign-in is only reliable on the domains registered
with that instance, so on the Vercel URL:

- **Guest mode works immediately** — nothing to configure.
- **For sign-in to work**, create a production instance in the Clerk dashboard,
  add your Vercel domain to it, and put those keys in Vercel's Production
  environment.

For sharing a prototype, guest mode alone is usually enough.

### Note on the audio

The recordings are about 4.4 MB committed to the repo and served from Vercel's
CDN. That's well inside the free tier, but keep an eye on bandwidth if the
audio grows a lot or the app gets popular.

---

## Debugging

- **Type errors**: `npx tsc --noEmit`. This catches content mistakes too — a
  challenge missing a required field is a type error, not a runtime crash.
- **Lint**: `npx eslint .`. The React 19 rules about effects and refs are worth
  obeying rather than disabling.
- **Stale build errors**: delete `.next` and rebuild.
- **A word is silent**: check the mp3 exists at
  `public/audio/<audioDir>/<token>.mp3`. The filename must match the token
  exactly, including `-` and `_`.
- **A lesson 404s**: its level has `published: false`.
- **Progress stuck**: clear `kla.progress` in localStorage
  (DevTools → Application → Local Storage).

### Things to know about this Next.js version

- Middleware is `proxy.ts`, not `middleware.ts`.
- `params` in pages is a **Promise** — you must `await` it.
- Turbopack is the default for dev and build.
- Component references can't be passed as props from a Server to a Client
  Component. That's why `components/sidebar.tsx` is `"use client"`.

---

## Not built yet

- **Practice mode regaining hearts** (Practice replays a lesson without a reward)
- **Pro tier / Stripe**
- **Admin dashboard**
- **Level 3** — empty shell, ready for content
- **Alphabet recordings** — the 40 buttons are wired to
  `/audio/alphabet/<letter>.mp3` and stay silent until those files exist

### Remove before a real launch

The Shop has a **Free jade** card that hands out 50 points on demand, so
testers never get stuck behind the heart timer. Delete that card and the
`handleFreeJade` handler in
[`app/(main)/shop/page.tsx`](app/\(main\)/shop/page.tsx) when the app goes live.
