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

## Image sizes

All illustrations are square and rendered with `object-contain`, so anything
square just works. The app draws them at these CSS sizes:

| Where | Drawn at |
| ----- | -------- |
| Teaching card | 150 px |
| Image-choice question | up to 240 px |
| Spelling question | up to 210 px |
| Fill-in-the-blank | up to 190 px |
| Vocabulary row | 64 px |

**Export word and sentence images at 800 x 800 px** (what the current set uses). That's the largest use
(240 px) at 3x for high-density phone and laptop screens, with room to spare —
anything bigger is wasted bytes, anything smaller goes soft on a retina screen.

- **Format**: PNG with a transparent background, or WebP. SVG is ideal if your
  artwork is vector, since it stays sharp at any size.
- **Aspect**: square (1:1). Non-square still displays, it just won't fill the
  frame.
- **Weight**: the current set runs 160-380 KB each, which is fine — Next.js
  re-encodes and serves smaller modern formats to browsers automatically. The
  size only costs you repo space, not page speed.
- **Padding**: leave a little breathing room inside the square — the frames
  have rounded corners.

Two exceptions:

- **Mascot** (`public/mascot.png`) — drawn at 40 px in the sidebar, 96 px on
  the name screen, and 120 px on the lesson-complete screen. 512 x 512 px is
  plenty; the current file is 1200 x 1200, which is larger than needed but
  harmless.
- **Hero** (`public/hero.png`) — drawn up to 424 px on the landing page, so
  1200 x 1200 px is the target. The current file is 512 x 512, which is sharp
  on an ordinary screen but slightly soft on a high-density phone or laptop.
  Re-export it larger when convenient; nothing breaks in the meantime.

Replace a file in `public/images/words/` or `public/images/sentences/` keeping
the same filename and it swaps straight in. If you change the extension
(`.svg` to `.png`), update the `image:` path in the matching content file.

---

## Adding recordings

Files live in `public/audio/<level_Topic>/`, mirroring the folders you record
into. Alphabet letters live in `public/audio/kachin_alphabets/`, named after
the letter itself — `A.mp3`, `Ǎ.mp3`, `NG.mp3`, `HKY.mp3` — with the path
URL-encoded at runtime so the accented names survive the request.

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

### Checking for gaps

Run this any time you add lessons or recordings:

```bash
npm run check:audio
```

It walks every lesson, challenge, vocabulary entry and alphabet letter, works
out which recordings **and images** they need, and lists anything missing. It
knows the difference between a word that gets tapped (needs its own file) and
one that's only typed or shown as a silent tile (doesn't).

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
    level-3.ts          Six test-only lessons (no teaching stage)
    level-4.ts          Six long-passage lessons + typing tests
    lessons.ts          Assembles levels; placement test
    vocabulary.ts       Level 1 words + EXTRA_WORDS, with per-topic ordering
    alphabet.ts         The 40 letters
    quests.ts           Achievement milestones
    compare.ts          Accent/case/punctuation-insensitive answer matching
  progress/             Hearts, XP, streaks, metrics (see "Progress" below)
  audio.ts              Playback + synthesized sound effects
  theme.ts              Light/dark mode
  guest.ts              Skip-login cookie

components/lesson/      The lesson engine and eight challenge types
components/restore-scroll.tsx
                        Puts /learn back where you left it after a lesson
scripts/                check-audio.mjs    finds missing recordings and images
                        dedupe-guests.mjs  merges duplicate guest rows
