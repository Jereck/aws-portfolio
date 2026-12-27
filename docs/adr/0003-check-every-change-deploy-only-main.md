# 3. Check every change, deploy only main

**Status:** Accepted, December 2026

## Context

Any push to `main` that touched the old site went live unchecked.

## Decision

One workflow with two jobs. "Check and build" runs on pull requests and on `main`. "Deploy" runs only for `main`, and uploads the files that the first job built and tested.

Files are uploaded in an order that keeps the site working mid-deploy: fingerprinted files first, then pages, then a cache clear, then deletion of old files.

## Consequences

- What was tested is exactly what goes live.
- A pull request can't reach AWS.
- Deploys take longer than a plain copy.
- For a short time after a deploy, a visitor holding an old page could request a stylesheet that has been deleted. Reloading fixes it. Keeping old files would avoid this, but they'd build up in the bucket.
