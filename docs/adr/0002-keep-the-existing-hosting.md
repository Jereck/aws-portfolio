# 2. Keep the existing AWS hosting

**Status:** Accepted, December 2026

## Context

CloudFront reads the site from an S3 website endpoint. That endpoint requires publicly readable files, and current practice is a private bucket. The new site also introduces pages inside folders.

## Options

| Option | In its favor | Against it |
|---|---|---|
| **Keep the website endpoint** | Finds `index.html` in folders already, and needs no infrastructure change | The files stay readable outside CloudFront |
| **Private bucket now** | CloudFront becomes the only way in | Needs a new origin, bucket policy and CloudFront Function at the same time as a new site |

## Decision

Keep the website endpoint for launch. Make the bucket private as a separate, later change.

## Consequences

- If the launch goes wrong, the hosting can be ruled out.
- The direct route to the files stays open for now. They're all public, so the exposure is small.
- CloudFront must not be switched to the REST endpoint without the function that fills in `index.html`.