```

`restore-scroll.tsx` keeps the offset in `sessionStorage` and re-applies it for
up to 1.5 seconds after the page mounts, because the lesson list only reaches
full height once saved progress arrives. It retries on a timer rather than
`requestAnimationFrame` — animation frames stop firing in a background tab,
which is exactly where the app sits between lessons.

---

## Editing lessons

### Teaching pages

Level 1 shows **3 words per page**; Level 2 shows **1 sentence per page** and
shuffles them each attempt:

```ts
teachPageSize: 3,
teachShuffle: true,   // Level 2 only
```

### The eight question types

| Type | What the learner does |
| ---- | --------------------- |
| `IMAGE_CHOICE` | Picks the word matching a picture |
| `LISTEN_CHOICE` | Hears a recording, picks the word |
| `SPELL` | Drags alphabet chunks into order — picture is the only clue |
| `FILL_BLANK` | Picks the missing word; `answers` can list several correct ones |
| `ARRANGE_WORDS` | Drags words into a sentence; every tile must be used |
| `MATCH_MEANING` | Picks which of three phrases carries a meaning; each option has its own play button |
| `BUILD_SENTENCE` | Builds a sentence from words **including distractors**, then presses Check. Plays the sentence on success |
| `TYPE_SENTENCE` | Types the sentence, one blank per word, full stop between sentences. Plays them in order on success |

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

### Multi-sentence teaching (Level 4)

A teaching card can hold more than one sentence — put the extra sentence
tokens in `extraTokens`. They share the card's glosses, each renders on its
own line, and each keeps its own play button because each is its own file:

```ts
{
  token: "ngai-na_mying_gaw_nawki_re",
  extraTokens: ["ngai-na_amyu_mying_gaw_lahtaw_re"],
  english: "My name is Naw Ki. My family name is Lahtaw.",
  glosses: { "ngai-na": "my", mying: "name", amyu: "family name" },
}
```

### Typing tests

`TYPE_SENTENCE` gives **one blank per word as the learner sees it**, not per
token unit — `ngai-na` is one recording but reads as two words, so it gets two
blanks. Learners can't tell which words are joined, so the blanks follow the
writing, not the audio.

Typing runs continuously: space or Enter moves to the next blank, backspace on
an empty blank steps back, and pasting a whole sentence spreads the words
across the blanks in order. A sentence that goes fully green finishes on its
own; the **Check** button is there for committing to an answer that still has
red in it.

Matching ignores case, hyphens, punctuation **and accents** — so `shakau` is
accepted for `shǎkau`, and `e` for `ē` or `è`. Always author the accurate
spelling (`lib/content/compare.ts` does the forgiving comparison); the accents
are what gets taught and displayed, they're just not required from a keyboard
that can't easily produce them.

A line of a typing answer can hold **several recordings** — give that entry an
array. Level 4 Activities uses this, because "dai-majaw" is its own file but
reads as part of the sentence that follows it:

```ts
answer: [
  "ngai_nga-hkwi_grai_sharawng-ai",
  ["dai-majaw", "daini_awa_hte_nga-hkwi_sa-ai"],
]
```

That's two written lines (two full stops, blanks grouped per line) but three
recordings, played in order.

### Hearts and second chances — and how they change by level

The rules differ on purpose, in
[`components/lesson/lesson-runner.tsx`](components/lesson/lesson-runner.tsx):

| | Levels 1-2 | Levels 3-4 |
| --- | --- | --- |
| Cost of a wrong answer | A heart every **second** miss — the first is free | A heart **every** miss |
| After a wrong answer | "Try again" — keep going until it's right | The answer is shown; you move on |
| The missed question | — | Goes **back into the queue** and comes round again |
| When the lesson ends | Every question answered | Every question answered **correctly**, however many rounds that takes |

So in Levels 3-4 a lesson can't be finished with anything still wrong, and the
progress bar counts questions *solved*, not questions seen.

Change the boundary by editing one line — `const strict = levelId >= 3`.

### Adding a level

Levels 1-4 are all live. Add `lib/content/level-5.ts` and register it in
`lib/content/lessons.ts`.

### ⚠️ Translations

Every English translation came from your lesson plans. Nothing was guessed —
a wrong word in a language app teaches the wrong thing, and there's no reliable
automatic source for Jinghpaw. If you want a word added, supply the translation.

---

## Dark mode

One palette (green / jade) with a light and a dark variant, both in
[`app/globals.css`](app/globals.css). The sun/moon button in the sidebar
toggles `class="dark"` on `<html>`; it follows your operating system until you
choose, then remembers.

### The 3D look

Depth comes from three things stacked, not one big shadow — see the
`@layer utilities` block at the bottom of `globals.css`:

| Class | Use on |
| ----- | ------ |
| `depth-card` | raised panels — lesson cards, stat tiles, list rows |
| `depth-pop` | dialogs and anything that should float higher |
| `depth-button` | buttons and draggable tiles (sinks when pressed) |
| `depth-inset` | recessed wells — answer rows, progress tracks |
| `depth-lift` | adds a hover lift; pair with `depth-card` |

Each is a top inset highlight (the lit edge), a tight contact shadow (grounds
it), and a wide cast shadow (gives it height). All three flex with light/dark
through the `--highlight` / `--shadow-*` tokens, so one class works in both
modes. The page also carries a soft vertical gradient and sits slightly darker
than the cards, so white cards lift off it.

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

**Skip login** goes to `/welcome`, where the visitor types a name. That name is
their whole identity — it labels their database row and shows on the
leaderboard, exactly as a Clerk account name would. They then go straight to
the placement test.

A guest gets two cookies (see [`lib/guest.ts`](lib/guest.ts)):

| Cookie | Holds |
| ------ | ----- |
| `kla_guest_id` | a random UUID — their key in the database |
| `kla_guest_name` | the name they typed |

`proxy.ts` lets a valid guest id through in place of a Clerk session. Signing
in still works and takes precedence; the cookies are cleared automatically once
someone has a real session.

Names are capped at 20 characters and stripped of control characters and
invisible bidi/zero-width marks, so a name can't break a layout. Tabs and
newlines become spaces rather than being deleted, so words don't get glued
together. React escapes the text on render, so this is about layout, not XSS.

**A guest id isn't a security boundary.** It's a random UUID in a
client-readable cookie, and it guards nothing but that guest's own progress.

### Getting your progress back by name

A guest who comes back on a new phone, or after clearing cookies, has no
cookie left — so the name is the only way back in. `/welcome` warns about this
up front ("remember this name") and, on submit, asks the database whether that
name is already in use ([`lib/progress/guest-actions.ts`](lib/progress/guest-actions.ts)):

- **Free** → new guest, off to the placement test.
- **Taken, and it's this device's own id** → just carry on.
- **Taken by someone else** → a panel appears: *"Someone is already learning as
  X with N points. Is that you?"* — **Yes, that's me** adopts that identity and
  goes to `/learn` with the progress restored; **Use another name** clears the
  box.

Matching is on `user_progress.name_key`, the same accent- and case-insensitive
fold used for answers, so "naw ki" finds "Naw Ki".

⚠️ **There is no password on this.** Anyone who types a name and clicks "Yes,
that's me" gets that progress. That's the honest cost of no accounts — it's why
the prompt asks rather than merging silently. Sign-in with Clerk is the answer
for anyone who wants their progress actually protected.

⚠️ **Rows created before this existed have `name_key` empty**, so their owners
can't be found by name until you run `npm run guests:fix` once (below).

### Everyone takes the placement test once

[`components/placement-gate.tsx`](components/placement-gate.tsx) sends any
learner whose `placementSeen` is false to `/placement`, wherever they landed.
Finishing it records a level; "Skip this" records no level but still marks it
seen, so nobody is bounced there twice.

---

## Progress: where it's stored

Hearts, XP, streaks and completed lessons are handled in two places, chosen
automatically:

| Who | Where progress lives |
| --- | -------------------- |
| **Guests** (Skip login, named) | Neon Postgres under `guest:<uuid>`, with `localStorage` as a cache |
| **Signed-in learners** | Neon Postgres under their Clerk id, same caching |
| **Anyone with neither yet** | `localStorage` only |

```
lib/progress/
  types.ts        Progress shape + the ProgressStore interface
  rules.ts        Game rules as pure functions (no React, no storage)
  local-store.ts  localStorage implementation
  synced-store.ts Database implementation (writes local first, then syncs)
  actions.ts      Server actions — read/write the database, leaderboard query
  provider.tsx    Picks the store based on whether you're signed in
  metrics-actions.ts  Lesson-attempt tracking + the numbers on /metrics
  guest-actions.ts    "Is this name already taken?" for /welcome
