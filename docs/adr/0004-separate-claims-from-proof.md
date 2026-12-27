# 4. Separate claims from proof

**Status:** Accepted, December 2026

## Context

Architecture portfolios often blur what was designed, built and tested. Readers can't tell which is which, and it's easy to overstate by accident.

## Decision

Every case study and every diagram declares a status: proposed, implemented or verified. A study can only be marked verified if it lists evidence: the claim, the check, the result and the date. The build enforces this. Unfinished studies are drafts, and drafts are left out of the built site.

## Consequences

- Readers see the same labels everywhere: dashed for proposed, solid for built.
- The build can check that evidence exists, not that it's true. That's still the author's job.
- Drafts are hidden from the site but visible in this public repository.
