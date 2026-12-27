---
title: StackMissions
summary: How I built a platform where developers fix simulated production incidents, with results the browser can't fake and billing that survives late or repeated events.
status: implemented
updated: 2026-12-27
technologies: [TypeScript, Next.js, React, PostgreSQL, Supabase, Stripe, Vercel, GitHub Actions]
order: 2
draft: true
diagrams:
  - file: practice.svg
    smallFile: practice-small.svg
    title: How practice and billing are saved
    status: implemented
    description: A signed-in developer's browser sends each action to Next.js on Vercel. Next.js checks their identity with Supabase Auth, replays the attempt through the practice engine and saves the result in PostgreSQL. Guests run the same engine in their own browser. Stripe sends billing events to Next.js, which asks Stripe for the current subscription before saving it.
evidence:
  - claim: Application logic
    check: Ran the unit and content tests on GitHub Actions
    result: All 424 passed
    date: 2026-12-22
  - claim: Database permissions and transactions
    check: Ran the database tests against a temporary PostgreSQL database
    result: All 125 passed
    date: 2026-12-22
  - claim: Main guest and account journeys
    check: Ran the browser tests in Chromium against a production build
    result: All 23 passed
    date: 2026-12-22
---

## Business problem

Developers usually meet their first duplicate payment or silent webhook failure in production. Tutorials rarely cover that work, and a real system is a risky place to practice.

StackMissions gives them a safe one. They read the evidence, send requests, change settings and prove the fix, all in the browser. Some incidents are free, and a subscription unlocks the rest.

## Requirements

**The product must:**

- Let someone start practicing without an account.
- Save progress for signed-in learners and let them continue on another device.
- Award progress only for work that was actually completed.
- Sell monthly and annual subscriptions.

**It should also be:**

- **Predictable:** the same actions always produce the same result.
- **Safe:** exercises never contact a real system.
- **Small enough for one person to run:** few services, and no servers to maintain.

## Solution

StackMissions is one Next.js application on Vercel. Supabase provides accounts and PostgreSQL, and Stripe hosts the payment pages.

The center of the design is a practice engine that simulates APIs, failures and time. It is a separate TypeScript package that knows nothing about the web framework or the database. Guests run it in their browser, and the server runs the same code for signed-in learners.

## Technology choices

| Option | In its favor | Against it | Decision |
|---|---|---|---|
| **One application** | One deployment, and one place to change a feature | Parts can't scale separately | Chosen |
| **Separate services** | Parts deploy and scale on their own | Network calls and operations work the product doesn't need yet | Rejected |
| **Simulated APIs** | Repeatable, instant and safe | Every behavior has to be built | Chosen |
| **Real practice servers** | Closer to production | Cost, cleanup and abuse for every learner | Rejected |

## Decisions

### Save what the learner did, not what the browser claims

The browser never reports "completed". The server stores the ordered list of actions, replays them through the engine and works out the result itself. Editing data in the browser can't earn progress.

Replaying costs some processing on every save. Each attempt is limited to 160 actions to keep that small.

### Save each result in one transaction

Finishing an exercise updates the attempt, progress, points, streak and achievements. PostgreSQL saves them together or not at all.

Each save also carries the version it was based on. If two tabs save at once, the older one is refused and can't overwrite newer work. A repeated request returns the first result and doesn't award points twice.

### Treat billing events as a signal to check

Stripe can deliver an event twice or out of order. The application verifies the signature, then asks Stripe for the current subscription before saving anything. If another update arrives in between, it reads again.

This adds a request to Stripe for each event. In return, an old event can't restore a canceled subscription.

### Store exercises as checked data

Exercises are data files, not custom code. The build rejects duplicate names, broken links between exercises and lessons that come before their prerequisites. New content rarely needs new application code.

## Security

- PostgreSQL limits each learner to their own private records.
- Only server code can write progress and billing records.
- Paid exercises stay on the server. A test scans the public build for leaked content.
- Stripe handles card details, so the application never stores them.

## Reliability and failure handling

| If this fails | Learners see | Recovery |
|---|---|---|
| Stripe event processing | A short delay before access updates | The endpoint reports the failure so Stripe can retry, and a command can resync one account |
| Two tabs saving at once | The older save is refused | The learner continues from the latest version |
| A repeated save request | The original result | None needed |
| Accounts or database | Sign-in and saved progress are unavailable | Guest practice runs in the browser and doesn't depend on them |

## Testing

Every push runs formatting, linting, type checks, unit tests, a production build and browser tests on GitHub Actions. It also starts a temporary database to test permissions and transactions.

## Known limitations

- Guest progress lasts only as long as the browser tab, unless the learner signs in and imports it.
- The server replays the whole attempt on every save. I haven't tested how that behaves under heavy traffic.
- Learners can't switch between monthly and annual billing partway through a subscription.

## Next improvements

1. Measure save times under realistic traffic.
2. Rehearse restoring the database from a backup.
3. Resync subscriptions on a schedule if missed events become common.