lib/db/
  schema.ts       The user_progress and lesson_events tables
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

### Tidying up duplicate guests

Before name recovery existed, coming back on a new device made a **brand-new
row with the same name**, so one learner can be spread across several rows —
which is also why the leaderboard shows the same name twice.

```bash
npm run guests:check    # shows what would change, changes nothing
npm run guests:fix      # actually does it
```

`guests:check` prints every duplicate name with the row it would keep (the one
with the most points) and the ones it would delete. Read that list before
running the fix — deleting a row throws that progress away and there's no undo.
`guests:fix` also fills in `name_key` on every surviving guest row, which is
what makes name recovery work for people who started before this feature
existed. Run it once after `npm run db:push`.

Signed-in (Clerk) rows are never touched: they're keyed by session, not name,
and two signed-in people are allowed to share a first name.

If you'd rather do it by hand, the Neon console works too — **Neon dashboard →
your project → SQL Editor**:

```sql
-- see the duplicates
select display_name, count(*), array_agg(points)
from user_progress
where user_id like 'guest:%'
group by display_name having count(*) > 1;

-- delete one specific row once you've decided which to keep
delete from user_progress where user_id = 'guest:<the-uuid-you-want-gone>';
```

---

## Metrics

`/metrics` shows four numbers, straight from the database:

