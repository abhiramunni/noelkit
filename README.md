# NoelKit — Christmas at Home, Sorted

One page that plans your whole Indian Christmas at home: the countdown, the
December sales worth waiting for, every gift, the dinner, the decor, the
party and the budget — saved on your device, no account, no server.

**Live:** https://abhiramunni.github.io/noelkit/

## What it does

- **Countdown to Christmas** — live days / hours / minutes / seconds to
  Friday 25 December 2026, with the date in plain words.
- **Advent calendar** — 24 doors, one small job a day (1–24 December).
  A door opens on its own day; tap it, do the job, mark it done. Progress
  ring tracks how far through the season you are.
- **December sale radar** — the sales that are real, checked 1 Dec 2026
  from each store's own pages: Nykaa Fashion Pink Friday (30 Nov – 9 Dec,
  live), Myntra End of Reason Sale (starts 5 Dec), Flipkart Buy Buy 2026
  (starts 5 Dec, early access 4 Dec), AJIO Winter Carnival (live), and the
  expected Christmas / Year-End wave (~23–29 Dec). Dates move — check the
  store before you pay.
- **Gift list** — every person, one gift, one price, one status
  (Idea → Bought → Wrapped → Under the tree). The budget updates itself.
- **Dinner planner** — pick one dish per course (Kerala Christmas by
  default: mulled grape juice, chicken 65, chicken roast, ghee rice, plum
  cake, kalkals), set the guest count, and it scales quantities, estimates
  the cost and builds a tick-off shopping list.
- **Decor checklist** — tree, lights, star, wreath, crib, stockings,
  candles, centrepiece, with rough costs and done-ticks.
- **Party planner** — guest list with potluck ("who brings what") and
  eight carols (six English, two Malayalam) with a hear-it button, plus
  three games that work.
- **Christmas budget** — one total split across gifts / decor / food /
  party. Spent comes from your lists; over-budget categories turn
  terracotta. Default ₹15,000.
- **Card writer** — three messages that sound like a person wrote them,
  ready to copy onto a card.
- **Good-to-know guides** — plum-cake timing, picking a tree, the crib,
  hosting 10 people, last-minute gifts, after Christmas.

Everything is saved in localStorage on your device. Copy a Christmas
summary, remove the samples, or erase everything with two taps.

## How it was built

Single self-contained `index.html` (plus two photos at the repo root).
Warm editorial palette — ivory paper, espresso ink, bronze, gold and
terracotta — Fraunces + Inter, cinematic intro with golden-dust canvas
(tap to skip, quick on return visits), 3-step quick tour, Ken Burns
photography.

QA: 65/65 headless jsdom assertions, `node --check` clean on all script
blocks, zero uncaught JS errors, no pictographic emoji. Hand-verified
seed maths: gifts planned ₹4,196 / spent ₹1,998; dinner for 8 ₹3,920
(₹490 per person); decor planned ₹6,100 / spent ₹3,450; total spent
₹9,368 of ₹15,000 (62%).

## Files

- `index.html` — the app
- `noelkit-hero.webp`, `noelkit-flatlay.webp` — photos
- `qa-test.js` — the jsdom test suite
- `favicon.svg`, `.nojekyll`, `LICENSE`
Live verified 1 Dec 2026: https://abhiramunni.github.io/noelkit/ renders — intro, countdown, advent doors, sale radar, gifts, dinner, decor, party and budget all present.
