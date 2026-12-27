---
title: PetWaSit
summary: How I designed a mobile app for independent pet sitters, covering private client data, schedules that survive clock changes and reports they can share safely.
status: implemented
updated: 2026-12-27
technologies: [TypeScript, React Native, Expo, PostgreSQL, Supabase, RevenueCat, GitHub Actions]
order: 3
draft: true
diagrams:
  - file: system.svg
    smallFile: system-small.svg
    title: How sitters and pet owners reach the data
    status: implemented
    description: The sitter's iOS app reads and writes PostgreSQL directly, where ownership rules on every row limit it to that sitter's records. Photos go to private storage, and RevenueCat manages the subscription. A pet owner has no account. Their private link opens a web page that calls an Edge Function, which checks the link and returns only the fields approved for the report.
evidence:
  - claim: App logic
    check: Ran the unit tests on GitHub Actions
    result: All 254 passed
    date: 2026-11-18
  - claim: Server functions
    check: Ran their separate test suite on GitHub Actions
    result: All 111 passed
    date: 2026-11-18
  - claim: Data separation, shared reports and account deletion
    check: Ran security checks against a temporary copy of the backend
    result: Every check passed
    date: 2026-11-18
---

## Business problem

Independent pet sitters juggle clients, care instructions, schedules and updates to owners. Marketplaces offer tools for this, but they also sit between the sitter and the client.

PetWaSit gives sitters those tools for a subscription. It doesn't list them in a marketplace or take a share of each booking.

## Requirements

**The app must:**

- Keep clients, pets, care instructions and visits in one place.
- Schedule single visits, weekly visits and overnight stays.
- Record tasks, notes and photos during a visit.
- Send owners a report without asking them to create an account.
- Let sitters delete their account and data.

**It should also be:**

- **Private:** records can include home access notes, so one sitter must never see another's data.
- **Correct about time:** a visit keeps its length when the clocks change.
- **Small enough for one person to run:** no servers to maintain.

## Solution

The app is built with React Native and Expo. It talks directly to Supabase, which provides accounts, PostgreSQL, photo storage and small server functions. RevenueCat manages App Store subscriptions.

Most requests need no custom server. PostgreSQL decides which rows a sitter can use. Server functions handle the jobs the app shouldn't do itself, such as building a public report or deleting an account.

## Technology choices

| Option | In its favor | Against it | Decision |
|---|---|---|---|
| **Supabase, called from the app** | Accounts, database and storage in one place | Access rules must be right in the database | Chosen |
| **A custom API** | Full control in application code | Another service to build, host and monitor | Rejected |
| **React Native with Expo** | One TypeScript codebase for the app and its web pages | Some screens need separate native and web versions | Chosen |

## Decisions

### Put ownership rules in the database

A screen can hide data, but it can't protect it. PostgreSQL checks ownership on every row, so a mistake in the app doesn't expose another sitter's clients.

The rules are harder to write and test than ordinary code. That is why the project tests them against a real database.

### Create a set of visits all at once

Weekly scheduling can create dozens of visits, each with pets and tasks. Early versions saved each part separately, so a lost connection could leave half a schedule.

A database function now checks the whole request and saves everything together. If anything is wrong, nothing is saved.

### Build shared reports from an approved list

Owners open a private link that expires after 30 days. A server function returns only the fields chosen for the report. Access notes, contact details and unsent updates are never included.

Photos stay in private storage. The report uses photo links that expire after an hour.

### Refuse times that don't exist

When clocks move forward, 2:30 a.m. may not happen. When they move back, 1:30 a.m. happens twice. The visit editor rejects the first case and asks the sitter to choose in the second. Guessing could send someone to a home at the wrong hour.

## Security

- Every table uses ownership rules, and photo storage is private.
- Public report links can't be used to reach other records.
- The database blocks invalid changes, such as reopening a completed visit or moving it to another client.
- Deleting an account removes its photos and records.

## Reliability and failure handling

| If this fails | Sitters see | Recovery |
|---|---|---|
| Saving a set of visits | An error, with nothing saved | Try again; there is no half-finished schedule to clean up |
| Loading the schedule | An error, not an empty day | Pull to refresh |
| Removing a photo file | The photo disappears from the visit | A leftover private file may need cleaning up |

## Testing

Each pull request runs unit tests, type checks and linting. A second job builds a temporary copy of the backend from its migrations. It then tests separation between sitters, public reports and account deletion with made-up accounts.

## Known limitations

- Subscriptions work only on iOS. Android isn't supported yet.
- The app needs a connection; changes aren't queued while offline.
- Weekly visits are independent after they're created, so a whole series can't be edited at once.

## Next improvements

1. Edit or cancel future visits in a series.
2. Save changes offline and send them when the connection returns.
3. Test the editor's time controls on more devices.