| Number | Means |
| ------ | ----- |
| Lesson completion rate | Lessons finished ÷ lessons opened |
| Average lesson time | Opening a lesson to finishing it |
| 7-day retention | Of learners first seen 7+ days ago, how many were still active 7 days after their first visit |
| 30-day retention | The same, at 30 days |

Every lesson open writes a row to `lesson_events`; finishing it fills in
`completed_at` and `duration_ms`. Abandoned lessons keep their row with no
completion — that's what makes the completion rate a rate and not a count. A
failure to write is swallowed on purpose: tracking must never be the reason a
lesson won't start.

Two things to expect:

- **Retention shows a dash at first.** `created_at` only starts existing when
  you run `npm run db:push`, so nobody is 7 days old yet. It fills in as time
  passes; a dash means "can't be answered yet", not zero.
- **The page is not protected.** Anyone with the URL can open it. It shows only
  totals, no names, but if that matters, put a check in front of it — the
  simplest is to compare a value from `process.env` in
  `app/(main)/metrics/page.tsx` and `notFound()` when it doesn't match.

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
- **Don't pair `router.refresh()` with `router.push()`.** The refresh
  re-renders the route that was current when it was queued, which cancels the
  navigation — you end up back where you started, with any cookies you wrote
  already written. `/welcome` hit exactly that.
- **A page that reads the database is prerendered at build time** unless you
  tell it not to, so its numbers freeze at deploy time. `await connection()`
  from `next/server` opts out — that's what `/metrics` does. (`force-dynamic`
  is the older way; `connection()` is the one this version wants.)
- **React runs state updaters twice in development** to prove they're pure, so
  a side effect inside one happens twice. A wrong answer briefly cost two
  hearts because `loseHeart()` was being called inside a `setState` updater.
  Count in a ref and do the effect in the handler.
- **Raw SQL parameters arrive as `unknown`.** `created_at::date + ${days}`
  fails with *"operator is not unique"* until you write `${days}::int`. The
  metrics query catches its own errors, so this looked like "no database
  connected" rather than a failure — hence the `console.error` in the catch.

---

## Not built yet

- **Practice mode regaining hearts** (Practice replays a lesson without a reward)
- **Pro tier / Stripe**
- **A password or sign-in requirement on `/metrics`**
- **Per-question analytics** — `lesson_events` records attempts per lesson, not
  which questions people get wrong

### Remove before a real launch

The Shop has a **Free jade** card that hands out 50 points on demand, so
testers never get stuck behind the heart timer. Delete that card and the
`handleFreeJade` handler in
[`app/(main)/shop/page.tsx`](app/\(main\)/shop/page.tsx) when the app goes live.
